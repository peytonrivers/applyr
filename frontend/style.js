/* ============================================================
   style.js  —  Scroll Reveal
   Uses IntersectionObserver to add .visible to [data-reveal]
   elements as they enter the viewport.
   ============================================================ */

(function () {
  const OBSERVER_OPTIONS = {
    threshold: 0.06,
    rootMargin: "0px 0px -40px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, OBSERVER_OPTIONS);

  function initReveal() {
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      observer.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReveal);
  } else {
    initReveal();
  }
})();


// ---------- API CONFIG ----------

const API_URL = "https://api.apply-r.com";

async function apiFetch(url, options = {}) {
  const res = await fetch(url, { credentials: "include", ...options });

  if (res.status === 401) {
    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (refreshRes.ok) {
      return fetch(url, { credentials: "include", ...options });
    } else {
      window.location.href = "index.html";
      return;
    }
  }

  return res;
}


// ---------- SIGN UP BUTTONS ----------

const googleAuthUrl = `${API_URL}/auth/google`;

const headerSignUpBtn = document.getElementById("headerSignUpBtn");
if (headerSignUpBtn) {
  headerSignUpBtn.addEventListener("click", () => {
    window.location.href = googleAuthUrl;
  });
}

const heroSignUpBtn = document.getElementById("heroSignUpBtn");
if (heroSignUpBtn) {
  heroSignUpBtn.addEventListener("click", () => {
    window.location.href = googleAuthUrl;
  });
}

document.querySelectorAll(".btn-signup").forEach((btn) => {
  btn.addEventListener("click", () => {
    window.location.href = googleAuthUrl;
  });
});


