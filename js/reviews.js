
// ==========================================================================
// DineIn - Customer Reviews Page Script
// Displays customer reviews, calculates rating statistics, filters and sorts
// reviews, saves new reviews in localStorage, and handles page notifications.
// ==========================================================================

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // Configuration and Initial Reviews
  // ------------------------------------------------------------------------

  const REVIEWS_STORAGE_KEY = "dineInCustomerReviews";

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

  // ------------------------------------------------------------------------
  // DOM Elements
  // ------------------------------------------------------------------------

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

  const navbarToggleBtn = document.getElementById("navbarToggleBtn");
  const primaryNav = document.getElementById("primaryNav");
  const cartTriggerBtn = document.getElementById("cartTriggerBtn");

  const starFilterSelect = document.getElementById("starFilterSelect");
  const sortReviewsSelect = document.getElementById("sortReviewsSelect");
  const reviewsList = document.getElementById("reviewsList");
  const visibleReviewsLabel = document.getElementById("visibleReviewsLabel");
  const noReviewsMessage = document.getElementById("noReviewsMessage");
  const showAllReviewsBtn = document.getElementById("showAllReviewsBtn");

  let allReviews = [];

  // ------------------------------------------------------------------------
  // Utility and Storage Functions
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

  function getSavedReviews() {
    try {
      return localStorage.getItem(REVIEWS_STORAGE_KEY);
    } catch (error) {
      console.warn("Browser storage is unavailable.");
      return null;
    }
  }

  function saveReviews() {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(allReviews));
      return true;
    } catch (error) {
      console.warn("Reviews could not be saved in browser storage.");
      return false;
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
  // Review Data Management
  // ------------------------------------------------------------------------

  function isValidReview(review) {
    return (
      review &&
      typeof review === "object" &&
      typeof review.name === "string" &&
      review.name.trim().length >= 2 &&
      Number.isInteger(Number(review.rating)) &&
      Number(review.rating) >= 1 &&
      Number(review.rating) <= 5 &&
      typeof review.comment === "string" &&
      review.comment.trim().length >= 10 &&
      typeof review.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(review.date)
    );
  }

  function loadReviews() {
    const saved = getSavedReviews();

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          allReviews = parsed.filter(isValidReview);

          // Keep valid saved reviews, even if some entries were invalid.
          return;
        }
      } catch (error) {
        console.warn("Saved reviews could not be read. Loading sample reviews.");
      }
    }

    allReviews = [...initialReviews];
    saveReviews();
  }

  // ------------------------------------------------------------------------
  // Rating Helpers
  // ------------------------------------------------------------------------

  function buildStarString(rating) {
    const rounded = Math.max(0, Math.min(5, Math.round(rating)));

    return (
      "\u2605".repeat(rounded) +
      "\u2606".repeat(5 - rounded)
    );
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }

  function formatDate(isoDate) {
    const parsed = new Date(`${isoDate}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
      return isoDate;
    }

    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  // ------------------------------------------------------------------------
  // Rating Summary
  // ------------------------------------------------------------------------

  function renderRatingSummary() {
    if (
      !averageRatingValue ||
      !averageStarsDisplay ||
      !totalReviewsCount ||
      !starBreakdownContainer
    ) {
      return;
    }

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
      total === 1
        ? "Based on 1 customer review"
        : `Based on ${total} customer reviews`;

    starBreakdownContainer.innerHTML = "";

    [5, 4, 3, 2, 1].forEach((starLevel) => {
      const count = counts[starLevel];
      const percentage =
        total > 0 ? Math.round((count / total) * 100) : 0;

      const row = document.createElement("div");

      row.className = "breakdown-row";

      row.innerHTML = `
        <span class="breakdown-label">${starLevel} &#9733;</span>

        <div
          class="breakdown-bar-track"
          role="progressbar"
          aria-label="${starLevel} star reviews"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${percentage}"
        >
          <div
            class="breakdown-bar-fill"
            style="width: ${percentage}%"
          ></div>
        </div>

        <span class="breakdown-count">${count}</span>
      `;

      starBreakdownContainer.appendChild(row);
    });
  }

  // ------------------------------------------------------------------------
  // Review List Rendering
  // ------------------------------------------------------------------------

  function renderReviewsList() {
    if (
      !starFilterSelect ||
      !sortReviewsSelect ||
      !reviewsList ||
      !visibleReviewsLabel ||
      !noReviewsMessage
    ) {
      return;
    }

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

      return Number(b.id) - Number(a.id);
    });

    reviewsList.innerHTML = "";

    visibleReviewsLabel.textContent =
      `Showing ${filtered.length} of ${allReviews.length} reviews`;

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
              <span class="review-avatar" aria-hidden="true">
                ${escapeHTML(getInitials(review.name))}
              </span>

              <div>
                <h3 class="review-author-name">
                  ${escapeHTML(review.name)}
                </h3>

                <time
                  class="review-date"
                  datetime="${escapeHTML(review.date)}"
                >
                  ${escapeHTML(formatDate(review.date))}
                </time>
              </div>
            </div>

            <div class="review-rating-col">
              <div
                class="review-stars"
                aria-label="${Number(review.rating)} out of 5 stars"
              >
                ${buildStarString(Number(review.rating))}
              </div>

              <span class="badge">
                ${Number(review.rating)} / 5
              </span>
            </div>
          </div>

          <p class="review-comment">
            ${escapeHTML(review.comment)}
          </p>
        </article>
      `;

      reviewsList.appendChild(col);
    });
  }

  // ------------------------------------------------------------------------
  // Review Form Validation
  // ------------------------------------------------------------------------

  function validateReviewForm() {
    if (!reviewForm || !reviewerNameInput || !reviewCommentInput) {
      return false;
    }

    let isValid = true;

    const nameErrorEl = document.getElementById("reviewerNameError");
    const ratingErrorEl = document.getElementById("reviewRatingError");
    const commentErrorEl = document.getElementById("reviewCommentError");

    const nameValue = reviewerNameInput.value.trim();

    const selectedRatingInput = reviewForm.querySelector(
      'input[name="reviewRating"]:checked'
    );

    const commentValue = reviewCommentInput.value.trim();

    if (!nameValue || nameValue.length < 2) {
      reviewerNameInput.classList.add("is-invalid");
      reviewerNameInput.setAttribute("aria-invalid", "true");

      if (nameErrorEl) {
        nameErrorEl.textContent = !nameValue
          ? "Please enter your name."
          : "Name must be at least 2 characters long.";
      }

      isValid = false;
    } else {
      reviewerNameInput.classList.remove("is-invalid");
      reviewerNameInput.setAttribute("aria-invalid", "false");

      if (nameErrorEl) {
        nameErrorEl.textContent = "";
      }
    }

    if (!selectedRatingInput) {
      if (ratingErrorEl) {
        ratingErrorEl.textContent = "Please select a star rating from 1 to 5.";
      }

      isValid = false;
    } else if (ratingErrorEl) {
      ratingErrorEl.textContent = "";
    }

    if (!commentValue || commentValue.length < 10) {
      reviewCommentInput.classList.add("is-invalid");
      reviewCommentInput.setAttribute("aria-invalid", "true");

      if (commentErrorEl) {
        commentErrorEl.textContent = !commentValue
          ? "Please write a brief comment about your order."
          : "Comment must be at least 10 characters long.";
      }

      isValid = false;
    } else {
      reviewCommentInput.classList.remove("is-invalid");
      reviewCommentInput.setAttribute("aria-invalid", "false");

      if (commentErrorEl) {
        commentErrorEl.textContent = "";
      }
    }

    return isValid;
  }

  // ------------------------------------------------------------------------
  // Review Form Event Listeners
  // ------------------------------------------------------------------------

  function initReviewForm() {
    if (
      !reviewForm ||
      !reviewerNameInput ||
      !reviewCommentInput
    ) {
      console.warn("Review form elements could not be found.");
      return;
    }

    reviewerNameInput.addEventListener("input", () => {
      if (reviewSuccessAlert) reviewSuccessAlert.hidden = true;
      if (reviewErrorAlert) reviewErrorAlert.hidden = true;

      if (reviewerNameInput.value.trim().length >= 2) {
        reviewerNameInput.classList.remove("is-invalid");
        reviewerNameInput.setAttribute("aria-invalid", "false");

        const errorElement = document.getElementById("reviewerNameError");

        if (errorElement) {
          errorElement.textContent = "";
        }
      }
    });

    reviewCommentInput.addEventListener("input", () => {
      if (reviewSuccessAlert) reviewSuccessAlert.hidden = true;
      if (reviewErrorAlert) reviewErrorAlert.hidden = true;

      if (reviewCommentInput.value.trim().length >= 10) {
        reviewCommentInput.classList.remove("is-invalid");
        reviewCommentInput.setAttribute("aria-invalid", "false");

        const errorElement = document.getElementById("reviewCommentError");

        if (errorElement) {
          errorElement.textContent = "";
        }
      }
    });

    reviewForm
      .querySelectorAll('input[name="reviewRating"]')
      .forEach((radio) => {
        radio.addEventListener("change", () => {
          if (reviewSuccessAlert) reviewSuccessAlert.hidden = true;
          if (reviewErrorAlert) reviewErrorAlert.hidden = true;

          const errorElement = document.getElementById("reviewRatingError");

          if (errorElement) {
            errorElement.textContent = "";
          }
        });
      });

    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateReviewForm()) {
        if (reviewSuccessAlert) reviewSuccessAlert.hidden = true;
        if (reviewErrorAlert) reviewErrorAlert.hidden = false;

        showToast(
          "Review Incomplete",
          "Please fill in your name, rating, and comment.",
          "error"
        );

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

      const saved = saveReviews();

      reviewForm.reset();

      if (reviewErrorAlert) reviewErrorAlert.hidden = true;
      if (reviewSuccessAlert) reviewSuccessAlert.hidden = false;

      renderRatingSummary();
      renderReviewsList();

      showToast(
        saved ? "Review Published" : "Review Added",
        saved
          ? "Your review has been saved in this browser."
          : "Your review is visible now, but could not be saved for future visits.",
        saved ? "success" : "error"
      );
    });
  }

  // ------------------------------------------------------------------------
  // Filter and Sort Controls
  // ------------------------------------------------------------------------

  function initReviewFilters() {
    if (starFilterSelect) {
      starFilterSelect.addEventListener("change", renderReviewsList);
    }

    if (sortReviewsSelect) {
      sortReviewsSelect.addEventListener("change", renderReviewsList);
    }

    if (showAllReviewsBtn && starFilterSelect) {
      showAllReviewsBtn.addEventListener("click", () => {
        starFilterSelect.value = "all";
        renderReviewsList();
      });
    }
  }

  // ------------------------------------------------------------------------
  // Initialize Page
  // ------------------------------------------------------------------------

  function initReviewsPage() {
    initNavbar();
    loadReviews();
    renderRatingSummary();
    renderReviewsList();
    initReviewForm();
    initReviewFilters();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReviewsPage);
  } else {
    initReviewsPage();
  }

})();
