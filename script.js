
// MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav_links");

menuToggle.addEventListener("click", function() {
  navLinks.classList.toggle("active");

  const isOpen = navLinks.classList.contains("active");

  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );
});

function closeMenu() {
  navLinks.classList.remove("active");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

document.querySelectorAll(".nav_links a").forEach(function(link) {
  link.addEventListener("click", closeMenu);
});

// CONTACT FORM POPUP


const openFormButtons = document.querySelectorAll(".open-form-btn");
const closeForm = document.getElementById("closeForm");
const formOverlay = document.getElementById("formOverlay");
const projectSelect = document.getElementById("project");

openFormButtons.forEach(function(button) {
  button.addEventListener("click", function() {

    const packageName = button.dataset.package;

    projectSelect.value = packageName || "";

    formOverlay.classList.add("active");
  });
});

closeForm.addEventListener("click", function() {
  formOverlay.classList.remove("active");
});

formOverlay.addEventListener("click", function(event) {
  if (event.target === formOverlay) {
    formOverlay.classList.remove("active");
  }
});


// CONTACT FORM SUBMISSION


const enquiryForm = document.querySelector(".contact-form");
const formSuccess = document.getElementById("formSuccess");
const submitButton = enquiryForm.querySelector('button[type="submit"]');

enquiryForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  // Prevent multiple submissions
  if (submitButton.disabled) return;

  submitButton.disabled = true;
  submitButton.textContent = "Sending Enquiry...";

  const formData = new FormData(enquiryForm);

  try {
    const response = await fetch(enquiryForm.action, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json"
      }
    });

    if (response.ok) {
      enquiryForm.reset();

      formOverlay.classList.remove("active");

      formSuccess.hidden = false;

      // Show success message
      
formSuccess.hidden = false;

setTimeout(function() {
  formSuccess.hidden = true;
}, 4000);
    } else {
      alert("Something went wrong. Please try again.");
    }

  } catch (error) {
    alert("Unable to send your enquiry. Please check your internet connection.");

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send Enquiry";
  }
});

const contactForm = document.querySelector(".contact-form");
const successOverlay = document.getElementById("successOverlay");
const closeSuccess = document.getElementById("closeSuccess");
const formError = document.querySelector(".form-error");

contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const submitButton = contactForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    formError.hidden = true;

    try {
        const response = await fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: {
                "Accept": "application/json"
            }
        });

        if (response.ok) {
            contactForm.reset();
            successOverlay.hidden = false;
        } else {
            formError.hidden = false;
        }

    } catch (error) {
        formError.hidden = false;

    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML =
            'Send Enquiry <span>↗</span>';
    }
});

closeSuccess.addEventListener("click", function () {
    successOverlay.hidden = true;
});

successOverlay.addEventListener("click", function (e) {
    if (e.target === successOverlay) {
        successOverlay.hidden = true;
    }
});





const wordRing = document.getElementById("sphereWordRing");

if (wordRing) {
  const text = "WEB-VERSE STUDIO  •  ";
  const characters = [...text];
  const radius = wordRing.offsetWidth * 0.47;

  characters.forEach((character, index) => {
    const letter = document.createElement("span");
    const angle = (360 / characters.length) * index;

    letter.textContent = character;

    letter.style.transform =
      `translate(-50%, -100%) rotate(${angle}deg) translateY(-${radius}px) rotate(90deg)`;

    wordRing.appendChild(letter);
  });
}



/* =========================================
   WEB-VERSE — TRUE 3D TEXT ORBIT
========================================= */

const scene = document.querySelector(".hero-sphere-scene");
const orbitText = document.getElementById("orbitText");

