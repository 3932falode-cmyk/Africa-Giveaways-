
const africanCountries = [
  ["Algeria", "+213"],
  ["Angola", "+244"],
  ["Benin", "+229"],
  ["Botswana", "+267"],
  ["Burkina Faso", "+226"],
  ["Burundi", "+257"],
  ["Cabo Verde", "+238"],
  ["Cameroon", "+237"],
  ["Central African Republic", "+236"],
  ["Chad", "+235"],
  ["Comoros", "+269"],
  ["Congo (Republic)", "+242"],
  ["Côte d’Ivoire", "+225"],
  ["Democratic Republic of the Congo", "+243"],
  ["Djibouti", "+253"],
  ["Egypt", "+20"],
  ["Equatorial Guinea", "+240"],
  ["Eritrea", "+291"],
  ["Eswatini", "+268"],
  ["Ethiopia", "+251"],
  ["Gabon", "+241"],
  ["Gambia", "+220"],
  ["Ghana", "+233"],
  ["Guinea", "+224"],
  ["Guinea-Bissau", "+245"],
  ["Kenya", "+254"],
  ["Lesotho", "+266"],
  ["Liberia", "+231"],
  ["Libya", "+218"],
  ["Madagascar", "+261"],
  ["Malawi", "+265"],
  ["Mali", "+223"],
  ["Mauritania", "+222"],
  ["Mauritius", "+230"],
  ["Morocco", "+212"],
  ["Mozambique", "+258"],
  ["Namibia", "+264"],
  ["Niger", "+227"],
  ["Nigeria", "+234"],
  ["Rwanda", "+250"],
  ["São Tomé and Príncipe", "+239"],
  ["Senegal", "+221"],
  ["Seychelles", "+248"],
  ["Sierra Leone", "+232"],
  ["Somalia", "+252"],
  ["South Africa", "+27"],
  ["South Sudan", "+211"],
  ["Sudan", "+249"],
  ["Tanzania", "+255"],
  ["Togo", "+228"],
  ["Tunisia", "+216"],
  ["Uganda", "+256"],
  ["Zambia", "+260"],
  ["Zimbabwe", "+263"]
];

const countrySelect = document.getElementById("country");
const dialSelect = document.getElementById("dialCode");
const form = document.getElementById("applicationForm");
const modal = document.getElementById("reviewModal");
const message = document.getElementById("formMessage");

function populateCountryOptions() {
  africanCountries.forEach(([country, dial]) => {
    countrySelect.add(new Option(country, country));

    const dialOption = new Option(`${dial} — ${country}`, dial);
    dialOption.dataset.country = country;
    dialSelect.add(dialOption);
  });
}

countrySelect.addEventListener("change", () => {
  const selected = africanCountries.find(
    ([name]) => name === countrySelect.value
  );

  if (selected) {
    dialSelect.value = selected[1];
  }
});

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation"
  );

  menuToggle.textContent = isOpen ? "×" : "☰";
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

// Review modal
function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("closeModal").focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.getElementById("closeModal")
  .addEventListener("click", closeModal);

document.getElementById("finishReview")
  .addEventListener("click", closeModal);

modal.addEventListener("click", event => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
  }
});

// Application form demonstration
form.addEventListener("submit", event => {
  event.preventDefault();
  message.textContent = "";

  if (!form.reportValidity()) {
    return;
  }

  const name = document.getElementById("fullName").value.trim();
  const country = countrySelect.value;
  const programme = document.getElementById("assistanceType").value;

  const summary =
    `Thank you, ${name}. Your demonstration form preview is complete. ` +
    `Country: ${country}. Area of interest: ${programme}. ` +
    `No information has been transmitted or saved, and no official application has been created.`;

  document.getElementById("reviewSummary").textContent = summary;

  openModal();
});

// Dynamic copyright year
document.getElementById("year").textContent =
  new Date().getFullYear();

// Initialise country and calling-code lists
populateCountryOptions();