// ---------- SIGNUP FORM ----------

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupForm");
  const firstNameInput = document.getElementById("firstName");
  const lastNameInput = document.getElementById("lastName");
  const phoneInput = document.getElementById("phoneNumber");

  if (!form) return;

  const lettersOnly = /[^A-Za-z]/g;
  const digitsOnly = /\D/g;
  const isValidName = /^[A-Za-z]+$/;
  const isValidPhone = /^\d{10}$/;

  [firstNameInput, lastNameInput].forEach((input) => {
    if (!input) return;

    input.addEventListener("input", () => {
      input.setCustomValidity("");
      input.value = input.value.replace(lettersOnly, "");
    });
  });

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.setCustomValidity("");

      const digits = phoneInput.value.replace(digitsOnly, "").slice(0, 10);
      let formatted = "";

      if (digits.length <= 3) {
        formatted = digits.length ? `(${digits}` : "";
      } else if (digits.length <= 6) {
        formatted = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      } else {
        formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      }

      phoneInput.value = formatted;
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    const first_name = firstNameInput.value.trim();
    const last_name = lastNameInput.value.trim();
    const phone_number = phoneInput.value.replace(digitsOnly, "");
    const us_citizen = document.querySelector('input[name="usCitizen"]:checked').value;

    if (!isValidName.test(first_name)) {
      firstNameInput.setCustomValidity("Please enter a valid first name.");
      firstNameInput.reportValidity();
      return;
    }

    if (!isValidName.test(last_name)) {
      lastNameInput.setCustomValidity("Please enter a valid last name.");
      lastNameInput.reportValidity();
      return;
    }

    if (!isValidPhone.test(phone_number)) {
      phoneInput.setCustomValidity("Please enter a valid 10-digit phone number.");
      phoneInput.reportValidity();
      return;
    }

    try {
      const response = await apiFetch(`${API_URL}/complete-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name,
          last_name,
          phone_number,
          us_citizen,
        }),
      });

      if (response.ok) {
        window.location.href = "skill.html";
      } else if (response.status === 401) {
        window.location.href = "index.html";
      } else {
        console.error("Signup error:", await response.json());
        window.location.href = "error.html";
      }
    } catch (error) {
      console.error("Request failed:", error);
      window.location.href = "error.html";
    }
  });
});


// ---------- HEADER SCROLL ----------

const header = document.querySelector(".site-header");

if (header) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
}


/* ============================================================
   INTERACTIVE JOB DEMO
   ============================================================ */

(function () {

  function initJobDemo() {

    const card = document.getElementById("demo-card");

    // Only run on pages containing the job demo.
    if (!card) return;

    const image = document.getElementById("demo-image");
    const company = document.getElementById("demo-company");
    const state = document.getElementById("demo-state");
    const level = document.getElementById("demo-level");
    const title = document.getElementById("demo-title");
    const hint = document.getElementById("demo-hint");

    const likeButton = document.getElementById("demo-like");
    const dislikeButton = document.getElementById("demo-dislike");

    const dots = document.querySelectorAll(".job-demo-dot");


    /* ========================================================
       DEMO JOB DATA
       ======================================================== */

    const jobs = [
      {
        company: "Riverside Bistro",
        state: "Texas",
        level: "Entry Level",
        title: "Line Cook",
        imageId: 6937428,
        alt: "Professional restaurant kitchen"
      },
      {
        company: "Acme",
        state: "North Carolina",
        level: "Entry Level",
        title: "Software Engineer",
        imageId: 7988087,
        alt: "Software development workstation"
      },
      {
        company: "Grandview Hotels",
        state: "Florida",
        level: "Entry Level",
        title: "Hotel Front Desk Agent",
        imageId: 40624362,
        alt: "Hotel reception area"
      },
      {
        company: "Creative Media Co.",
        state: "California",
        level: "Mid Level",
        title: "Video Producer",
        imageId: 38058993,
        alt: "Professional film production"
      },
      {
        company: "Pinecrest Recreation",
        state: "Colorado",
        level: "Mid Level",
        title: "Recreation Coach",
        imageId: 20594357,
        alt: "Outdoor tennis coaching"
      }
    ];


    /* ========================================================
       DEMO STATE
       ======================================================== */

    let currentIndex = 0;
    let animating = false;

    let startX = 0;
    let startY = 0;
    let deltaX = 0;

    let dragging = false;
    let horizontalDrag = false;
    let activePointerId = null;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );


    /* ========================================================
       IMAGE URL
       ======================================================== */

    function getImageUrl(id) {
      return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;
    }


    /* ========================================================
       PRELOAD IMAGES
       ======================================================== */

    const preloadedImages = jobs.map((job) => {
      const preload = new Image();
      preload.src = getImageUrl(job.imageId);
      return preload;
    });


    /* ========================================================
       RENDER CURRENT JOB
       ======================================================== */

    function renderJob() {

      const job = jobs[currentIndex];

      image.src = preloadedImages[currentIndex].src;
      image.alt = job.alt;

      company.textContent = job.company;
      state.textContent = job.state;
      level.textContent = job.level;
      title.textContent = job.title;

      dots.forEach((dot, index) => {
        dot.classList.toggle(
          "active",
          index === currentIndex
        );
      });

    }


    /* ========================================================
       SWIPE JOB
       ======================================================== */

    function swipeJob(direction) {

      if (animating) return;

      animating = true;

      likeButton.disabled = true;
      dislikeButton.disabled = true;

      card.style.transition = "";

      const distance = card.offsetWidth * 1.3;

      // Animate from the current position.
      card.style.transform =
        direction === "right"
          ? `translateX(${distance}px) rotate(16deg)`
          : `translateX(-${distance}px) rotate(-16deg)`;

      card.style.opacity = "0";

      if (direction === "right") {
        hint.textContent =
          "Job selected! ApplyR would handle the application.";
      } else {
        hint.textContent =
          "Job skipped. On to the next opportunity.";
      }

      setTimeout(() => {

        // Move to the next job.
        // Restart after the fifth job.
        currentIndex = (currentIndex + 1) % jobs.length;

        renderJob();

        // Reset the card without an animation.
        card.style.transition = "none";
        card.style.transform = "translateY(14px) scale(0.96)";
        card.style.opacity = "0";

        // Force the browser to apply the reset.
        void card.offsetWidth;

        requestAnimationFrame(() => {

          card.style.transition = "";
          card.style.transform = "";
          card.style.opacity = "";

          setTimeout(() => {

            animating = false;

            likeButton.disabled = false;
            dislikeButton.disabled = false;

          }, reducedMotion.matches ? 0 : 320);

        });

      }, reducedMotion.matches ? 0 : 320);

    }


    /* ========================================================
       THUMBS-UP / THUMBS-DOWN
       ======================================================== */

    likeButton.addEventListener("click", () => {
      swipeJob("right");
    });

    dislikeButton.addEventListener("click", () => {
      swipeJob("left");
    });


    /* ========================================================
       START DRAGGING
       ======================================================== */

    card.addEventListener("pointerdown", (event) => {

      if (animating) return;
      if (event.target.closest("button")) return;
      if (!event.isPrimary || event.button !== 0) return;

      startX = event.clientX;
      startY = event.clientY;

      deltaX = 0;

      dragging = true;
      horizontalDrag = false;
      activePointerId = event.pointerId;

      card.setPointerCapture(event.pointerId);

    });


    /* ========================================================
       DRAG CARD
       ======================================================== */

    card.addEventListener("pointermove", (event) => {

      if (!dragging || animating) return;
      if (event.pointerId !== activePointerId) return;

      deltaX = event.clientX - startX;

      const deltaY = event.clientY - startY;

      // Determine whether the user is swiping horizontally
      // or scrolling vertically.
      if (!horizontalDrag) {

        if (
          Math.abs(deltaX) < 8 &&
          Math.abs(deltaY) < 8
        ) {
          return;
        }

        // Allow normal vertical page scrolling.
        if (Math.abs(deltaY) > Math.abs(deltaX)) {

          dragging = false;

          if (card.hasPointerCapture(event.pointerId)) {
            card.releasePointerCapture(event.pointerId);
          }

          activePointerId = null;

          return;

        }

        horizontalDrag = true;

      }

      card.style.transition = "none";

      const rotation = Math.max(
        -18,
        Math.min(18, deltaX / 20)
      );

      card.style.transform =
        `translateX(${deltaX}px) rotate(${rotation}deg)`;

    });


    /* ========================================================
       FINISH DRAGGING
       ======================================================== */

    card.addEventListener("pointerup", (event) => {

      if (!dragging) return;
      if (event.pointerId !== activePointerId) return;

      dragging = false;

      if (card.hasPointerCapture(event.pointerId)) {
        card.releasePointerCapture(event.pointerId);
      }

      activePointerId = null;

      const threshold = card.offsetWidth * 0.20;

      card.style.transition = "";

      if (horizontalDrag && deltaX > threshold) {

        // Swipe right: select job.
        swipeJob("right");

      } else if (horizontalDrag && deltaX < -threshold) {

        // Swipe left: skip job.
        swipeJob("left");

      } else {

        // Not far enough: return to the center.
        card.style.transform = "";

      }

      deltaX = 0;
      horizontalDrag = false;

    });


    /* ========================================================
       CANCEL DRAGGING
       ======================================================== */

    function cancelDrag() {

      if (!dragging) return;

      dragging = false;
      horizontalDrag = false;
      deltaX = 0;
      activePointerId = null;

      card.style.transition = "";
      card.style.transform = "";

    }

    card.addEventListener("pointercancel", cancelDrag);
    card.addEventListener("lostpointercapture", cancelDrag);


    /* ========================================================
       KEYBOARD CONTROLS
       ======================================================== */

    card.tabIndex = 0;

    card.addEventListener("keydown", (event) => {

      if (event.target !== card) return;

      if (event.key === "ArrowRight") {

        event.preventDefault();
        swipeJob("right");

      } else if (event.key === "ArrowLeft") {

        event.preventDefault();
        swipeJob("left");

      }

    });


    /* ========================================================
       INITIALIZE FIRST JOB
       ======================================================== */

    renderJob();

  }


  /* ==========================================================
     WAIT FOR PAGE TO LOAD
     ========================================================== */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initJobDemo
    );

  } else {

    initJobDemo();

  }

})();
