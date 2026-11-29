// ==========================================================================
// DineIn - About Chefs Page Script
// Renders 8 chefs, supports live name search + specialty filter, modal details,
// shared mobile navbar toggle, and toast notifications.
// ==========================================================================

(() => {
  "use strict";

/**
 * Generates a self-contained SVG portrait image as a data URI using DineIn
 * palette colours (#FAF7F2, #F3EDE3, #D9532F, #1E1E1E, #C6943A).
 */
function createChefPortrait(initials, bgColor, accentColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" role="img" aria-hidden="true">
      <rect width="400" height="280" fill="${bgColor}" />
      <circle cx="200" cy="140" r="95" fill="${accentColor}" opacity="0.2" />
      <path d="M148 94 C135 94 128 74 146 66 C152 46 180 42 200 50 C220 42 248 46 254 66 C272 74 265 94 252 94 Z" fill="#FFFFFF" stroke="#1E1E1E" stroke-width="4" />
      <rect x="155" y="92" width="90" height="20" rx="4" fill="#FAF7F2" stroke="#1E1E1E" stroke-width="4" />
      <circle cx="200" cy="155" r="36" fill="#FAF7F2" stroke="#1E1E1E" stroke-width="4" />
      <path d="M126 260 C128 214 162 198 200 198 C238 198 272 214 274 260 Z" fill="#D9532F" stroke="#1E1E1E" stroke-width="4" />
      <text x="200" y="164" text-anchor="middle" font-family="Georgia, serif" font-size="24" font-weight="700" fill="#1E1E1E">${initials}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Array of 8 DineIn chefs with realistic profiles
const chefsData = [
  {
    id: 1,
    name: "Chef Tariq Mahmood",
    specialty: "South Asian & Grill",
    yearsOfExperience: 14,
    bio: "Trained in Lahore's traditional charcoal kitchens, Tariq leads our live-fire BBQ station. He balances smoky marinades with slow-roasted whole spices so every grilled platter arrives tender and aromatic.",
    signatureDish: "Charcoal Seekh Platter with Saffron Rice",
    image: createChefPortrait("TM", "#F3EDE3", "#D9532F")
  },
  {
    id: 2,
    name: "Chef Elena Rossi",
    specialty: "Italian Cuisine",
    yearsOfExperience: 11,
    bio: "Born in Bologna, Elena oversees DineIn's handmade pasta and wood-fired flatbread menu. She prepares fresh semolina dough daily and crafts slow-simmered sauces tailored to travel well for delivery.",
    signatureDish: "Truffle Mushroom Tagliatelle",
    image: createChefPortrait("ER", "#FAF7F2", "#C6943A")
  },
  {
    id: 3,
    name: "Chef Kenji Sato",
    specialty: "Pan-Asian",
    yearsOfExperience: 9,
    bio: "Kenji brings precision knife work and bold umami flavors to our Asian wok and bowl kitchen. From hand-folded dumplings to crispy sesame glazes, he focuses on clean ingredients and vibrant textures.",
    signatureDish: "Crispy Honey-Chili Ramen Bowl",
    image: createChefPortrait("KS", "#F3EDE3", "#D9532F")
  },
  {
    id: 4,
    name: "Chef Nadia Al-Mansoor",
    specialty: "Mediterranean",
    yearsOfExperience: 12,
    bio: "Nadia specializes in wholesome Mediterranean platters, wood-baked flatbreads, and herb-marinated proteins. Her recipes highlight olive oil, citrus, and house-whipped mezze dips.",
    signatureDish: "Za'atar Roasted Chicken & Mezze Box",
    image: createChefPortrait("NA", "#FAF7F2", "#C6943A")
  },
  {
    id: 5,
    name: "Chef Marcus Bennett",
    specialty: "American Classics",
    yearsOfExperience: 8,
    bio: "Marcus runs our gourmet burger and smokehouse line. He grinds custom beef blends in-house and bakes brioche buns every morning so takeout burgers stay juicy from kitchen to doorstep.",
    signatureDish: "Smoked Brisket & Aged Cheddar Burger",
    image: createChefPortrait("MB", "#F3EDE3", "#D9532F")
  },
  {
    id: 6,
    name: "Chef Claire Dubois",
    specialty: "Pastry & Desserts",
    yearsOfExperience: 10,
    bio: "A graduate of Parisian pastry training, Claire crafts every dessert on the DineIn menu. She uses dark Belgian chocolate, roasted pistachios, and Madagascar vanilla for rich yet balanced finishes.",
    signatureDish: "Warm Molten Dark Chocolate Tart",
    image: createChefPortrait("CD", "#FAF7F2", "#C6943A")
  },
  {
    id: 7,
    name: "Chef Zainab Qureshi",
    specialty: "South Asian & Grill",
    yearsOfExperience: 7,
    bio: "Zainab leads our dum biryanis, karahi specials, and slow-cooked curries. She tests spice ratios batch by batch to deliver authentic comfort food with consistent heat and richness.",
    signatureDish: "Smoked Dum Mutton Biryani",
    image: createChefPortrait("ZQ", "#F3EDE3", "#D9532F")
  },
  {
    id: 8,
    name: "Chef Mateo Alvarez",
    specialty: "Mediterranean",
    yearsOfExperience: 13,
    bio: "Mateo oversees coastal seafood dishes and plant-forward bowls. His focus on charred vegetables, bright chimichurri, and sustainable fillets gives diners fresh, lighter ordering options.",
    signatureDish: "Garlic-Herb Grilled Salmon & Quinoa Bowl",
    image: createChefPortrait("MA", "#FAF7F2", "#C6943A")
  }
];

// DOM elements
const chefsGrid = document.getElementById("chefsGrid");
const chefSearchInput = document.getElementById("chefSearchInput");
const specialtyFilter = document.getElementById("specialtyFilter");
const resetChefFiltersBtn = document.getElementById("resetChefFilters");
const emptyResetBtn = document.getElementById("emptyResetBtn");
const noChefsMessage = document.getElementById("noChefsMessage");
const chefCountLabel = document.getElementById("chefCountLabel");
const toastContainer = document.getElementById("toastContainer");

// Shared navbar elements
const navbarToggleBtn = document.getElementById("navbarToggleBtn");
const primaryNav = document.getElementById("primaryNav");
const cartTriggerBtn = document.getElementById("cartTriggerBtn");

// Bootstrap modal element and instance
const chefModalElement = document.getElementById("chefDetailModal");
const chefModal =
  typeof bootstrap !== "undefined" && chefModalElement
    ? new bootstrap.Modal(chefModalElement)
    : null;

/**
 * Escapes HTML special characters to safely insert text into markup.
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
  toast.className = `toast show ${type === "success" ? "toast-success" : ""}`.trim();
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
 * Populates the specialty dropdown with unique specialties from chefsData.
 */
function populateSpecialtyOptions() {
  const uniqueSpecialties = [...new Set(chefsData.map((chef) => chef.specialty))].sort();

  uniqueSpecialties.forEach((specialty) => {
    const option = document.createElement("option");
    option.value = specialty;
    option.textContent = specialty;
    specialtyFilter.appendChild(option);
  });
}

/**
 * Opens the Bootstrap modal populated with the selected chef's full profile.
 */
function openChefModal(chefId) {
  const chef = chefsData.find((item) => item.id === chefId);
  if (!chef) return;

  const modalImg = document.getElementById("modalChefImage");
  modalImg.src = chef.image;
  modalImg.alt = `Portrait illustration of ${chef.name}, ${chef.specialty} specialist`;

  document.getElementById("modalChefSpecialty").textContent = chef.specialty;
  document.getElementById("modalChefName").textContent = chef.name;
  document.getElementById("modalChefExperience").textContent =
    `${chef.yearsOfExperience} years of culinary experience`;
  document.getElementById("modalChefBio").textContent = chef.bio;
  document.getElementById("modalChefSignature").textContent = chef.signatureDish;

  if (chefModal) {
    chefModal.show();
  }
}

/**
 * Renders the filtered list of chef cards into the grid, or displays the empty message.
 */
function renderChefs(chefsList) {
  chefsGrid.innerHTML = "";
  chefCountLabel.textContent = `Showing ${chefsList.length} of ${chefsData.length} chefs`;

  if (chefsList.length === 0) {
    noChefsMessage.hidden = false;
    return;
  }

  noChefsMessage.hidden = true;

  chefsList.forEach((chef) => {
    const col = document.createElement("div");
    col.className = "col-sm-6 col-lg-3";

    col.innerHTML = `
      <article
        class="card chef-card"
        tabindex="0"
        role="button"
        aria-label="View full profile for ${escapeHTML(chef.name)}"
        data-chef-id="${chef.id}"
      >
        <img
          src="${chef.image}"
          alt="Portrait of ${escapeHTML(chef.name)}, ${escapeHTML(chef.specialty)} chef"
          class="chef-card-img"
        >
        <div class="chef-card-body">
          <div>
            <span class="badge badge-solid">${escapeHTML(chef.specialty)}</span>
          </div>
          <h3 class="chef-card-title">${escapeHTML(chef.name)}</h3>
          <p class="chef-experience">${chef.yearsOfExperience} years experience</p>
          <p class="chef-bio-snippet">${escapeHTML(chef.bio.slice(0, 95))}...</p>
          <div class="chef-signature-preview">
            <strong>Signature Dish</strong>
            <span>${escapeHTML(chef.signatureDish)}</span>
          </div>
          <span class="chef-card-cta">Click for full details &rarr;</span>
        </div>
      </article>
    `;

    const cardEl = col.querySelector(".chef-card");
    cardEl.addEventListener("click", () => openChefModal(chef.id));
    cardEl.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openChefModal(chef.id);
      }
    });

    chefsGrid.appendChild(col);
  });
}

/**
 * Filters chefsData using both the live name search and selected specialty.
 */
function applyChefFilters() {
  const searchTerm = chefSearchInput.value.trim().toLowerCase();
  const selectedSpecialty = specialtyFilter.value;

  const filteredChefs = chefsData.filter((chef) => {
    const matchesName = chef.name.toLowerCase().includes(searchTerm);
    const matchesSpecialty =
      selectedSpecialty === "all" || chef.specialty === selectedSpecialty;

    return matchesName && matchesSpecialty;
  });

  renderChefs(filteredChefs);
}

/**
 * Resets search input and specialty dropdown back to defaults.
 */
function resetFilters() {
  chefSearchInput.value = "";
  specialtyFilter.value = "all";
  applyChefFilters();
}

// Event listeners for live filtering and reset actions
chefSearchInput.addEventListener("input", applyChefFilters);
specialtyFilter.addEventListener("change", applyChefFilters);
resetChefFiltersBtn.addEventListener("click", resetFilters);
emptyResetBtn.addEventListener("click", resetFilters);

// Initialize page on load
document.addEventListener("DOMContentLoaded", () => {
  initSharedNavbar();
  populateSpecialtyOptions();
  renderChefs(chefsData);
});
})();
