from fastapi import FastAPI, Depends, HTTPException, Request, Form, File, UploadFile, Depends
from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from auth import router as auth_router
from dotenv import load_dotenv
import os
from database.database import Users, get_db
from database.storage import supabase
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import date
from pydantic import BaseModel, Field
import traceback


import pdfplumber
import json
from docx import Document #Docx

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://apply-r.com",
        "https://www.apply-r.com",
        "https://www.api.apply-r.com",
        "https://api.apply-r.com",
        "https://applyr-one.vercel.app",
        "https://applyr-frontend.onrender.com",
        "https://applyr-12k0.onrender.com",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


def get_current_user_id(request: Request) -> str:
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="No access token")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


@app.get("/")
def root():
    return {"message": "ApplyR API is live"}


class SignupForm(BaseModel):

    # ── Basic Information ──────────────────────────
    first_name: str
    last_name: str
    middle_name: str | None = None
    preferred_name: str | None = None
    phone_number: str

    # ── Age Eligibility ────────────────────────────
    over_18: bool

    # ── Residential Address ────────────────────────
    country: str
    address_line1: str
    address_line2: str | None = None
    city: str
    user_state: str
    zip_code: str


@app.post("/complete-signup")
def complete_signup(
    data: SignupForm,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    print("step 1 inside of query")
    user = db.query(Users).filter(Users.user_id == user_id).first()

    print("step 2 inside of query")
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    print("step 3 inside of query")
    try:

        # ── Basic Information ──────────────────────
        user.first_name = data.first_name
        user.last_name = data.last_name
        user.middle_name = data.middle_name
        user.preferred_name = data.preferred_name
        user.phone_number = data.phone_number

        # ── Age Eligibility ────────────────────────
        user.over_18 = data.over_18

        # ── Residential Address ────────────────────
        user.country = data.country
        user.address_line1 = data.address_line1
        user.address_line2 = data.address_line2
        user.city = data.city
        user.user_state = data.user_state
        user.zipcode = data.zip_code

        print("step 4 inside of query")
        # ── Save Information ───────────────────────
        db.commit()
        print("step 5 inside of query")
        db.refresh(user)

        print("step 6 inside of query")
        return {
            "message": "Signup completed successfully",
            "user_id": user.user_id,
            "email": user.email,
        }

    except Exception as e:
        print("COMPLETE SIGNUP ERROR:", type(e).__name__)
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error"
        )

def extract_pdf_text(file_path: str) -> str:
    text_parts = []

    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text(
                x_tolerance=2,
                y_tolerance=3,
                layout=True
            )
            if text:
                text_parts.append(text)

    return "\n\n".join(text_parts)

def extract_docx_text(file_path: str) -> str:
    doc = Document(file_path)
    parts = []

    for para in doc.paragraphs:
        text = para.text.strip()
        if text:
            parts.append(text)

    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(
                cell.text.strip() for cell in row.cells if cell.text.strip()
            )
            if row_text:
                parts.append(row_text)

    return "\n".join(parts)

def extract_text(file_bytes: bytes, filename: str) -> str:
    filename = filename.lower()

    if filename.endswith(".pdf"):
        return extract_pdf_text(file_bytes)

    if filename.endswith(".docx"):
        return extract_docx_text(file_bytes)

    raise HTTPException(
        status_code=400,
        detail="Only PDF and DOCX files are supported"
    )


