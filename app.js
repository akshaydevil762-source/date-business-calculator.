
"use strict";

// ============================================
// CFX CALENDAR CALCULATION
// CINEFLASH_X INTERFACE
// CALCULATION ENGINE v5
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

// NEW: HOLIDAY DETAILS LIST
const holidayDetailsList =
  document.getElementById("holidayDetailsList");

// ============================================
// KARNATAKA GENERAL HOLIDAYS
// ============================================

const HOLIDAYS = {
  // 2026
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
  "2026-12-25": "Christmas",

  // 2027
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
  "2027-09-04": "Vinayaka Vrata",
  "2027-09-29": "Mahalaya Amavasye",
  "2027-10-02": "Gandhi Jayanthi",
  "2027-10-15": "Valmiki Jayanthi",
  "2027-10-28": "Naraka Chaturdashi",
  "2027-10-30": "Deepavali",
  "2027-11-01": "Kannada Rajyotsava",
  "2027-11-16": "Kanakadasa Jayanthi"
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

  const date = new Date(Date.UTC(year, month - 1, day));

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
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + amount);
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
// DISPLAY HELPERS
// ============================================

function setText(element, text) {
  if (element) {
    element.textContent = text;
  }
}

function showResults(total, business, holidays) {
  setText(totalDaysEl, total.toLocaleString("en-IN"));
  setText(businessDaysEl, business.toLocaleString("en-IN"));
  setText(holidayDaysEl, holidays.toLocaleString("en-IN"));
}

// ============================================
// HOLIDAY DETAILS
// ============================================

function updateHolidayDetails(holidays) {
  if (!holidayDetailsList) return;

  holidayDetailsList.replaceChildren();

  if (holidays.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No holidays in selected date range.";
    holidayDetailsList.appendChild(item);
    return;
  }

  holidays.forEach(holiday => {
    const item = document.createElement("li");

    item.textContent =
      `${formatDisplayDate(holiday.date)} — ${holiday.name}`;

    holidayDetailsList.appendChild(item);
  });
}

// ============================================
// MAIN CALCULATION ENGINE
// ============================================

function calculateDates() {
  const start = parseDate(startInput.value);
  const end = parseDate(endInput.value);
  const inclusive = inclusiveInput.checked;

  // Require both dates.
  if (!start || !end) {
    showResults(0, 0, 0);
    updateHolidayDetails([]);
    setText(dateNotice, "Select both start and end dates.");
    return;
  }

  // Normalize reversed ranges.
  const reversed = start > end;
  const firstDate = reversed ? end : start;
  const lastDate = reversed ? start : end;

  // Calendar-day difference.
  const difference = Math.round(
    (lastDate.getTime() - firstDate.getTime()) / 86400000
  );

  // OFF: include start, exclude end.
  // ON: include start and end.
  const totalDays = difference + (inclusive ? 1 : 0);
  const stopDate = inclusive ? addDays(lastDate, 1) : lastDate;

  let businessDays = 0;
  let holidayDays = 0;

  const holidaysInRange = [];

  let current = new Date(firstDate);

  // Count included dates.
  while (current < stopDate) {
    if (!isWeekend(current)) {
      const holiday = getHoliday(current);

      if (holiday) {
        holidayDays++;

        holidaysInRange.push({
          date: new Date(current),
          name: holiday
        });
      } else {
        businessDays++;
      }
    }

    current = addDays(current, 1);
  }

  // Update result cards.
  showResults(totalDays, businessDays, holidayDays);

  // Update holiday details.
  updateHolidayDetails(holidaysInRange);

  // Notices.
  const messages = [];

  if (reversed) {
    messages.push(
      "Dates were entered in reverse order. The range was normalized."
    );
  }

  if (
    firstDate.getUTCFullYear() < 2026 ||
    lastDate.getUTCFullYear() > 2027
  ) {
    messages.push(
      "Holiday database currently covers configured dates in 2026–2027. Other dates use weekday-only calculations."
    );
  }

  setText(
    dateNotice,
    messages.join(" ") || "Calculation completed."
  );
}

// ============================================
// RESET
// ============================================

function resetDates() {
  startInput.value = "";
  endInput.value = "";
  inclusiveInput.checked = false;

  showResults(0, 0, 0);

  updateHolidayDetails([]);

  setText(
    dateNotice,
    "Choose dates to begin a new calculation."
  );
}

// ============================================
// LIVE CALCULATION
// ============================================

[startInput, endInput, inclusiveInput].forEach(element => {
  element.addEventListener("input", calculateDates);
  element.addEventListener("change", calculateDates);
});

window.addEventListener("pageshow", () => {
  setTimeout(calculateDates, 0);
});

if (resetButton) {
  resetButton.addEventListener("click", resetDates);
}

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

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;

  if (installButton) {
    installButton.hidden = false;
  }
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;

    deferredInstallPrompt = null;
    installButton.hidden = true;
  });
}

window.addEventListener("appinstalled", () => {
  if (installButton) {
    installButton.hidden = true;
  }

  deferredInstallPrompt = null;
});
// =========================================
// CINEFLASH_X SHARE RESULTS
// =========================================

const copyResultsButton =
  document.getElementById("copyResultsButton");

const shareResultsButton =
  document.getElementById("shareResultsButton");

function getShareResultsText() {
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;

  const totalDays = document.getElementById("totalDays").textContent;
  const businessDays = document.getElementById("businessDays").textContent;
  const holidayDays = document.getElementById("holidayDays").textContent;

  const inclusive =
    document.getElementById("inclusive").checked;

  const holidayList =
    document.getElementById("holidayDetailsList");

  const holidayDetails = holidayList
    ? Array.from(holidayList.querySelectorAll("li"))
        .map(item => item.textContent.trim())
        .join("\n")
    : "No holiday details available.";

  function formatDate(value) {
    if (!value) return "Not selected";

    const date = new Date(value + "T00:00:00");

    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  return `
CINEFLASH_X — DATE INTELLIGENCE

START DATE: ${formatDate(startDate)}
END DATE: ${formatDate(endDate)}

INCLUDE END DATE: ${inclusive ? "YES" : "NO"}

TOTAL DAYS: ${totalDays}
BUSINESS DAYS: ${businessDays}
KARNATAKA HOLIDAYS: ${holidayDays}

HOLIDAY DETAILS:
${holidayDetails}

Calculated using CFX Calendar Calculation.
`.trim();
}

// COPY RESULTS
if (copyResultsButton) {
  copyResultsButton.addEventListener("click", async () => {
    const text = getShareResultsText();

    try {
      await navigator.clipboard.writeText(text);
      alert("Results copied successfully!");
    } catch (error) {
      alert("Unable to copy results. Please try again.");
    }
  });
}

// SHARE RESULTS
if (shareResultsButton) {
  shareResultsButton.addEventListener("click", async () => {
    const text = getShareResultsText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "CINEFLASH_X Date Calculation",
          text: text
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          alert("Unable to share results.");
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert("Sharing unavailable. Results copied instead.");
      } catch (error) {
        alert("Unable to share or copy results.");
      }
    }
  });
}

/* ==========================================
   CINEFLASH_X PDF EXPORT
========================================== */

const downloadPdfButton =
  document.getElementById("downloadPdfButton");

if (downloadPdfButton) {
  downloadPdfButton.addEventListener("click", () => {
    window.print();
  });
}

// ============================================
// INITIAL STATE
// ============================================

calculateDates();

