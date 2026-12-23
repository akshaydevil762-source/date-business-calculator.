
 
  
const startInput = document.getElementById("startDate");
const endInput = document.getElementById("endDate");
const inclusiveInput = document.getElementById("inclusive");

const totalDaysEl = document.getElementById("totalDays");
const businessDaysEl = document.getElementById("businessDays");
const dateNotice = document.getElementById("dateNotice");
const resetButton = document.getElementById("resetButton");
const holidayDaysEl = document.getElementById("holidayDays");

const installButton = document.getElementById("installButton");

const DAY = 86400000;

// Karnataka statewide general holidays + national holidays.
// Existing dates retained; verify against official notifications
// before treating this database as a complete official calendar.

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

// Validate and parse YYYY-MM-DD dates using UTC.
function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

// Format date as YYYY-MM-DD.
function formatDate(date) {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0")
  ].join("-");
}

// Get holiday name.
function getHoliday(date) {
  const year = date.getUTCFullYear();
  const key = formatDate(date);

  return HOLIDAYS[year]?.[key] || null;
}

// Set default dates.
function setDefaultDates() {
  const today = new Date();

  const todayUTC = new Date(Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ));

  const september15 = new Date(Date.UTC(
    today.getFullYear(),
    8,
    15
  ));

  const start = september15 > todayUTC
    ? new Date(Date.UTC(today.getFullYear(), 0, 1))
    : september15;

  startInput.value = formatDate(start);
  endInput.value = formatDate(todayUTC);

  inclusiveInput.checked = false;
}

// Clear result fields.
function clearResults(message) {
  totalDaysEl.textContent = "—";
  businessDaysEl.textContent = "—";

  if (holidayDaysEl) {
    holidayDaysEl.textContent = "—";
  }

  dateNotice.textContent = message;
}

// Main calculation engine.
function calculate() {
  if (!startInput.value || !endInput.value) {
    clearResults("Choose both dates to calculate.");
    return;
  }

  let start = parseDate(startInput.value);
  let end = parseDate(endInput.value);

  if (!start || !end) {
    clearResults("Please enter valid dates.");
    return;
  }

  let notice = "";

  // Support reverse date ranges.
  if (start > end) {
    [start, end] = [end, start];

    notice =
      "Dates reversed. Earlier date counted first.";
  }

  const inclusive = inclusiveInput.checked;

  const difference = Math.round(
    (end.getTime() - start.getTime()) / DAY
  );

  // OFF: start included, end excluded.
  // ON: start and end both included.
  const totalDays = difference + (inclusive ? 1 : 0);

  let businessDays = 0;
  let holidayDays = 0;

  // Set the first date to count.
  const current = new Date(start);

  // Exclusive end boundary when OFF.
  // Inclusive end boundary when ON.
  const limit = new Date(
    end.getTime() + (inclusive ? DAY : 0)
  );

  // Count calendar dates.
  while (current < limit) {
    const weekday = current.getUTCDay();

    // Sunday = 0, Saturday = 6.
    const isWeekend =
      weekday === 0 || weekday === 6;

    if (!isWeekend) {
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

  // Display calculated results.
  totalDaysEl.textContent =
    totalDays.toLocaleString("en-IN");

  businessDaysEl.textContent =
    businessDays.toLocaleString("en-IN");

  if (holidayDaysEl) {
    holidayDaysEl.textContent =
      holidayDays.toLocaleString("en-IN");
  }

  // Warn when the selected range extends
  // outside the holiday database coverage.
  const startYear = start.getUTCFullYear();
  const endYear = end.getUTCFullYear();

  if (startYear < 2026 || endYear > 2027) {
    notice += (notice ? " " : "") +
      "Holiday database covers 2026–2027 only. " +
      "Other years use weekday-only calculations.";
  }

  dateNotice.textContent = notice;
}

// Reset calculator.
function resetCalculator() {
  setDefaultDates();
  calculate();
}

// Live calculation listeners.
[startInput, endInput, inclusiveInput].forEach(input => {
  input.addEventListener("input", calculate);
  input.addEventListener("change", calculate);
});

// Reset button.
if (resetButton) {
  resetButton.addEventListener(
    "click",
    resetCalculator
  );
}

// Initial calculation.
setDefaultDates();
calculate();

// Offline service worker registration.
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

  installButton.addEventListener(
    "click",
    async () => {
      if (!installPrompt) return;

      installPrompt.prompt();

      await installPrompt.userChoice;

      installPrompt = null;
      installButton.hidden = true;
    }
  );

  window.addEventListener("appinstalled", () => {
    installButton.hidden = true;
  });
}
