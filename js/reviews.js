// ==========================================================================
// DineIn - Customer Reviews Page Script
// Displays reviews, calculates rating stats, filters/sorts, saves new reviews
// to localStorage, and handles shared mobile navbar toggle + toasts.
// ==========================================================================

(() => {
  "use strict";

const REVIEWS_STORAGE_KEY = "dineInCustomerReviews";

// Initial customer reviews array
const initialReviews = [
  {
    id: 1,
    name: "Hira Tariq",
    rating: 5,
    comment:
      "Ordered the Charcoal Seekh Platter and Truffle Tagliatelle for dinner. Everything arrived piping hot in sealed packaging and tasted just like dining at the restaurant.",
    date: "2026-11-24"
  },
  {
    id: 2,
    name: "Omar Farooq",
    rating: 4,
    comment:
      "Great portions and fast 35-minute delivery. The smoked brisket burger stayed juicy and the fries were still crisp.",
    date: "2026-11-21"
  },
  {
    id: 3,
    name: "Sana Mirza",
    rating: 5,
    comment:
      "Chef Claire's molten chocolate tart is unbeatable! Easy online checkout and friendly delivery rider.",
    date: "2026-11-19"
  },
  {
    id: 4,
    name: "Bilal Ahmed",
    rating: 3,
    comment:
      "The Smoked Dum Mutton Biryani had wonderful flavor, though delivery took about 10 minutes longer than estimated during Friday rush.",
    date: "2026-11-15"
  },
  {
    id: 5,
    name: "Mehwish Raza",
    rating: 5,
    comment:
      "We ordered the Za'atar Roasted Chicken & Mezze Box for a family lunch. Fresh pita, vibrant dips, and generous servings.",
    date: "2026-11-10"
  },
  {
    id: 6,
    name: "Daniel Joseph",
    rating: 4,
    comment:
      "Crispy Honey-Chili Ramen Bowl had the right kick of heat. Will definitely order again on weekends.",
    date: "2026-11-06"
  }
];

// DOM elements
const averageRatingValue = document.getElementById("averageRatingValue");
const averageStarsDisplay = document.getElementById("averageStarsDisplay");
const totalReviewsCount = document.getElementById("totalReviewsCount");
const starBreakdownContainer = document.getElementById("starBreakdownContainer");

const reviewForm = document.getElementById("reviewForm");
const reviewerNameInput = document.getElementById("reviewerName");
const reviewCommentInput = document.getElementById("reviewComment");
const reviewSuccessAlert = document.getElementById("reviewSuccessAlert");
const reviewErrorAlert = document.getElementById("reviewErrorAlert");
const toastContainer = document.getElementById("toastContainer");

// Shared navbar elements
const navbarToggleBtn = document.getElementById("navbarToggleBtn");
const primaryNav = document.getElementById("primaryNav");
const cartTriggerBtn = document.getElementById("cartTriggerBtn");

const starFilterSelect = document.getElementById("starFilterSelect");
const sortReviewsSelect = document.getElementById("sortReviewsSelect");
const reviewsList = document.getElementById("reviewsList");
const visibleReviewsLabel = document.getElementById("visibleReviewsLabel");
const noReviewsMessage = document.getElementById("noReviewsMessage");
const showAllReviewsBtn = document.getElementById("showAllReviewsBtn");

// Active reviews array loaded from localStorage or initialized from initialReviews
let allReviews = [];

/**
 * Escapes HTML special characters to safely display user-submitted text.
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
 * Loads reviews from localStorage, or seeds localStorage with initialReviews.
 */
function loadReviews() {
  const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        allReviews = parsed;
        return;
      }
    } catch (error) {
      // Fall back to default array if saved JSON is invalid
    }
  }

  allReviews = [...initialReviews];
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));
}

/**
 * Saves the current allReviews array to localStorage.
 */
function saveReviews() {
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));
}

/**
 * Returns filled and empty Unicode stars for a rating from 1 to 5.
 */
function buildStarString(rating) {
  const rounded = Math.round(rating);
  return "\u2605".repeat(rounded) + "\u2606".repeat(5 - rounded);
}

/**
 * Extracts up to 2 uppercase initials from a reviewer's name.
 */
function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Formats YYYY-MM-DD into a readable date like "Nov 24, 2026".
 */
function formatDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

/**
 * Calculates and renders the average rating and counts for stars 5 down to 1.
 */
function renderRatingSummary() {
  const total = allReviews.length;
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  allReviews.forEach((review) => {
    const rating = Number(review.rating);
    if (counts[rating] !== undefined) {
      counts[rating] += 1;
      sum += rating;
    }
  });

  const average = total > 0 ? sum / total : 0;

  averageRatingValue.textContent = average.toFixed(1);
  averageStarsDisplay.textContent = buildStarString(average);
  totalReviewsCount.textContent =
    total === 1 ? "Based on 1 customer review" : `Based on ${total} customer reviews`;

  starBreakdownContainer.innerHTML = "";

  [5, 4, 3, 2, 1].forEach((starLevel) => {
    const count = counts[starLevel];
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

    const row = document.createElement("div");
    row.className = "breakdown-row";
    row.innerHTML = `
      <span class="breakdown-label">${starLevel} &#9733;</span>
      <div class="breakdown-bar-track" aria-label="${starLevel} star reviews: ${count}">
        <div class="breakdown-bar-fill" style="width: ${percentage}%"></div>
      </div>
      <span class="breakdown-count">${count}</span>
    `;
    starBreakdownContainer.appendChild(row);
  });
}

