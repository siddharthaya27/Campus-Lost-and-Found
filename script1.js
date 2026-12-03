
/* ==========================================
   CAMPUS LOST & FOUND
   JavaScript functionality
========================================== */

// Storage key used for saving reports
const STORAGE_KEY = "campusLostFoundReports_v2";

// Sample demo reports
const demoItems = [
  {
    id: "demo1",
    type: "Lost",
    title: "Black water bottle",
    category: "Water bottle",
    location: "Library, Block 32",
    date: "2026-11-29",
    contact: "Demo contact: use campus help desk",
    details: "Matte black bottle with a small sticker."
  },
  {
    id: "demo2",
    type: "Found",
    title: "Blue notebook",
    category: "Stationery",
    location: "Academic Block",
    date: "2026-11-30",
    contact: "Demo contact: use campus help desk",
    details: "Blue cover notebook found near the classroom corridor."
  },
  {
    id: "demo3",
    type: "Lost",
    title: "Wireless earbuds case",
    category: "Electronics",
    location: "Canteen",
    date: "2026-11-27",
    contact: "Demo contact: use campus help desk",
    details: "White charging case. No brand details included."
  }
];


// Load existing reports or demo reports
let reports = loadReports();

// Current selected report type
let selectedType = "Lost";


// ==========================================
// DOM ELEMENTS
// ==========================================

const views = document.querySelectorAll(".view");
const navButtons = document.querySelectorAll(".nav-btn");

const form = document.getElementById("report-form");
const typeNote = document.getElementById("type-note");

const searchInput = document.getElementById("search-input");
const typeFilter = document.getElementById("type-filter");
const categoryFilter = document.getElementById("category-filter");

const listingGrid = document.getElementById("listing-grid");
const recentList = document.getElementById("recent-list");

const emptyState = document.getElementById("empty-state");
const resultsCount = document.getElementById("results-count");

const dialog = document.getElementById("item-dialog");
const dialogBody = document.getElementById("dialog-body");


// ==========================================
// LOCAL STORAGE
// ==========================================

// Load saved reports from browser
function loadReports() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    // If saved reports exist, use them
    if (Array.isArray(saved)) {
      return saved;
    }

    // Otherwise show demo reports
    return demoItems;

  } catch (error) {
    return demoItems;
  }
}


// Save reports to browser
function saveReports() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(reports)
  );
}


// ==========================================
// PAGE NAVIGATION
// ==========================================

function openView(viewName) {

  // Show the selected page
  views.forEach(view => {
    view.classList.toggle(
      "active-view",
      view.id === viewName
    );
  });

  // Highlight active navigation button
  navButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.view === viewName
    );
  });

  // Update content when opening pages
  if (viewName === "browse") {
    renderListings();
  }

  if (viewName === "home") {
    renderRecent();
  }

  // Scroll to the top
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


// Navigation buttons
navButtons.forEach(button => {
  button.addEventListener("click", () => {
    openView(button.dataset.view);
  });
});


// Buttons that open other pages
document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    openView(button.dataset.open);
  });
});


// ==========================================
// LOST / FOUND SELECTION
// ==========================================

// Home page Lost and Found buttons
document.querySelectorAll("[data-report-type]").forEach(button => {

  button.addEventListener("click", () => {

    // Select Lost or Found
    setReportType(button.dataset.reportType);

    // Open report form
    openView("report");
  });
});


// Form Lost and Found buttons
document.querySelectorAll(".type-option").forEach(button => {

  button.addEventListener("click", () => {
    setReportType(button.dataset.type);
  });
});


// Change report type
function setReportType(type) {

  selectedType = type;

  // Highlight selected button
  document.querySelectorAll(".type-option").forEach(button => {

    button.classList.toggle(
      "selected",
      button.dataset.type === type
    );

  });

  // Change explanation according to selection
  if (type === "Lost") {

    typeNote.textContent =
      "Post details about an item you are trying to find.";

  } else {

    typeNote.textContent =
      "Share where you found an item so its owner can locate it.";

  }
}


// ==========================================
// SUBMIT REPORT
// ==========================================

form.addEventListener("submit", function(event) {

  // Prevent page refresh
  event.preventDefault();

  // Read form data
  const data = new FormData(form);

  // Create a new report object
  const report = {

    id: Date.now().toString(),

    type: selectedType,

    title: data.get("title").trim(),

    category: data.get("category"),

    location: data.get("location").trim(),

    date: data.get("date"),

    contact: data.get("contact").trim(),

    details: data.get("details").trim()

  };


  // Add new report to the beginning
  reports.unshift(report);


  // Save reports
  saveReports();


  // Reset form
  form.reset();


  // Reset type to Lost
  setReportType("Lost");


  // Display success message
  showToast("Report posted. Thank you for helping!");


  // Open Browse page
  openView("browse");

});


// ==========================================
// SEARCH AND FILTERS
// ==========================================

// Update results when user types or changes filter
[searchInput, typeFilter, categoryFilter].forEach(element => {

  element.addEventListener("input", renderListings);

});


// Clear filter buttons
document.getElementById("clear-filters")
  .addEventListener("click", clearFilters);

document.getElementById("empty-clear")
  .addEventListener("click", clearFilters);


