
const startInput = document.getElementById("startDate");
const endInput = document.getElementById("endDate");
const inclusiveInput = document.getElementById("inclusive");

const totalDaysEl = document.getElementById("totalDays");
const businessDaysEl = document.getElementById("businessDays");
const dateNotice = document.getElementById("dateNotice");
const resetButton = document.getElementById("resetButton");

// Optional element: displays excluded weekday holidays.
const holidayDaysEl = document.getElementById("holidayDays");

// Karnataka statewide general holidays + national holidays.
// Dates are stored in YYYY-MM-DD format.

const HOLIDAYS = {
  2026: {
    "2026-01-15": "Makara Sankranti",
    "2026-01-26": "Republic Day",
    "2026-03-19": "Ugadi",
    "2026-03-21": "Khutub-E-Ramzan",
    "2026-03-31": "Mahaveera Jayanthi",
    "2026-04-03": "Good Friday",
    "2026-04-14": "Ambedkar Jayanthi",
    "2026-04-20": "Basava Jayanthi / Akshaya Tritiya",
    "2026-05-01": "May Day",
    "2026-05-28": "Bakrid",
    "2026-06-26": "Last Day of Moharam",
    "2026-08-15": "Independence Day",
    "2026-08-26": "Eid-Milad",
    "2026-09-14": "Vinayaka Vrata",
    "2026-10-02": "Gandhi Jayanthi",
    "2026-10-20": "Mahanavami / Ayudhapooja",
    "2026-10-21": "Vijayadasami",
    "2026-11-10": "Balipadyami / Deepavali",
    "2026-11-27": "Kanakadasa Jayanthi",
    "2026-12-25": "Christmas"
  },

  2027: {
    "2027-01-15": "Makara Sankranti",
    "2027-01-26": "Republic Day",
    "2027-03-06": "Maha Shivaratri",
    "2027-03-10": "Khutub-E-Ramzan",
    "2027-03-26": "Good Friday",
    "2027-04-07": "Ugadi",
    "2027-04-14": "Ambedkar Jayanthi",
    "2027-05-01": "May Day",
    "2027-05-17": "Bakrid",
    "2027-06-16": "Last Day of Moharam",
    "2027-08-15": "Independence Day",
    "2027-09-04": "Vinayaka Vrata",
    "2027-09-29": "Mahalaya Amavasye",
    "2027-10-02": "Gandhi Jayanthi",
    "2027-10-15": "Valmiki Jayanthi",
    "2027-10-28": "Naraka Chaturdashi",
    "2027-10-30": "Deepavali",
    "2027-11-01": "Kannada Rajyotsava",
    "2027-11-16": "Kanakadasa Jayanthi"
  }
};

const DAY = 86400000;

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return null;

  return date;
}

function formatDate(date) {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0")
  ].join("-");
}

function getHoliday(date) {
  const year = date.getUTCFullYear();
  const key = formatDate(date);

  return HOLIDAYS[year]?.[key] || null;
}

function setDefaultDates() {
  const today = new Date();

  const todayUTC = new Date(Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ));

  const september15 = new Date(Date.UTC(
    today.getFullYear(), 8, 15
  ));

  const start = september15 > todayUTC
    ? new Date(Date.UTC(today.getFullYear(), 0, 1))
    : september15;

  startInput.value = formatDate(start);
  endInput.value = formatDate(todayUTC);

  inclusiveInput.checked = false;
}

function calculate() {
  if (!startInput.value || !endInput.value) {
    totalDaysEl.textContent = "—";
    businessDaysEl.textContent = "—";

    if (holidayDaysEl) holidayDaysEl.textContent = "—";

    dateNotice.textContent =
      "Choose both dates to calculate.";

    return;
  }

  let start = parseDate(startInput.value);
  let end = parseDate(endInput.value);

  if (!start || !end) {
    totalDaysEl.textContent = "—";
    businessDaysEl.textContent = "—";

    if (holidayDaysEl) holidayDaysEl.textContent = "—";

    dateNotice.textContent =
      "Please enter valid dates.";

    return;
  }

  let notice = "";

  if (start > end) {
    [start, end] = [end, start];

    notice = "Dates reversed. Earlier date counted first.";
  }

  const inclusive = inclusiveInput.checked;

  const difference = Math.round((end - start) / DAY);

  const totalDays = difference + (inclusive ? 1 : 0);

  let businessDays = 0;
  let holidayDays = 0;

  const current = new Date(start);

  const limit = new Date(
    end.getTime() + (inclusive ? DAY : 0)
  );

  while (current < limit) {
    const weekday = current.getUTCDay();

    // Sunday = 0, Saturday = 6.
    if (weekday !== 0 && weekday !== 6) {

      const holiday = getHoliday(current);

      if (holiday) {
        holidayDays++;
      } else {
        businessDays++;
      }
    }

    current.setUTCDate(
      current.getUTCDate() + 1
    );
  }

  totalDaysEl.textContent =
    totalDays.toLocaleString("en-IN");

  businessDaysEl.textContent =
    businessDays.toLocaleString("en-IN");

  if (holidayDaysEl) {
    holidayDaysEl.textContent =
      holidayDays.toLocaleString("en-IN");
  }

  // Warn when a year is outside the database.
  const startYear = start.getUTCFullYear();
  const endYear = end.getUTCFullYear();

  if (startYear < 2026 || endYear > 2027) {
    notice += (notice ? " " : "") +
      "Holiday database currently covers 2026–2027. " +
      "Other years use weekday-only calculations.";
  }

  dateNotice.textContent = notice;
}

function resetCalculator() {
  setDefaultDates();
  calculate();
}

// Input listeners.
[startInput, endInput, inclusiveInput].forEach(input => {
  input.addEventListener("input", calculate);
  input.addEventListener("change", calculate);
});

// Reset button.
resetButton.addEventListener("click", resetCalculator);

// Initial calculation.
setDefaultDates();
calculate();

// Offline service worker.
if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => {
        console.error(
          "Service worker registration failed:",
          error
        );
      });
  });
}

// PWA installation.
let installPrompt = null;

const installButton =
  document.getElementById("installButton");

if (installButton) {
  installButton.hidden = true;

  window.addEventListener(
    "beforeinstallprompt",
    event => {
      event.preventDefault();

      installPrompt = event;
      installButton.hidden = false;
    }
  );

  installButton.addEventListener("click", async () => {
    if (!installPrompt) return;

    installPrompt.prompt();

    await installPrompt.userChoice;

    installPrompt = null;
    installButton.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installButton.hidden = true;
  });
}