/**
 * Filters and sorts allReviews, then renders the cards or "No reviews yet" message.
 */
function renderReviewsList() {
  const starFilter = starFilterSelect.value;
  const sortBy = sortReviewsSelect.value;

  let filtered = allReviews.filter((review) => {
    if (starFilter === "all") return true;
    return Number(review.rating) === Number(starFilter);
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "highest" && b.rating !== a.rating) {
      return b.rating - a.rating;
    }
    if (b.date !== a.date) {
      return b.date.localeCompare(a.date);
    }
    return b.id - a.id;
  });

  reviewsList.innerHTML = "";
  visibleReviewsLabel.textContent = `Showing ${filtered.length} of ${allReviews.length} reviews`;

  if (filtered.length === 0) {
    noReviewsMessage.hidden = false;
    return;
  }

  noReviewsMessage.hidden = true;

  filtered.forEach((review) => {
    const col = document.createElement("div");
    col.className = "col-md-6";

    col.innerHTML = `
      <article class="card review-card">
        <div class="review-card-top">
          <div class="review-author">
            <span class="review-avatar" aria-hidden="true">${escapeHTML(getInitials(review.name))}</span>
            <div>
              <h3 class="review-author-name">${escapeHTML(review.name)}</h3>
              <time class="review-date" datetime="${escapeHTML(review.date)}">
                ${escapeHTML(formatDate(review.date))}
              </time>
            </div>
          </div>
          <div class="review-rating-col">
            <div class="review-stars" aria-label="${review.rating} out of 5 stars">
              ${buildStarString(review.rating)}
            </div>
            <span class="badge">${review.rating} / 5</span>
          </div>
        </div>
        <p class="review-comment">${escapeHTML(review.comment)}</p>
      </article>
    `;

    reviewsList.appendChild(col);
  });
}

/**
 * Validates the add-review form and displays clear field-level error messages.
 */
function validateReviewForm() {
  let isValid = true;

  const nameErrorEl = document.getElementById("reviewerNameError");
  const ratingErrorEl = document.getElementById("reviewRatingError");
  const commentErrorEl = document.getElementById("reviewCommentError");

  const nameValue = reviewerNameInput.value.trim();
  const selectedRatingInput = reviewForm.querySelector('input[name="reviewRating"]:checked');
  const commentValue = reviewCommentInput.value.trim();

  if (!nameValue || nameValue.length < 2) {
    reviewerNameInput.classList.add("is-invalid");
    nameErrorEl.textContent = !nameValue
      ? "Please enter your name."
      : "Name must be at least 2 characters long.";
    isValid = false;
  } else {
    reviewerNameInput.classList.remove("is-invalid");
    nameErrorEl.textContent = "";
  }

  if (!selectedRatingInput) {
    ratingErrorEl.textContent = "Please select a star rating from 1 to 5.";
    isValid = false;
  } else {
    ratingErrorEl.textContent = "";
  }

  if (!commentValue || commentValue.length < 10) {
    reviewCommentInput.classList.add("is-invalid");
    commentErrorEl.textContent = !commentValue
      ? "Please write a brief comment about your order."
      : "Comment must be at least 10 characters long.";
    isValid = false;
  } else {
    reviewCommentInput.classList.remove("is-invalid");
    commentErrorEl.textContent = "";
  }

  return isValid;
}

// Clear inline validation errors as the user edits fields
reviewerNameInput.addEventListener("input", () => {
  reviewSuccessAlert.hidden = true;
  reviewErrorAlert.hidden = true;
  if (reviewerNameInput.value.trim().length >= 2) {
    reviewerNameInput.classList.remove("is-invalid");
    document.getElementById("reviewerNameError").textContent = "";
  }
});

reviewCommentInput.addEventListener("input", () => {
  reviewSuccessAlert.hidden = true;
  reviewErrorAlert.hidden = true;
  if (reviewCommentInput.value.trim().length >= 10) {
    reviewCommentInput.classList.remove("is-invalid");
    document.getElementById("reviewCommentError").textContent = "";
  }
});

reviewForm.querySelectorAll('input[name="reviewRating"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    reviewSuccessAlert.hidden = true;
    reviewErrorAlert.hidden = true;
    document.getElementById("reviewRatingError").textContent = "";
  });
});

// Handle new review submission
reviewForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateReviewForm()) {
    reviewSuccessAlert.hidden = true;
    reviewErrorAlert.hidden = false;
    showToast("Review Incomplete", "Please fill in your name, rating, and comment.", "error");
    return;
  }

  const selectedRating = Number(
    reviewForm.querySelector('input[name="reviewRating"]:checked').value
  );

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const newReview = {
    id: Date.now(),
    name: reviewerNameInput.value.trim(),
    rating: selectedRating,
    comment: reviewCommentInput.value.trim(),
    date: `${year}-${month}-${day}`
  };

  allReviews.unshift(newReview);
  saveReviews();

  reviewForm.reset();
  reviewErrorAlert.hidden = true;
  reviewSuccessAlert.hidden = false;

  renderRatingSummary();
  renderReviewsList();
  showToast("Review Published", "Your DineIn review has been saved.", "success");
});

// Filter and sort listeners
starFilterSelect.addEventListener("change", renderReviewsList);
sortReviewsSelect.addEventListener("change", renderReviewsList);
showAllReviewsBtn.addEventListener("click", () => {
  starFilterSelect.value = "all";
  renderReviewsList();
});

// Initialize page on load
document.addEventListener("DOMContentLoaded", () => {
  initSharedNavbar();
  loadReviews();
  renderRatingSummary();
  renderReviewsList();
});
})();
