// ==========================================================================
// DineIn - Contact & FAQs Page Script
// Handles live form validation, localStorage draft saving, searchable FAQs,
// shared mobile navbar toggle, and toast notifications.
// ==========================================================================

(() => {
  "use strict";

const DRAFT_STORAGE_KEY = "dineInContactDraft";

// Array of realistic online food ordering FAQs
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

// Form and field references
const contactForm = document.getElementById("contactForm");
const contactSuccessAlert = document.getElementById("contactSuccessAlert");
const contactErrorAlert = document.getElementById("contactErrorAlert");
const draftStatus = document.getElementById("draftStatus");
const clearDraftBtn = document.getElementById("clearDraftBtn");
const toastContainer = document.getElementById("toastContainer");

// Shared navbar elements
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

// FAQ elements
const faqAccordion = document.getElementById("faqAccordion");
const faqSearchInput = document.getElementById("faqSearchInput");
const noFaqMessage = document.getElementById("noFaqMessage");
const resetFaqSearchBtn = document.getElementById("resetFaqSearchBtn");

/**
 * Escapes HTML special characters to safely display text inside HTML strings.
 */
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Displays a notification using the shared .toast-container and .toast styles.
 */
function showToast(title, message, type = "info") {
  const toast = document.createElement("div");
  const variantClass =
    type === "success" ? "toast-success" : type === "error" ? "toast-error" : "";
  toast.className = `toast ${variantClass}`.trim();
  toast.setAttribute("role", "status");

  toast.innerHTML = `
    <div>
      <span class="toast-title">${escapeHTML(title)}</span>
      <span class="toast-message">${escapeHTML(message)}</span>
    </div>
    <button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>
  `;

  const closeBtn = toast.querySelector(".toast-close");
  const removeToast = () => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 200);
  };

  closeBtn.addEventListener("click", removeToast);
  toastContainer.appendChild(toast);
  setTimeout(removeToast, 3500);
}

/**
 * Initializes the shared vanilla JS mobile menu toggle and cart button notice.
 */
function initSharedNavbar() {
  if (navbarToggleBtn && primaryNav && !navbarToggleBtn.dataset.bound) {
    navbarToggleBtn.dataset.bound = "true";
    navbarToggleBtn.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navbarToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  if (cartTriggerBtn && !cartTriggerBtn.dataset.bound) {
    cartTriggerBtn.dataset.bound = "true";
    cartTriggerBtn.addEventListener("click", () => {
      showToast("Your Cart", "Browse dishes on the Home page to add items to your order.");
    });
  }
}

/**
 * Validates an individual field and returns an error message string (or "" if valid).
 */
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

/**
 * Updates a single input's shared validation class (.is-invalid) and error text.
 */
function validateSingleField(fieldName) {
  const input = fields[fieldName];
  const errorContainer = document.getElementById(`${input.id}Error`);
  const errorMessage = getFieldError(fieldName, input.value);

  if (errorMessage) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    errorContainer.textContent = errorMessage;
    return false;
  }

  input.classList.remove("is-invalid");
  input.setAttribute("aria-invalid", "false");
  errorContainer.textContent = "";
  return true;
}

/**
 * Saves the current form values as a draft in localStorage.
 */
function saveFormDraft() {
  const draft = {
    name: fields.name.value,
    email: fields.email.value,
    phone: fields.phone.value,
    subject: fields.subject.value,
    message: fields.message.value
  };

  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));

  const hasAnyText = Object.values(draft).some((val) => val.trim() !== "");
  draftStatus.textContent = hasAnyText ? "Draft saved locally" : "";
}

/**
 * Restores a previously saved draft from localStorage if available.
 */
function loadFormDraft() {
  const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
  if (!saved) return;

  try {
    const draft = JSON.parse(saved);
    let restoredAny = false;

    Object.keys(fields).forEach((key) => {
      if (typeof draft[key] === "string" && draft[key] !== "") {
        fields[key].value = draft[key];
        validateSingleField(key);
        restoredAny = true;
      }
    });

    if (restoredAny) {
      draftStatus.textContent = "Saved draft restored";
    }
  } catch (error) {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  }
}

/**
 * Clears validation styling, form values, and saved draft.
 */
function clearFormAndDraft() {
  contactForm.reset();
  localStorage.removeItem(DRAFT_STORAGE_KEY);
  draftStatus.textContent = "";
  contactErrorAlert.hidden = true;

  Object.keys(fields).forEach((key) => {
    const input = fields[key];
    const errorContainer = document.getElementById(`${input.id}Error`);
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    errorContainer.textContent = "";
  });
}

// Attach live validation + draft saving to every form input
Object.keys(fields).forEach((fieldName) => {
  const input = fields[fieldName];

  input.addEventListener("input", () => {
    contactSuccessAlert.hidden = true;
    contactErrorAlert.hidden = true;
    validateSingleField(fieldName);
    saveFormDraft();
  });

  input.addEventListener("blur", () => {
    validateSingleField(fieldName);
  });
});

// Handle contact form submission
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let allValid = true;
  let firstInvalidInput = null;

  Object.keys(fields).forEach((fieldName) => {
    const isFieldValid = validateSingleField(fieldName);
    if (!isFieldValid) {
      allValid = false;
      if (!firstInvalidInput) {
        firstInvalidInput = fields[fieldName];
      }
    }
  });

  if (!allValid) {
    contactSuccessAlert.hidden = true;
    contactErrorAlert.hidden = false;
    firstInvalidInput.focus();
    showToast("Check Form Fields", "Please fix the highlighted errors before sending.", "error");
    return;
  }

  clearFormAndDraft();
  contactSuccessAlert.hidden = false;
  showToast("Message Sent", "Thank you for contacting DineIn support.", "success");
});

clearDraftBtn.addEventListener("click", () => {
  contactSuccessAlert.hidden = true;
  clearFormAndDraft();
});

/**
 * Renders the Bootstrap FAQ accordion items from the given array, or shows empty state.
 */
function renderFaqs(faqsList) {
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

/**
 * Filters FAQs using the search box input.
 */
function filterFaqs() {
  const query = faqSearchInput.value.trim().toLowerCase();

  const matchingFaqs = faqsData.filter((faq) => {
    return (
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query)
    );
  });

  renderFaqs(matchingFaqs);
}

faqSearchInput.addEventListener("input", filterFaqs);
resetFaqSearchBtn.addEventListener("click", () => {
  faqSearchInput.value = "";
  renderFaqs(faqsData);
});

// Initialize navbar, draft recovery, and FAQ list on page load
document.addEventListener("DOMContentLoaded", () => {
  initSharedNavbar();
  loadFormDraft();
  renderFaqs(faqsData);
});
})();
