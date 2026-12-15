
document.addEventListener("DOMContentLoaded", () => {

  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wideScreen = window.matchMedia("(min-width: 651px)");

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }

  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (error) {}
  }


  /* =========================================
     1. MOBILE NAVIGATION
  ========================================= */

  const menuToggle = $(".menu-toggle");
  const navLinks = $(".nav_links");

  function closeMenu() {
    if (!menuToggle || !navLinks) return;

    navLinks.classList.remove("active");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function openMenu() {
    if (!menuToggle || !navLinks) return;

    navLinks.classList.add("active");
    menuToggle.classList.add("active");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
  }

  menuToggle?.addEventListener("click", () => {
    navLinks?.classList.contains("active") ? closeMenu() : openMenu();
  });

  $$(".nav_links a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (
      navLinks?.classList.contains("active") &&
      !event.target.closest(".navbar")
    ) {
      closeMenu();
    }
  });


  /* =========================================
     2. SMOOTH NAVIGATION AND PAGE TRANSITIONS
  ========================================= */

  let transitioning = false;

  $$('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const id = link.getAttribute("href").slice(1);

      if (!id || id === "top") {
        event.preventDefault();
        closeMenu();
        window.scrollTo({
          top: 0,
          behavior: reducedMotion ? "auto" : "smooth"
        });
        return;
      }

      const target = document.getElementById(id);

      if (!target) return;

      event.preventDefault();
      closeMenu();

      if (transitioning) return;

      if (reducedMotion) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }

      transitioning = true;

      const rect = link.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const overlay = document.createElement("div");
      overlay.className = "page-transition";

      const background = getComputedStyle(target).backgroundColor;

      overlay.style.background =
        background === "rgba(0, 0, 0, 0)" ? "#F3EFE7" : background;

      document.body.appendChild(overlay);

      const animation = overlay.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${radius}px at ${x}px ${y}px)` }
        ],
        {
          duration: 700,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          fill: "forwards"
        }
      );

      animation.onfinish = () => {

        target.scrollIntoView({
          behavior: "instant",
          block: "start"
        });

        overlay.style.opacity = "0";

        setTimeout(() => {
          overlay.remove();
          transitioning = false;
        }, 350);

      };

    });

  });


  /* =========================================
     3. CONTACT FORM POPUP
  ========================================= */

  const openFormButtons = $$(".open-form-btn");
  const closeFormButton = $("#closeForm");
  const formOverlay = $("#formOverlay");
  const projectSelect = $("#project");
  const successOverlay = $("#successOverlay");
  const formSuccess = $("#formSuccess");
  const closeSuccess = $("#closeSuccess");

  let returnFocusTo = null;
  let activeDialog = null;
  let formOpenedAt = 0;

  const focusableSelector =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function showDialog(overlay, trigger) {

    if (!overlay) return;

    returnFocusTo = trigger || document.activeElement;
    activeDialog = overlay;

    overlay.hidden = false;
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");

    document.body.classList.add("form-open");

    const focusTarget =
      $("[data-autofocus]", overlay) ||
      $(focusableSelector, overlay);

    focusTarget?.focus();
  }

  function hideDialog(overlay, restoreFocus = true) {

    if (!overlay) return;

    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
    overlay.hidden = true;

    activeDialog = null;

    document.body.classList.remove("form-open");

    if (restoreFocus && returnFocusTo?.isConnected) {
      returnFocusTo.focus();
    }
  }

  function openEnquiryForm(button) {

    if (!formOverlay) return;

    const packageName = button.dataset.package || "";

    if (projectSelect) {
      projectSelect.value = packageName;
    }

    clearErrors();

    formOpenedAt = Date.now();

    showDialog(formOverlay, button);
  }

  openFormButtons.forEach(button => {
    button.addEventListener("click", () => openEnquiryForm(button));
  });

  closeFormButton?.addEventListener("click", () => {
    hideDialog(formOverlay);
  });

  formOverlay?.addEventListener("click", event => {
    if (event.target === formOverlay) {
      hideDialog(formOverlay);
    }
  });

  closeSuccess?.addEventListener("click", () => {
    hideDialog(successOverlay);
  });

  successOverlay?.addEventListener("click", event => {
    if (event.target === successOverlay) {
      hideDialog(successOverlay);
    }
  });

  document.addEventListener("keydown", event => {

    if (!activeDialog) return;

    if (event.key === "Escape") {
      event.preventDefault();
      hideDialog(activeDialog);
      return;
    }

    if (event.key !== "Tab") return;

    const items = $$(focusableSelector, activeDialog)
      .filter(element => element.getClientRects().length > 0);

    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }

  });

  function showSuccess() {

    const trigger = returnFocusTo;

    hideDialog(formOverlay, false);

    if (successOverlay) {
      showDialog(successOverlay, trigger);
    }

    if (formSuccess) {
      formSuccess.hidden = false;

      setTimeout(() => {
        formSuccess.hidden = true;
      }, 4000);
    }

  }


  /* =========================================
     4. FORM VALIDATION
  ========================================= */

  const enquiryForm = $(".contact-form");
  const submitButton = enquiryForm?.querySelector('button[type="submit"]');

  const formError = $("#formError");
  const formStatus = $("#formStatus");
  const errorSummary = $("#errorSummary");

  const fields = {
    name: $("#name"),
    email: $("#email"),
    project: $("#project"),
    message: $("#message")
  };

  const rules = {

    name(value) {
      value = value.trim();

      if (!value) return "Enter your full name.";
      if (value.length < 2) return "Your name needs at least 2 characters.";

      return "";
    },

    email(value) {
      value = value.trim();

      if (!value) return "Enter your email address.";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return "Enter a valid email address.";
      }

      return "";
    },

    project(value) {
      return value ? "" : "Please select a website package.";
    },

    message(value) {
      value = value.trim();

      if (!value) return "Tell us a little about your website.";
      if (value.length < 10) return "Please add a little more detail.";
      if (value.length > 1500) return "Keep your message under 1,500 characters.";

      return "";
    }

  };

  function validateField(key) {

    const input = fields[key];

    if (!input || !rules[key]) return "";

    const error = $("#" + key + "-error");
    const message = rules[key](input.value);

    if (message) {

      input.setAttribute("aria-invalid", "true");

      if (error) {
        error.textContent = message;
        error.hidden = false;
      }

    } else {

      input.removeAttribute("aria-invalid");

      if (error) {
        error.textContent = "";
        error.hidden = true;
      }

    }

    return message;
  }

  function clearErrors() {

    Object.keys(fields).forEach(key => {

      const input = fields[key];

      if (!input) return;

      input.removeAttribute("aria-invalid");

      const error = $("#" + key + "-error");

      if (error) {
        error.textContent = "";
        error.hidden = true;
      }

    });

    if (errorSummary) errorSummary.hidden = true;
    if (formError) formError.hidden = true;
    if (formStatus) formStatus.textContent = "";

  }

  Object.keys(fields).forEach(key => {

    const input = fields[key];

    if (!input) return;

    const eventName = key === "project" ? "change" : "input";

    input.addEventListener("blur", () => {
      if (input.value || input.hasAttribute("aria-invalid")) {
        validateField(key);
      }
    });

    input.addEventListener(eventName, () => {
      if (input.hasAttribute("aria-invalid")) {
        validateField(key);
      }
    });

  });

  function showFormError(message) {

    if (formError) {
      formError.textContent = message;
      formError.hidden = false;
    } else {
      alert(message);
    }

  }

  function setBusy(busy) {

    if (!submitButton) return;

    submitButton.disabled = busy;
    submitButton.setAttribute("aria-busy", String(busy));

    submitButton.textContent = busy
      ? "Sending Enquiry..."
      : "Send Enquiry";

    if (formStatus) {
      formStatus.textContent = busy ? "Sending your enquiry..." : "";
    }

  }


  /* =========================================
     5. FORM SUBMISSION
  ========================================= */

  if (enquiryForm && submitButton) {

    enquiryForm.addEventListener("submit", async event => {

      event.preventDefault();

      if (submitButton.disabled) return;

      if (formError) formError.hidden = true;

      const invalid = Object.keys(fields).filter(key => {
        return validateField(key);
      });

      if (invalid.length) {

        if (errorSummary) {
          errorSummary.textContent =
            invalid.length === 1
              ? "Please fix the highlighted field."
              : `Please fix the ${invalid.length} highlighted fields.`;

          errorSummary.hidden = false;
        }

        fields[invalid[0]]?.focus();

        return;
      }

      if (errorSummary) errorSummary.hidden = true;

      // Honeypot spam protection
      const honeypot = enquiryForm.elements["_gotcha"];

      if (honeypot?.value) {
        enquiryForm.reset();
        showSuccess();
        return;
      }

      // Prevent submissions that happen suspiciously quickly
      if (formOpenedAt && Date.now() - formOpenedAt < 4000) {

        formOpenedAt = 0;

        showFormError(
          "Please check your details and submit your enquiry again."
        );

        return;
      }

      // Submission cooldown
      const lastSubmission = Number(safeGet("wv_last_enquiry") || 0);

      if (Date.now() - lastSubmission < 60000) {

        showFormError(
          "Please wait a minute before sending another enquiry."
        );

        return;
      }

      setBusy(true);

      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 15000);

      try {

        const response = await fetch(enquiryForm.action, {
          method: "POST",
          body: new FormData(enquiryForm),
          headers: {
            Accept: "application/json"
          },
          signal: controller.signal
        });

        if (response.ok) {

          safeSet("wv_last_enquiry", String(Date.now()));

          enquiryForm.reset();

          clearErrors();

          showSuccess();

        } else {

          showFormError(
            "Something went wrong. Please try again or email stuidiowebverse@gmail.com."
          );

        }

      } catch (error) {

        showFormError(
          "Unable to send your enquiry. Please check your internet connection."
        );

      } finally {

        clearTimeout(timeout);
        setBusy(false);

      }

    });

  }


  /* =========================================
     6. CIRCULAR WORD RING
  ========================================= */

  const wordRing = $("#sphereWordRing");

  if (wordRing && !wordRing.children.length) {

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
     7. TRUE 3D TEXT ORBIT
  ========================================= */

  const scene = $(".hero-sphere-scene");
  const orbitText = $("#orbitText");

  if (scene && orbitText && !orbitText.children.length) {

    const phrase = "WEB-VERSE STUDIO";
    const letters = [];

    const orbitRadius = () => scene.clientWidth * 0.38;

    const sphereRadius = () =>
      scene.querySelector(".sphere")?.offsetWidth / 2 || 0;

    const orbitSpeed = 0.00035;
    const arc = 160 * (Math.PI / 180);

    [...phrase].forEach(character => {

      const letter = document.createElement("span");

      letter.textContent =
        character === " " ? "\u00A0" : character;

      orbitText.appendChild(letter);
      letters.push(letter);

    });

    let rotation = 0;
    let lastTime = null;
    let paused = reducedMotion;

    function renderOrbit() {

      const radius = orbitRadius();
      const sphereR = sphereRadius();

      letters.forEach((letter, index) => {

        const progress = index / (letters.length - 1);

        const baseAngle = -arc / 2 + progress * arc;
        const angle = baseAngle + rotation;

        const x = radius * Math.sin(angle);
        const z = radius * Math.cos(angle);

        const distance = Math.sqrt(x * x + z * z);

        const hidden =
          z < 0 &&
          Math.abs(x) < sphereR &&
          distance < radius + sphereR;

        letter.style.visibility = hidden ? "hidden" : "visible";

        letter.style.transform =
          `translate3d(${x}px, 0px, ${z}px) translate(-50%, -50%)`;

      });

    }

    function animateOrbit(timestamp) {

      if (paused) {
        lastTime = null;
        return;
      }

      if (lastTime === null) lastTime = timestamp;

      const delta = Math.min(timestamp - lastTime, 100);

      rotation += delta * orbitSpeed;

      lastTime = timestamp;

      renderOrbit();

      requestAnimationFrame(animateOrbit);

    }

    renderOrbit();

    if (!paused) requestAnimationFrame(animateOrbit);

    window.addEventListener("resize", renderOrbit);

    const motionToggle = $("#motionToggle");

    if (motionToggle) {

      if (reducedMotion) {
        motionToggle.hidden = true;
      }

      motionToggle.addEventListener("click", () => {

        paused = !paused;

        document.body.classList.toggle("motion-paused", paused);

        motionToggle.textContent = paused
          ? "Play animation"
          : "Pause animation";

        if (!paused) {
          requestAnimationFrame(animateOrbit);
        }

      });

    }

  }


  /* =========================================
     8. 3D PACKAGE ROTATION
  ========================================= */

  const pricingWheel = $("#pricingWheel");
  const pricingStage = $(".pricing-stage");

  if (pricingWheel && pricingStage) {

    const packageCards = $$(".pricing-card", pricingWheel);
    const dots = $$(".carousel-dot");
    const previousButton = $(".carousel-prev");
    const nextButton = $(".carousel-next");

    let activePackage = Math.min(1, packageCards.length - 1);

    let startX = 0;

    const packageCount = packageCards.length;
    const angle = packageCount ? 360 / packageCount : 0;

    function updateCarousel() {

      if (!packageCount) return;

      const rotation = activePackage * angle;

      pricingWheel.style.transform = `rotateY(${-rotation}deg)`;

      pricingWheel.style.setProperty(
        "--counter-angle",
        `${rotation}deg`
      );

      packageCards.forEach((card, index) => {

        const isActive = index === activePackage;

        card.classList.toggle("is-active", isActive);

        card.setAttribute("aria-hidden", String(!isActive));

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

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        activePackage = index;
        updateCarousel();
      });
    });

    pricingStage.addEventListener("pointerdown", event => {
      startX = event.clientX;
    });

    pricingStage.addEventListener("pointerup", event => {

      const difference = startX - event.clientX;

      if (Math.abs(difference) < 45) return;

      difference > 0 ? nextPackage() : previousPackage();

    });

    pricingStage.addEventListener("keydown", event => {

      if (event.key === "ArrowRight") nextPackage();
      if (event.key === "ArrowLeft") previousPackage();

    });

    updateCarousel();

  }


  /* =========================================
     9. SCROLL REVEAL ANIMATIONS
  ========================================= */

  const reveals = $$(`
    .studio-heading,
    .studio-description,
    .studio-image,
    .projects-heading,
    .project-card,
    .philosophy-image,
    .philosophy-content,
    .services-intro,
    .service-item,
    .contact-content,
    .service-row,
    .process-step,
    .pricing-card,
    .faq-item
  `);

  if ("IntersectionObserver" in window && !reducedMotion) {

    const revealObserver = new IntersectionObserver((entries, observer) => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        entry.target.classList.add("visible");

        observer.unobserve(entry.target);

      });

    }, {
      threshold: 0.12
    });

    reveals.forEach(element => {
      element.classList.add("reveal");
      revealObserver.observe(element);
    });

  } else {

    reveals.forEach(element => {
      element.classList.add("visible");
    });

  }


  /* =========================================
     10. HEADER SCROLL EFFECT
  ========================================= */

  const header = $(".site-header");
  const projectCards = $$(".project-card");

  let ticking = false;

  function updateScrollEffects() {

    header?.classList.toggle("scrolled", window.scrollY > 80);

    if (wideScreen.matches && !reducedMotion) {

      const viewport = window.innerHeight;

      projectCards.forEach(card => {

        const image = $(".project-image", card);
        const info = $(".project-info", card);
        const photo = $("img", image || card);

        if (!image || !info) return;

        const progress = Math.max(0, Math.min(1,
          (viewport * 0.85 - card.getBoundingClientRect().top) /
          (viewport * 0.65)
        ));

        image.style.transform =
          `translateY(${60 - progress * 60}px) scale(${0.9 + progress * 0.1})`;

        image.style.opacity = 0.35 + progress * 0.65;

        info.style.opacity = 0.4 + progress * 0.6;

        info.style.transform =
          `translateY(${18 - progress * 18}px)`;

        if (photo) {
          photo.style.filter =
            `brightness(${0.7 + progress * 0.3})`;
        }

      });

    }

  }

  function onScroll() {

    if (ticking) return;

    ticking = true;

    requestAnimationFrame(() => {

      updateScrollEffects();

      ticking = false;

    });

  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  onScroll();


  /* =========================================
     11. IMAGE ERROR HANDLING
  ========================================= */

  $$("img").forEach(img => {

    function imageFailed() {

      img.style.opacity = "0";

      img.parentElement?.classList.add("image-unavailable");

    }

    img.addEventListener("error", imageFailed);

    if (
      img.complete &&
      img.naturalWidth === 0 &&
      img.loading !== "lazy"
    ) {
      imageFailed();
    }

  });


  /* =========================================
     12. FOOTER YEAR
  ========================================= */

  const footerYear = $(".footer-bottom p");

  if (footerYear) {

    footerYear.textContent =
      `© ${new Date().getFullYear()} Web-Verse Studio. All rights reserved.`;

  }


  /* =========================================
     13. MOUSE INTERACTIONS
  ========================================= */

  if (!hasMouse) return;


  /* Letter hover */

  $(
    ".hero h1, .studio-heading h2, .projects-heading h2, .philosophy-content h2, .services-intro h2"
  ).forEach(heading => {

    const walker = document.createTreeWalker(
      heading,
      NodeFilter.SHOW_TEXT
    );

    const nodes = [];

    while (walker.nextNode()) {
      nodes.push(walker.currentNode);
    }

    nodes.forEach(node => {

      const fragment = document.createDocumentFragment();

      node.textContent.split(/(\s+)/).forEach(part => {

        if (!part.trim()) {
          fragment.append(document.createTextNode(part));
          return;
        }

        const word = document.createElement("span");

        word.className = "cursor-word";

        [...part].forEach(character => {

          const letter = document.createElement("span");

          letter.className = "cursor-letter";
          letter.textContent = character;

          letter.addEventListener("mouseenter", () => {
            letter.classList.add("active");
          });

          letter.addEventListener("mouseleave", () => {
            letter.classList.remove("active");
          });

          word.append(letter);

        });

        fragment.append(word);

      });

      node.replaceWith(fragment);

    });

  });


  /* Custom cursor */

  const cursor = $(".custom-cursor");

  if (cursor) {

    const label = $("span", cursor);

    document.addEventListener("mousemove", event => {

      cursor.classList.add("ready");

      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;

    });

    $$(".project-image, .philosophy-image").forEach(element => {

      element.addEventListener("mouseenter", () => {

        cursor.classList.add("cursor-view");

        if (label) label.textContent = "VIEW";

      });

      element.addEventListener("mouseleave", () => {

        cursor.classList.remove("cursor-view");

        if (label) label.textContent = "";

      });

    });

    $$("a, button").forEach(element => {

      element.addEventListener("mouseenter", () => {
        cursor.classList.add("cursor-link");
      });

      element.addEventListener("mouseleave", () => {
        cursor.classList.remove("cursor-link");
      });

    });

  }


  /* Hero moving light */

  const hero = $(".hero");

  hero?.addEventListener("mousemove", event => {

    const rect = hero.getBoundingClientRect();

    hero.style.setProperty(
      "--light-x",
      `${event.clientX - rect.left}px`
    );

    hero.style.setProperty(
      "--light-y",
      `${event.clientY - rect.top}px`
    );

  });

  hero?.addEventListener("mouseleave", () => {

    hero.style.setProperty("--light-x", "-500px");
    hero.style.setProperty("--light-y", "-500px");

  });

});
