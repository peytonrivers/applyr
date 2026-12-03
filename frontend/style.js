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

(function initJobDemo() {

  function initialize() {

    const card = document.getElementById("demo-card");
    const image = document.getElementById("demo-image");

    const company = document.getElementById("demo-company");
    const state = document.getElementById("demo-state");
    const level = document.getElementById("demo-level");
    const title = document.getElementById("demo-title");

    const likeButton = document.getElementById("demo-like");
    const dislikeButton = document.getElementById("demo-dislike");

    const feedback = document.getElementById("demo-feedback");
    const hint = document.getElementById("demo-hint");

    const dots = document.querySelectorAll(".job-demo-dot");

    if (
      !card ||
      !image ||
      !company ||
      !state ||
      !level ||
      !title ||
      !likeButton ||
      !dislikeButton ||
      !feedback
    ) {
      return;
    }


    /* ========================================================
       DEMO JOBS
       ======================================================== */

    const jobs = [
      {
        company: "Riverside Bistro",
        state: "Texas",
        level: "Entry Level",
        title: "Line Cook",
        image: 6937428,
        alt: "Professional restaurant kitchen"
      },
      {
        company: "Acme",
        state: "North Carolina",
        level: "Entry Level",
        title: "Software Engineer",
        image: 7988087,
        alt: "Software development workspace"
      },
      {
        company: "Grandview Hotels",
        state: "Florida",
        level: "Entry Level",
        title: "Hotel Front Desk Agent",
        image: 40624362,
        alt: "Hotel hospitality environment"
      },
      {
        company: "Creative Media Co.",
        state: "California",
        level: "Mid Level",
        title: "Video Producer",
        image: 38058993,
        alt: "Media production workspace"
      },
      {
        company: "Pinecrest Recreation",
        state: "Colorado",
        level: "Mid Level",
        title: "Recreation Coach",
        image: 20594357,
        alt: "Sports and recreation environment"
      }
    ];


    /* ========================================================
       CONFIGURATION
       ======================================================== */

    const SWIPE_THRESHOLD = 0.20;

    const ANIMATION_DURATION = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches ? 0 : 320;

    let currentIndex = 0;

    let animating = false;
    let dragging = false;

    let activePointer = null;

    let startX = 0;
    let startY = 0;

    let currentX = 0;
    let currentY = 0;

    let gestureDirection = null;


    /* ========================================================
       IMAGE PRELOADING
       ======================================================== */

    function imageURL(id) {
      return (
        `https://images.pexels.com/photos/${id}/` +
        `pexels-photo-${id}.jpeg` +
        `?auto=compress&cs=tinysrgb&w=1200`
      );
    }

    const preloadedImages = jobs.map(job => {
      const preload = new Image();

      preload.src = imageURL(job.image);

      return preload;
    });


    /* ========================================================
       RENDER JOB
       ======================================================== */

    function renderJob() {

      const job = jobs[currentIndex];

      company.textContent = job.company;
      state.textContent = job.state;
      level.textContent = job.level;
      title.textContent = job.title;

      image.src = preloadedImages[currentIndex].src;
      image.alt = job.alt;

      dots.forEach((dot, index) => {
        dot.classList.toggle(
          "active",
          index === currentIndex
        );
      });
    }


    /* ========================================================
       SWIPE CONFIRMATION POPUP
       ======================================================== */

    function showSwipeFeedback(direction) {

      const isApply = direction === "right";

      feedback.textContent = isApply
        ? "✓ Application Queued!"
        : "× Job Skipped";

      feedback.classList.toggle("is-apply", isApply);
      feedback.classList.toggle("is-skip", !isApply);

      feedback.classList.add("visible");

      if (hint) {
        hint.textContent = isApply
          ? "Application queued! (Demo)"
          : "Job skipped.";
      }
    }

    function clearSwipeFeedback() {

      feedback.classList.remove(
        "visible",
        "is-apply",
        "is-skip"
      );

      feedback.textContent = "";
    }


    /* ========================================================
       SWIPE JOB
       ======================================================== */

    function swipeJob(direction) {

      if (animating) {
        return;
      }

      animating = true;
      dragging = false;

      // Show the popup immediately.
      showSwipeFeedback(direction);

      // Preserve the current dragged position before
      // beginning the original CSS animation.
      card.classList.remove("is-dragging");

      void card.offsetWidth;

      card.classList.add(
        direction === "right"
          ? "swipe-right"
          : "swipe-left"
      );

      card.style.transform = "";

      // Original 320ms slide-out animation.
      setTimeout(() => {

        // Prepare the next card without a transition.
        card.classList.add("demo-reset");

        card.classList.remove(
          "swipe-right",
          "swipe-left"
        );

        clearSwipeFeedback();

        currentIndex =
          (currentIndex + 1) % jobs.length;

        renderJob();

        // Ensure the reset position is rendered before
        // starting the original entrance animation.
        requestAnimationFrame(() => {

          requestAnimationFrame(() => {

            card.classList.remove("demo-reset");

            currentX = 0;
            currentY = 0;

            setTimeout(() => {

              animating = false;

              if (hint) {
                hint.textContent =
                  "Swipe right to apply or left to skip.";
              }

            }, ANIMATION_DURATION);

          });

        });

      }, ANIMATION_DURATION);
    }


    /* ========================================================
       RESET CARD
       ======================================================== */

    function resetCard() {

      card.classList.remove("is-dragging");

      card.style.transform = "";

      currentX = 0;
      currentY = 0;

      clearSwipeFeedback();
    }


    /* ========================================================
       POINTER DOWN
       ======================================================== */

    card.addEventListener("pointerdown", event => {

      if (animating || dragging) {
        return;
      }

      if (!event.isPrimary) {
        return;
      }

      if (
        event.pointerType === "mouse" &&
        event.button !== 0
      ) {
        return;
      }

      if (event.target.closest("button")) {
        return;
      }

      dragging = true;

      activePointer = event.pointerId;

      startX = event.clientX;
      startY = event.clientY;

      currentX = 0;
      currentY = 0;

      gestureDirection = null;

      card.classList.add("is-dragging");

      card.setPointerCapture(event.pointerId);
    });


    /* ========================================================
       POINTER MOVE
       ======================================================== */

    card.addEventListener("pointermove", event => {

      if (
        !dragging ||
        animating ||
        event.pointerId !== activePointer
      ) {
        return;
      }

      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;

      // Determine whether the user is swiping
      // horizontally or scrolling vertically.

      if (!gestureDirection) {

        if (
          Math.abs(deltaX) < 6 &&
          Math.abs(deltaY) < 6
        ) {
          return;
        }

        gestureDirection =
          Math.abs(deltaX) > Math.abs(deltaY)
            ? "horizontal"
            : "vertical";
      }

      // Allow normal vertical page scrolling.

      if (gestureDirection === "vertical") {
        return;
      }

      currentX = deltaX;
      currentY = deltaY;

      const rotation = Math.max(
        -16,
        Math.min(
          16,
          (currentX / card.offsetWidth) * 30
        )
      );

      card.style.transform = `
        translate3d(
          ${currentX}px,
          ${currentY * 0.25}px,
          0
        )
        rotate(${rotation}deg)
      `;
    });


    /* ========================================================
       POINTER UP
       ======================================================== */

    card.addEventListener("pointerup", event => {

      if (
        !dragging ||
        event.pointerId !== activePointer
      ) {
        return;
      }

      dragging = false;
      activePointer = null;

      if (card.hasPointerCapture(event.pointerId)) {
        card.releasePointerCapture(event.pointerId);
      }

      const threshold =
        card.offsetWidth * SWIPE_THRESHOLD;

      if (
        gestureDirection === "horizontal" &&
        Math.abs(currentX) >= threshold
      ) {

        swipeJob(
          currentX > 0 ? "right" : "left"
        );

      } else {

        resetCard();

      }
    });


    /* ========================================================
       CANCELLED SWIPE
       ======================================================== */

    function cancelSwipe() {

      if (!dragging) {
        return;
      }

      dragging = false;
      activePointer = null;

      resetCard();
    }

    card.addEventListener(
      "pointercancel",
      cancelSwipe
    );

    card.addEventListener(
      "lostpointercapture",
      cancelSwipe
    );


    /* ========================================================
       THUMBS-UP / THUMBS-DOWN BUTTONS
       ======================================================== */

    likeButton.addEventListener("click", () => {

      if (!dragging) {
        swipeJob("right");
      }

    });

    dislikeButton.addEventListener("click", () => {

      if (!dragging) {
        swipeJob("left");
      }

    });


    /* ========================================================
       KEYBOARD ACCESSIBILITY
       ======================================================== */

    card.setAttribute("tabindex", "0");

    card.addEventListener("keydown", event => {

      if (animating || dragging) {
        return;
      }

      if (event.key === "ArrowRight") {

        event.preventDefault();
        swipeJob("right");

      } else if (event.key === "ArrowLeft") {

        event.preventDefault();
        swipeJob("left");

      }
    });


    /* ========================================================
       INITIALIZE
       ======================================================== */

    renderJob();

  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initialize
    );

  } else {

    initialize();

  }

})();