if (scene && orbitText) {

    const phrase = "WEB-VERSE STUDIO";
    const letters = [];

    const orbitRadius = () => scene.clientWidth * 0.38;
    const sphereRadius = () =>
        scene.querySelector(".sphere").offsetWidth / 2;

    const orbitSpeed = 0.00035;
    const arc = 160 * (Math.PI / 180);

    [...phrase].forEach((character) => {

        const letter = document.createElement("span");

        letter.textContent =
            character === " " ? "\u00A0" : character;

        orbitText.appendChild(letter);
        letters.push(letter);

    });

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let startTime = null;

    function animateOrbit(timestamp) {

        if (!startTime) startTime = timestamp;

        const elapsed = timestamp - startTime;

        const rotation = reducedMotion
            ? 0
            : elapsed * orbitSpeed;

        const radius = orbitRadius();
        const sphereR = sphereRadius();

        letters.forEach((letter, index) => {

            const progress = index / (letters.length - 1);

            const baseAngle =
                -arc / 2 + progress * arc;

            const angle = baseAngle + rotation;

            const x = radius * Math.sin(angle);
            const z = radius * Math.cos(angle);

            // Check whether the letter is behind the sphere
            const distanceFromCenter = Math.sqrt(
                x * x + z * z
            );

            const isBehind = z < 0;

            const isInsideSphereSilhouette =
                Math.abs(x) < sphereR &&
                distanceFromCenter < radius + sphereR;

            letter.style.visibility =
                isBehind && isInsideSphereSilhouette
                    ? "hidden"
                    : "visible";

            letter.style.transform = `
              translate3d(${x}px, 0px, ${z}px)
              translate(-50%, -50%)
              rotateY(0deg)
              rotateX(0deg)
              rotateZ(0deg)
          `;
        });

        requestAnimationFrame(animateOrbit);
    }

    requestAnimationFrame(animateOrbit);
}


/* =========================================
   3D PACKAGE ROTATION
========================================= */

const pricingWheel = document.getElementById("pricingWheel");
const pricingStage = document.querySelector(".pricing-stage");

if (pricingWheel && pricingStage) {

    const packageCards = [
        ...pricingWheel.querySelectorAll(".pricing-card")
    ];

    const dots = document.querySelectorAll(".carousel-dot");
    const previousButton = document.querySelector(".carousel-prev");
    const nextButton = document.querySelector(".carousel-next");

    let activePackage = 1; // Business Website starts at the front

    let startX = 0;
    let endX = 0;

    const packageCount = packageCards.length;
    const angle = 360 / packageCount;

    function updateCarousel() {

        const rotation = activePackage * angle;

        pricingWheel.style.transform =
            `rotateY(${-rotation}deg)`;

        pricingWheel.style.setProperty(
            "--counter-angle",
            `${rotation}deg`
        );

        packageCards.forEach((card, index) => {

            const isActive = index === activePackage;

            card.classList.toggle("is-active", isActive);

            card.setAttribute(
                "aria-hidden",
                isActive ? "false" : "true"
            );

            card.querySelectorAll("button").forEach(button => {
                button.tabIndex = isActive ? 0 : -1;
            });
        });

        dots.forEach((dot, index) => {
            dot.classList.toggle(
                "is-active",
                index === activePackage
            );
        });
    }

    function nextPackage() {
        activePackage = (activePackage + 1) % packageCount;
        updateCarousel();
    }

    function previousPackage() {
        activePackage =
            (activePackage - 1 + packageCount) % packageCount;

        updateCarousel();
    }

    nextButton?.addEventListener("click", nextPackage);
    previousButton?.addEventListener("click", previousPackage);

    /* Swipe and drag */

    pricingStage.addEventListener("pointerdown", event => {
        startX = event.clientX;
        endX = startX;
    });

    pricingStage.addEventListener("pointerup", event => {

        endX = event.clientX;

        const difference = startX - endX;

        if (Math.abs(difference) < 45) return;

        if (difference > 0) {
            nextPackage();
        } else {
            previousPackage();
        }
    });

    pricingStage.addEventListener("pointercancel", () => {
        startX = 0;
        endX = 0;
    });

    /* Keyboard navigation */

    pricingStage.addEventListener("keydown", event => {

        if (event.key === "ArrowRight") {
            nextPackage();
        }

        if (event.key === "ArrowLeft") {
            previousPackage();
        }
    });

    updateCarousel();
}
