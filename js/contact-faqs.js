
// ==========================================================================
// DineIn - Contact & FAQs Page Script
// Handles contact form validation, draft saving, searchable FAQs,
// mobile navigation, and page notifications.
// ==========================================================================

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // Configuration and Data
  // ------------------------------------------------------------------------

  const DRAFT_STORAGE_KEY = "dineInContactDraft";

  const faqsData = [
    {
      id: "faq-order",
      question: "How do I place an online order with DineIn?",
      answer:
        "Browse our menu from the Home page, add your chosen dishes to the cart, enter your delivery address or select pickup, and confirm your order at checkout."
    },
    {
      id: "faq-hours",
      question: "What are your delivery and pickup hours?",
      answer:
        "Our kitchen accepts online orders daily from 11:00 AM to 11:00 PM. Orders placed before 10:45 PM are delivered the same night."
    },
    {
      id: "faq-time",
      question: "How long does food delivery usually take?",
      answer:
        "Most deliveries arrive within 30 to 45 minutes depending on your neighborhood and kitchen volume. Charcoal BBQ or slow-roasted items may take up to 50 minutes."
    },
    {
      id: "faq-cancel",
      question: "Can I modify or cancel my order after submitting it?",
      answer:
        "You can modify or cancel an order within 5 minutes of placing it by calling our support desk at +92 (51) 555-0194. Once our chefs start cooking, changes cannot be guaranteed."
    },
    {
      id: "faq-payment",
      question: "Which payment methods are accepted?",
      answer:
        "We accept Cash on Delivery, Visa and Mastercard debit/credit cards, and major mobile wallet transfers at checkout."
    },
    {
      id: "faq-allergens",
      question: "How do you handle food allergies and dietary requests?",
      answer:
        "Please mention any allergies in the special instructions box at checkout or contact us directly before ordering. While our chefs take strict precautions, our kitchen handles nuts, dairy, and wheat."
    },
    {
      id: "faq-catering",
      question: "Do you accept large group or office lunch orders?",
      answer:
        "Yes! For orders serving 10 or more people, please message us through the contact form at least 24 hours ahead so our chefs can prepare your order fresh on schedule."
    }
  ];

  // ------------------------------------------------------------------------
  // DOM Elements
  // ------------------------------------------------------------------------

  const contactForm = document.getElementById("contactForm");
  const contactSuccessAlert = document.getElementById("contactSuccessAlert");
  const contactErrorAlert = document.getElementById("contactErrorAlert");
  const draftStatus = document.getElementById("draftStatus");
  const clearDraftBtn = document.getElementById("clearDraftBtn");
  const toastContainer = document.getElementById("toastContainer");

  const navbarToggleBtn = document.getElementById("navbarToggleBtn");
  const primaryNav = document.getElementById("primaryNav");
  const cartTriggerBtn = document.getElementById("cartTriggerBtn");

  const fields = {
    name: document.getElementById("contactName"),
    email: document.getElementById("contactEmail"),
    phone: document.getElementById("contactPhone"),
    subject: document.getElementById("contactSubject"),
    message: document.getElementById("contactMessage")
  };

  const faqAccordion = document.getElementById("faqAccordion");
  const faqSearchInput = document.getElementById("faqSearchInput");
  const noFaqMessage = document.getElementById("noFaqMessage");
  const resetFaqSearchBtn = document.getElementById("resetFaqSearchBtn");

  // ------------------------------------------------------------------------
  // Utility Functions
  // ------------------------------------------------------------------------

  function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
  }

  function showToast(title, message, type = "info") {
    if (!toastContainer) return;

    const toast = document.createElement("div");

    toast.className = `toast show ${
      type === "success" ? "toast-success" :
      type === "error" ? "toast-error" : ""
    }`.trim();

    toast.setAttribute("role", "status");

    toast.innerHTML = `
      <div>
        <span class="toast-title">${escapeHTML(title)}</span>
        <span class="toast-message">${escapeHTML(message)}</span>
      </div>
      <button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>
    `;

    let removeTimer;

    function removeToast() {
      if (!toast.isConnected) return;

      toast.classList.add("is-leaving");
      clearTimeout(removeTimer);

      setTimeout(() => toast.remove(), 200);
    }

    toast.querySelector(".toast-close").addEventListener("click", removeToast);

    toastContainer.appendChild(toast);
    removeTimer = setTimeout(removeToast, 3500);
  }

  function getStorageItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn("Browser storage is unavailable.");
      return null;
    }
  }

  function setStorageItem(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn("Could not save information in browser storage.");
      return false;
    }
  }

  function removeStorageItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn("Could not remove saved browser data.");
    }
  }

  // ------------------------------------------------------------------------
  // Navbar and Cart
  // ------------------------------------------------------------------------

  function initNavbar() {
    if (navbarToggleBtn && primaryNav) {
      navbarToggleBtn.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("is-open");

        navbarToggleBtn.setAttribute("aria-expanded", String(isOpen));
      });

      primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          primaryNav.classList.remove("is-open");
          navbarToggleBtn.setAttribute("aria-expanded", "false");
        });
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          primaryNav.classList.remove("is-open");
          navbarToggleBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    if (cartTriggerBtn) {
      cartTriggerBtn.addEventListener("click", () => {
        showToast(
          "Your Cart",
          "Browse dishes on the Home page to add items to your order."
        );
      });
    }
  }

  // ------------------------------------------------------------------------
  // Contact Form Validation
  // ------------------------------------------------------------------------

  function getFieldError(fieldName, rawValue) {
    const value = rawValue.trim();

    if (fieldName === "name") {
      if (!value) return "Please enter your full name.";
      if (value.length < 2) return "Name must be at least 2 characters long.";
      return "";
    }

    if (fieldName === "email") {
      if (!value) return "Please enter your email address.";

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!emailPattern.test(value)) {
        return "Please enter a valid email address (e.g. name@example.com).";
      }

      return "";
    }

    if (fieldName === "phone") {
      if (!value) return "Please enter your phone number.";

      const allowedChars = /^[0-9+\-\s()]+$/;
      const digitCount = value.replace(/\D/g, "").length;

      if (!allowedChars.test(value) || digitCount < 10 || digitCount > 15) {
        return "Please enter a valid phone number (10 to 15 digits).";
      }

      return "";
    }

    if (fieldName === "subject") {
      if (!value) return "Please enter a subject for your message.";
      if (value.length < 3) return "Subject must be at least 3 characters long.";
      return "";
    }

    if (fieldName === "message") {
      if (!value) return "Please write your message.";
      if (value.length < 10) return "Message must be at least 10 characters long.";
      return "";
    }

    return "";
  }

  function validateSingleField(fieldName) {
    const input = fields[fieldName];

    if (!input) return false;

    const errorContainer = document.getElementById(`${input.id}Error`);
    const errorMessage = getFieldError(fieldName, input.value);

    if (errorMessage) {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");

      if (errorContainer) {
        errorContainer.textContent = errorMessage;
      }

      return false;
    }

    input.classList.remove("is-invalid");
    input.setAttribute("aria-invalid", "false");

    if (errorContainer) {
      errorContainer.textContent = "";
    }

    return true;
  }

  function validateContactForm() {
    let allValid = true;
    let firstInvalidInput = null;

    Object.keys(fields).forEach((fieldName) => {
      const isValid = validateSingleField(fieldName);

      if (!isValid) {
        allValid = false;

        if (!firstInvalidInput) {
          firstInvalidInput = fields[fieldName];
        }
      }
    });

    if (!allValid && firstInvalidInput) {
      firstInvalidInput.focus();
    }

    return allValid;
  }

  // ------------------------------------------------------------------------
  // Draft Saving and Recovery
  // ------------------------------------------------------------------------

  function saveFormDraft() {
    const draft = {};

    Object.keys(fields).forEach((key) => {
      draft[key] = fields[key].value;
    });

    const hasAnyText = Object.values(draft).some(
      (value) => value.trim() !== ""
    );

    if (!hasAnyText) {
      removeStorageItem(DRAFT_STORAGE_KEY);

      if (draftStatus) {
        draftStatus.textContent = "";
      }

      return;
    }

    const saved = setStorageItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));

    if (draftStatus) {
      draftStatus.textContent = saved ? "Draft saved locally" : "Draft could not be saved";
    }
  }

  function loadFormDraft() {
    const saved = getStorageItem(DRAFT_STORAGE_KEY);

    if (!saved) return;

    try {
      const draft = JSON.parse(saved);

      if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
        throw new Error("Invalid saved draft.");
      }

      let restoredAny = false;

      Object.keys(fields).forEach((key) => {
        if (typeof draft[key] === "string" && draft[key] !== "") {
          fields[key].value = draft[key];
          restoredAny = true;
        }
      });

      if (restoredAny && draftStatus) {
        draftStatus.textContent = "Saved draft restored";
      }
    } catch (error) {
      removeStorageItem(DRAFT_STORAGE_KEY);
    }
  }

  function clearFormAndDraft() {
    contactForm.reset();
    removeStorageItem(DRAFT_STORAGE_KEY);

    if (draftStatus) {
      draftStatus.textContent = "";
    }

    if (contactErrorAlert) {
      contactErrorAlert.hidden = true;
    }

    Object.keys(fields).forEach((key) => {
      const input = fields[key];
      const errorContainer = document.getElementById(`${input.id}Error`);

      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");

      if (errorContainer) {
        errorContainer.textContent = "";
      }
    });
  }

  // ------------------------------------------------------------------------
  // Contact Form Event Listeners
  // ------------------------------------------------------------------------

  function initContactForm() {
    if (!contactForm || !Object.values(fields).every(Boolean)) {
      console.warn("Contact form elements could not be found.");
      return;
    }

    Object.keys(fields).forEach((fieldName) => {
      const input = fields[fieldName];

      input.addEventListener("input", () => {
        if (contactSuccessAlert) contactSuccessAlert.hidden = true;
        if (contactErrorAlert) contactErrorAlert.hidden = true;

        validateSingleField(fieldName);
        saveFormDraft();
      });

      input.addEventListener("blur", () => {
        validateSingleField(fieldName);
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateContactForm()) {
        if (contactSuccessAlert) contactSuccessAlert.hidden = true;
        if (contactErrorAlert) contactErrorAlert.hidden = false;

        showToast(
          "Check Form Fields",
          "Please fix the highlighted errors before sending.",
          "error"
        );

        return;
      }

      clearFormAndDraft();

      if (contactSuccessAlert) {
        contactSuccessAlert.hidden = false;
      }

      // This is a front-end demonstration; no message is sent to a server.
      showToast(
        "Message Submitted",
        "Your form has been completed successfully."
      );
    });

    if (clearDraftBtn) {
      clearDraftBtn.addEventListener("click", () => {
        if (contactSuccessAlert) {
          contactSuccessAlert.hidden = true;
        }

        clearFormAndDraft();

        showToast("Draft Cleared", "Your saved form draft has been cleared.");
      });
    }

    loadFormDraft();
  }

  // ------------------------------------------------------------------------
  // FAQ Accordion
  // ------------------------------------------------------------------------

  function renderFaqs(faqsList) {
    if (!faqAccordion || !noFaqMessage) return;

    faqAccordion.innerHTML = "";

    if (faqsList.length === 0) {
      noFaqMessage.hidden = false;
      return;
    }

    noFaqMessage.hidden = true;

    faqsList.forEach((faq, index) => {
      const headingId = `heading-${faq.id}`;
      const collapseId = `collapse-${faq.id}`;
      const isFirst = index === 0;

      const item = document.createElement("div");
      item.className = "accordion-item";

      item.innerHTML = `
        <h3 class="accordion-header" id="${headingId}">
          <button
            class="accordion-button ${isFirst ? "" : "collapsed"}"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#${collapseId}"
            aria-expanded="${isFirst ? "true" : "false"}"
            aria-controls="${collapseId}"
          >
            ${escapeHTML(faq.question)}
          </button>
        </h3>

        <div
          id="${collapseId}"
          class="accordion-collapse collapse ${isFirst ? "show" : ""}"
          aria-labelledby="${headingId}"
          data-bs-parent="#faqAccordion"
        >
          <div class="accordion-body">
            ${escapeHTML(faq.answer)}
          </div>
        </div>
      `;

      faqAccordion.appendChild(item);
    });
  }

  function filterFaqs() {
    if (!faqSearchInput) return;

    const query = faqSearchInput.value.trim().toLowerCase();

    const matchingFaqs = faqsData.filter((faq) => {
      return (
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query)
      );
    });

    renderFaqs(matchingFaqs);
  }

  function initFaqs() {
    if (!faqAccordion || !noFaqMessage) return;

    renderFaqs(faqsData);

    if (faqSearchInput) {
      faqSearchInput.addEventListener("input", filterFaqs);
    }

    if (resetFaqSearchBtn) {
      resetFaqSearchBtn.addEventListener("click", () => {
        if (faqSearchInput) {
          faqSearchInput.value = "";
        }

        renderFaqs(faqsData);
      });
    }
  }

  // ------------------------------------------------------------------------
  // Initialize Page
  // ------------------------------------------------------------------------

  function initContactFaqsPage() {
    initNavbar();
    initContactForm();
    initFaqs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initContactFaqsPage);
  } else {
    initContactFaqsPage();
  }

})();
