
"use strict";

// ============================================
// CFX CALENDAR CALCULATION
// CINEFLASH_X interface
// Calculation Engine v3.1
// ============================================

// DOM ELEMENTS
const startInput = document.getElementById("startDate");
const endInput = document.getElementById("endDate");
const inclusiveInput = document.getElementById("inclusive");

const totalDaysEl = document.getElementById("totalDays");
const businessDaysEl = document.getElementById("businessDays");
const holidayDaysEl = document.getElementById("holidayDays");

const dateNotice = document.getElementById("dateNotice");
const resetButton = document.getElementById("resetButton");
const installButton = document.getElementById("installButton");

// ============================================
// HOLIDAY DATABASE
// Format: YYYY-MM-DD
//
// Add only verified Karnataka general holidays.
// The May 18 entry reflects your current app's
// displayed result and is NOT independently verified.
// ============================================

const HOLIDAYS = {
  "2027-05-18": "Holiday date currently in app"
};

// ============================================
// DATE HELPERS
// ============================================

function parseDate(value) {
  if (!value) return null;

  const parts = value.split("-").map(Number);

  if (parts.length !== 3) return null;

  const [year, month, day] = parts;

  if (!year || !month || !day) return null;

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  // Reject invalid dates such as 31 February.
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatDateKey(date) {
  const year = date.getUTCFullYear();
  const month = String(
    date.getUTCMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getUTCDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function addDays(date, amount) {
  const result = new Date(date);

  result.setUTCDate(
    result.getUTCDate() + amount
  );

  return result;
}

function getHoliday(date) {
  return HOLIDAYS[formatDateKey(date)] || null;
}

function isWeekend(date) {
  const weekday = date.getUTCDay();

  return weekday === 0 || weekday === 6;
}

// ============================================
// MAIN CALCULATION ENGINE
// ============================================

function calculateDates() {
  const start = parseDate(startInput.value);
  const end = parseDate(endInput.value);

  const inclusive = inclusiveInput.checked;

  // Reset results before calculation.
  totalDaysEl.textContent = "0";
  businessDaysEl.textContent = "0";

  if (holidayDaysEl) {
    holidayDaysEl.textContent = "0";
  }

  dateNotice.textContent = "";

  // Require both dates.
  if (!start || !end) {
    dateNotice.textContent =
      "Select both start and end dates.";

    return;
  }

  // Normalize reversed date ranges.
  let firstDate = start;
  let lastDate = end;
  let reversed = false;

  if (start > end) {
    firstDate = end;
    lastDate = start;
    reversed = true;
  }

  // Difference in calendar days.
  const difference = Math.round(
    (lastDate.getTime() - firstDate.getTime()) /
    86400000
  );

  // OFF = exclude first date, include last date.
  // ON = include both dates.
  const totalDays = difference + (
    inclusive ? 1 : 0
  );

  let businessDays = 0;
  let holidayDays = 0;

  // OFF: start counting the day after firstDate.
  // ON: start counting from firstDate.
  let current = new Date(firstDate);

  if (!inclusive) {
    current = addDays(current, 1);
  }

  // Count each date in the selected interval.
  while (current <= lastDate) {
    const holiday = getHoliday(current);

    if (!isWeekend(current)) {
      if (holiday) {
        holidayDays++;
      } else {
        businessDays++;
      }
    }

    current = addDays(current, 1);
  }

  // DISPLAY RESULTS
  totalDaysEl.textContent =
    totalDays.toLocaleString("en-IN");

  businessDaysEl.textContent =
    businessDays.toLocaleString("en-IN");

  if (holidayDaysEl) {
    holidayDaysEl.textContent =
      holidayDays.toLocaleString("en-IN");
  }

  // ==========================================
  // NOTICES
  // ==========================================

  const messages = [];

  if (reversed) {
    messages.push(
      "Dates were entered in reverse order. The range was normalized."
    );
  }

  const startYear = firstDate.getUTCFullYear();
  const endYear = lastDate.getUTCFullYear();

  if (startYear < 2026 || endYear > 2027) {
    messages.push(
      "Holiday database currently covers only configured dates in 2026–2027. Other dates use weekday-only calculations."
    );
  }

  if (messages.length === 0) {
    dateNotice.textContent =
      "Calculation completed.";
  } else {
    dateNotice.textContent = messages.join(" ");
  }
}

// ============================================
// RESET
// ============================================

function resetDates() {
  startInput.value = "";
  endInput.value = "";
  inclusiveInput.checked = false;

  totalDaysEl.textContent = "0";
  businessDaysEl.textContent = "0";

  if (holidayDaysEl) {
    holidayDaysEl.textContent = "0";
  }

  dateNotice.textContent =
    "Choose dates to begin a new calculation.";
}

// ============================================
// LIVE CALCULATION
// ============================================

startInput.addEventListener(
  "input",
  calculateDates
);

endInput.addEventListener(
  "input",
  calculateDates
);

inclusiveInput.addEventListener(
  "change",
  calculateDates
);

resetButton.addEventListener(
  "click",
  resetDates
);

// ============================================
// PWA SERVICE WORKER
// ============================================

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => {
        console.error(
          "Service worker registration failed:",
          error
        );
      });
  });
}

// ============================================
// INSTALL APP
// ============================================

let deferredInstallPrompt = null;

window.addEventListener(
  "beforeinstallprompt",
  event => {
    event.preventDefault();

    deferredInstallPrompt = event;

    if (installButton) {
      installButton.hidden = false;
    }
  }
);

if (installButton) {
  installButton.addEventListener(
    "click",
    async () => {
      if (!deferredInstallPrompt) {
        return;
      }

      deferredInstallPrompt.prompt();

      await deferredInstallPrompt.userChoice;

      deferredInstallPrompt = null;
      installButton.hidden = true;
    }
  );
}

window.addEventListener(
  "appinstalled",
  () => {
    if (installButton) {
      installButton.hidden = true;
    }

    deferredInstallPrompt = null;
  }
);

// ============================================
// INITIAL STATE
// ============================================

calculateDates();

       
