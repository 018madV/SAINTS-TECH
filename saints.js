document.addEventListener("DOMContentLoaded", () => {
  /* =================================================
     1. RESPONSIVE MOBILE NAVIGATION
     ================================================= */
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  if (menuToggle && navMenu) {
    menuToggle.setAttribute("aria-label", "Toggle navigation menu");
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("show");
      const isExpanded = navMenu.classList.contains("show");
      menuToggle.setAttribute("aria-expanded", String(isExpanded));
    });

    document.querySelectorAll("#navMenu a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        navMenu.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* =================================================
     2. SMOOTH SCROLLING & ACTIVE HEADER LINK HIGHLIGHT
     ================================================= */
  const headerLinks = document.querySelectorAll("#navMenu a");
  const sections = document.querySelectorAll("section[id]");

  function setActiveLink(id) {
    headerLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        setActiveLink(targetId.replace("#", ""));
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: "smooth",
        });
      }
    });
  });

  window.addEventListener("scroll", () => {
    let currentSection = "home";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 130;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });
    setActiveLink(currentSection);
  });

  /* =================================================
     3. SKILL PROGRESS BARS SCROLL ANIMATION
     ================================================= */
  const skillBars = document.querySelectorAll("#skills .progress-fill");
  const skillsSection = document.getElementById("skills");

  skillBars.forEach((bar) => {
    const inlineWidth = bar.style.width;
    const dataWidth = bar.dataset.progress;
    const targetWidth = inlineWidth || (dataWidth ? `${dataWidth}%` : "0%");

    bar.dataset.targetWidth = targetWidth;
    bar.style.width = "0%";
  });

  function animateSkillBars() {
    skillBars.forEach((bar, index) => {
      setTimeout(() => {
        bar.style.width = bar.dataset.targetWidth;
      }, index * 90);
    });
  }

  if (skillsSection && skillBars.length > 0 && "IntersectionObserver" in window) {
    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateSkillBars();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    skillObserver.observe(skillsSection);
  } else {
    animateSkillBars();
  }

  /* =================================================
     4. INTERACTIVE SERVICE PILLS
     ================================================= */
  const servicePills = document.querySelectorAll(".service-pill");
  const selectedServicesInput = document.getElementById("selectedServicesInput");
  const serviceError = document.getElementById("serviceError");

  function updateSelectedServices() {
    const selected = Array.from(servicePills)
      .filter((pill) => pill.classList.contains("selected"))
      .map((pill) => pill.dataset.service);

    if (selectedServicesInput) {
      selectedServicesInput.value = selected.join(", ");
    }

    if (selected.length > 0 && serviceError) {
      serviceError.textContent = "";
    }
  }

  servicePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pill.classList.toggle("selected");
      updateSelectedServices();
    });
  });

  /* =================================================
     5. REAL WEB3FORMS SUBMISSION
     ================================================= */
  const contactForm = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("name")?.value.trim();
      const email = document.getElementById("email")?.value.trim();
      const message = document.getElementById("message")?.value.trim();
      const selectedServices = selectedServicesInput?.value.trim();

      const botcheck = document.getElementById("botcheck");
      if (botcheck) {
        botcheck.checked = false;
      }

      if (!selectedServices) {
        if (serviceError) {
          serviceError.textContent = "Please select at least one service.";
        }
        return;
      }

      if (!name || !email || !message) {
        formStatus.style.color = "#d93025";
        formStatus.textContent = "Please fill in all required fields.";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.querySelector("span").textContent = "Sending...";
      formStatus.style.color = "#6a0dad";
      formStatus.textContent = "Sending your message...";

      try {
        const formData = new FormData(contactForm);
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (response.ok && result.success) {
          formStatus.style.color = "#188038";
          formStatus.textContent = `Thank you, ${name}! Your message has been sent successfully.`;
          contactForm.reset();
          if (botcheck) {
            botcheck.checked = false;
          }
          servicePills.forEach((pill) => pill.classList.remove("selected"));
          if (selectedServicesInput) selectedServicesInput.value = "";
        } else {
          formStatus.style.color = "#d93025";
          formStatus.textContent = result.message || "Something went wrong. Please try again.";
        }
      } catch (error) {
        formStatus.style.color = "#d93025";
        formStatus.textContent = "Network error. Please check your internet connection and try again.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector("span").textContent = "Send Message";
      }
    });
  }
});