@app.post("/complete-skill")
async def complete_skill(
    linkedin_url: str | None = Form(None),
    github_url: str | None = Form(None),
    portfolio_url: str | None = Form(None),
    work_experience: str | None = Form(None),
    school: str | None = Form(None),
    resume: UploadFile = File(...),
    cover_letter: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    user = db.query(Users).filter(
        Users.user_id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    try:
        # ── Process JSON Data ──────────────────────
        work_experience_data = (
            json.loads(work_experience)
            if work_experience else []
        )

        school_data = (
            json.loads(school)
            if school else []
        )

        # ── Read Documents ─────────────────────────
        resume_bytes = await resume.read()
        cover_letter_bytes = await cover_letter.read()

        # ── Extract Document Text ──────────────────
        resume_text = extract_text(
            resume_bytes,
            resume.filename
        )

        cover_letter_text = extract_text(
            cover_letter_bytes,
            cover_letter.filename
        )

        # ── Generate Storage Paths ─────────────────
        resume_path = f"{user_id}/resume/{resume.filename}"

        cover_letter_path = (
            f"{user_id}/cover-letter/{cover_letter.filename}"
        )

        # ── Upload Documents ───────────────────────
        supabase.storage.from_("user-files").upload(
            path=resume_path,
            file=resume_bytes,
            file_options={"upsert": "true"}
        )

        supabase.storage.from_("user-files").upload(
            path=cover_letter_path,
            file=cover_letter_bytes,
            file_options={"upsert": "true"}
        )

        # ── Professional Links ─────────────────────
        user.linkedin_url = linkedin_url or None
        user.github_url = github_url or None
        user.portfolio_url = portfolio_url or None

        # ── Work Experience ────────────────────────
        user.work_experience = work_experience_data

        # ── Education ──────────────────────────────
        user.school = school_data

        # ── Resume ─────────────────────────────────
        user.resume = resume_path
        user.resume_text = resume_text

        # ── Cover Letter ───────────────────────────
        user.cover_letter = cover_letter_path
        user.cover_letter_text = cover_letter_text

        # ── Save Information ───────────────────────
        db.commit()
        db.refresh(user)

        return {
            "message": "Skill information saved successfully",
            "resume_path": resume_path,
            "cover_letter_path": cover_letter_path
        }

    except Exception as e:
        traceback.print_exc()
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save skill information"
        )

class DetailsForm(BaseModel):
    country: str
    state: str
    city: str
    zipcode: str
    us_authorization: str
    disability: str
    veteran: str
    gender: str
    ethnicity: list[str]


@app.post("/complete-details")
def process_details(
    data: DetailsForm,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    user = db.query(Users).filter(Users.user_id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    try:
        user.country = data.country
        user.user_state = data.state
        user.city = data.city
        user.zipcode = data.zipcode
        user.us_work_authorization = data.us_authorization
        user.disability = data.disability
        user.veteran = data.veteran
        user.gender = data.gender
        user.ethnicity = data.ethnicity
        user.signup_complete = True

        db.commit()
        db.refresh(user)

        return {
            "message": "Details saved successfully",
            "user_id": user.user_id
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

class PreferencesForm(BaseModel):

    # ── Salary Preferences ─────────────────────
    minimum_salary: int | None = Field(default=None, ge=0)
    maximum_salary: int | None = Field(default=None, ge=0)

    # ── Availability ───────────────────────────
    available_start_date: date | None = None

    # ── Relocation and Travel ───────────────────
    willing_to_relocate: bool | None = None
    willing_to_travel: bool | None = None
    travel_percentage: int | None = Field(
        default=None,
        ge=0,
        le=100
    )

    # ── Work Schedule Preferences ───────────────
    willing_to_work_weekends: bool | None = None
    willing_to_work_evenings: bool | None = None
    willing_to_work_overtime: bool | None = None
    willing_to_work_holidays: bool | None = None
    willing_to_work_flexible_shifts: bool | None = None

@app.post("/complete-preferences")
async def complete_preferences(
    data: PreferencesForm,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    user = db.query(Users).filter(
        Users.user_id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # ── Validate Salary Range ──────────────────
    if (
        data.minimum_salary is not None
        and data.maximum_salary is not None
        and data.maximum_salary < data.minimum_salary
    ):
        raise HTTPException(
            status_code=400,
            detail="Maximum salary cannot be below minimum salary."
        )

    try:

        # ── Salary Preferences ─────────────────
        user.minimum_salary = data.minimum_salary
        user.maximum_salary = data.maximum_salary

        # ── Availability ───────────────────────
        user.available_start_date = data.available_start_date

        # ── Relocation and Travel ───────────────
        user.willing_to_relocate = data.willing_to_relocate
        user.willing_to_travel = data.willing_to_travel

        if data.willing_to_travel is False:
            user.travel_percentage = 0

        elif data.willing_to_travel is True:
            user.travel_percentage = data.travel_percentage

        else:
            user.travel_percentage = None

        # ── Work Schedule Preferences ───────────
        user.willing_to_work_weekends = (
            data.willing_to_work_weekends
        )

        user.willing_to_work_evenings = (
            data.willing_to_work_evenings
        )

        user.willing_to_work_overtime = (
            data.willing_to_work_overtime
        )

        user.willing_to_work_holidays = (
            data.willing_to_work_holidays
        )

        user.willing_to_work_flexible_shifts = (
            data.willing_to_work_flexible_shifts
        )

        # ── Save Information ────────────────────
        db.commit()
        db.refresh(user)

        return {
            "message": "Preferences saved successfully"
        }

    except Exception as e:
        traceback.print_exc()
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save preferences"
        )