// Reset all filters
function clearFilters() {

  searchInput.value = "";

  typeFilter.value = "All";

  categoryFilter.value = "All";

  renderListings();

}


// ==========================================
// FILTER REPORTS
// ==========================================

function getFiltered() {

  // Read search keyword
  const query = searchInput.value.trim().toLowerCase();

  // Read selected filters
  const type = typeFilter.value;
  const category = categoryFilter.value;


  // Filter reports
  return reports.filter(item => {

    // Search through multiple fields
    const searchable = [

      item.title,
      item.category,
      item.location,
      item.details

    ].join(" ").toLowerCase();


    // Check keyword match
    const matchesSearch =
      !query || searchable.includes(query);


    // Check Lost / Found selection
    const matchesType =
      type === "All" || item.type === type;


    // Check category
    const matchesCategory =
      category === "All" || item.category === category;


    // Return reports matching all conditions
    return (
      matchesSearch &&
      matchesType &&
      matchesCategory
    );

  });

}


// ==========================================
// CREATE ITEM CARD
// ==========================================

function cardHTML(item) {

  return `

    <article class="item-card">

      <div class="card-top">

        <span class="badge ${item.type.toLowerCase()}">
          ${item.type.toUpperCase()}
        </span>

        <span class="category">
          ${escapeHTML(item.category)}
        </span>

      </div>


      <h3>${escapeHTML(item.title)}</h3>


      <div class="item-meta">

        <span>
          📍 ${escapeHTML(item.location)}
        </span>

        <span>
          📅 ${escapeHTML(item.date || "Date not provided")}
        </span>

      </div>


      ${
        item.details
          ? `<p class="item-detail">
              ${escapeHTML(item.details)}
             </p>`
          : ""
      }


      <button
        class="card-button"
        data-details="${item.id}">

        View Details

      </button>

    </article>

  `;

}


// ==========================================
// DISPLAY BROWSE LISTINGS
// ==========================================

function renderListings() {

  // Get filtered reports
  const filtered = getFiltered();


  // Generate cards
  listingGrid.innerHTML = filtered
    .map(cardHTML)
    .join("");


  // Update result count
  resultsCount.textContent =
    `${filtered.length} item${filtered.length === 1 ? "" : "s"} found`;


  // Show or hide empty state
  emptyState.classList.toggle(
    "hidden",
    filtered.length > 0
  );


  // Hide listing grid if no results
  listingGrid.classList.toggle(
    "hidden",
    filtered.length === 0
  );


  // Add detail button functionality
  bindDetails();

}


// ==========================================
// DISPLAY RECENT REPORTS ON HOME PAGE
// ==========================================

function renderRecent() {

  // Display first three reports
  recentList.innerHTML = reports
    .slice(0, 3)
    .map(cardHTML)
    .join("");


  // Activate View Details buttons
  bindDetails();

}


// ==========================================
// VIEW DETAILS
// ==========================================

function bindDetails() {

  document.querySelectorAll("[data-details]").forEach(button => {

    button.addEventListener("click", () => {

      showDetails(button.dataset.details);

    });

  });

}


// Open details popup
function showDetails(id) {

  // Find selected item
  const item = reports.find(report => report.id === id);


  // Stop if item does not exist
  if (!item) {
    return;
  }


  // Create details content
  dialogBody.innerHTML = `

    <span class="badge ${item.type.toLowerCase()}">
      ${item.type.toUpperCase()}
    </span>

    <h2>${escapeHTML(item.title)}</h2>

    <p>

      <strong>Category:</strong>
      ${escapeHTML(item.category)}

      <br>

      <strong>Location:</strong>
      ${escapeHTML(item.location)}

      <br>

      <strong>Date:</strong>
      ${escapeHTML(item.date || "Not provided")}

    </p>

    <p>
      ${escapeHTML(item.details || "No extra details were added.")}
    </p>

    <p>

      <strong>Contact:</strong>
      ${escapeHTML(item.contact)}

    </p>

    <p class="small-note">

      For safety, meet in a public campus location
      and verify ownership before handing over an item.

    </p>

  `;


  // Open popup
  dialog.showModal();

}


// Close popup button
document.getElementById("dialog-close")
  .addEventListener("click", () => {

    dialog.close();

  });


// Close popup when clicking outside
dialog.addEventListener("click", event => {

  if (event.target === dialog) {
    dialog.close();
  }

});


// ==========================================
// SECURITY: ESCAPE HTML
// ==========================================

function escapeHTML(value) {

  return String(value ?? "").replace(
    /[&<>"']/g,

    character => ({

      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"

    }[character])

  );

}


// ==========================================
// TOAST NOTIFICATION
// ==========================================

let toastTimer;


function showToast(message) {

  const toast = document.getElementById("toast");


  // Set notification text
  toast.textContent = message;


  // Show notification
  toast.classList.add("show");


  // Remove previous timer if any
  clearTimeout(toastTimer);


  // Hide notification after 2.5 seconds
  toastTimer = setTimeout(() => {

    toast.classList.remove("show");

  }, 2500);

}


// ==========================================
// INITIALIZATION
// ==========================================

// Render home page reports
renderRecent();

// Set default report type
setReportType("Lost");
