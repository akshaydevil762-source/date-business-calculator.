

"use strict";

// ============================================
// CINEFLASH_X CALENDAR INTELLIGENCE
// COMPLETE CALCULATION ENGINE v6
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

const holidayDetailsList =
  document.getElementById("holidayDetailsList");

// CUSTOM HOLIDAY ELEMENTS
const customHolidayNameInput =
  document.getElementById("customHolidayName");

const customHolidayDateInput =
  document.getElementById("customHolidayDate");

const addCustomHolidayButton =
  document.getElementById("addCustomHolidayButton");

const customHolidayNotice =
  document.getElementById("customHolidayNotice");

const customHolidayList =
  document.getElementById("customHolidayList");
// BACKUP BUTTON ELEMENTS
const exportCustomHolidaysButton =
  document.getElementById("exportCustomHolidaysButton");

const importCustomHolidaysButton =
  document.getElementById("importCustomHolidaysButton");

const importCustomHolidaysInput =
  document.getElementById("importCustomHolidaysInput");
// ============================================
// KARNATAKA GENERAL HOLIDAYS
// ============================================

const HOLIDAYS = {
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

function isWeekend(date) {
  const weekday = date.getUTCDay();
  return weekday === 0 || weekday === 6;
}

// ============================================
// CUSTOM HOLIDAY STORAGE
// ============================================

const CUSTOM_HOLIDAYS_KEY = "cfx_custom_holidays_v1";
function loadCustomHolidays() {
  try {
    const saved = localStorage.getItem(CUSTOM_HOLIDAYS_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return {};
    }

    const validHolidays = {};

    for (const [date, name] of Object.entries(parsed)) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 60
      ) {
        continue;
      }

      const validDate = parseDate(date);

      if (!validDate) continue;

      validHolidays[date] = name.trim();
    }

    return validHolidays;

  } catch (error) {
    console.error("Holiday loading failed:", error);
    return {};
  }
}


let CUSTOM_HOLIDAYS = loadCustomHolidays();

function saveCustomHolidays() {
  try {
    localStorage.setItem(
      CUSTOM_HOLIDAYS_KEY,
      JSON.stringify(CUSTOM_HOLIDAYS)
    );
    return true;
  } catch (error) {
    console.error("Holiday saving failed:", error);
    setText(
      customHolidayNotice,
      "Storage error: " + error.name + " — " + error.message
    );
    return false;
  }
}

// =====================================
// CUSTOM HOLIDAY BACKUP
// =====================================

function exportCustomHolidays() {
  const backup = {
    app: "CINEFLASH_X Date Intelligence",
    version: 1,
    exportedAt: new Date().toISOString(),
    holidays: CUSTOM_HOLIDAYS
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "cineflash_custom_holidays_backup.json";
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

async function importCustomHolidays(file) {
  try {
    const text = await file.text();
    const backup = JSON.parse(text);

    if (
      !backup ||
      !backup.holidays ||
      typeof backup.holidays !== "object" ||
      Array.isArray(backup.holidays)
    ) {
      throw new Error("Invalid backup file.");
    }

    const imported = {};

    for (const [date, name] of Object.entries(backup.holidays)) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        typeof name !== "string" ||
        !name.trim()
      ) {
        continue;
      }

      const parsedDate = new Date(date + "T00:00:00.000Z");

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
      ) {
        continue;
      }

      imported[date] = name.trim().slice(0, 60);
    }

    const previous = { ...CUSTOM_HOLIDAYS };

    CUSTOM_HOLIDAYS = {
      ...CUSTOM_HOLIDAYS,
      ...imported
    };

    if (!saveCustomHolidays()) {
      CUSTOM_HOLIDAYS = previous;
      return;
    }

    renderCustomHolidays();
    calculateDates();

    alert("Custom holidays imported successfully!");

  } catch (error) {
    console.error("Import failed:", error);
    alert("Invalid backup file. Please select a valid JSON backup.");
  }
}
// ============================================
// BACKUP BUTTON EVENT LISTENERS
// ============================================

// EXPORT BACKUP
if (exportCustomHolidaysButton) {
  exportCustomHolidaysButton.addEventListener("click", () => {
    exportCustomHolidays();
  });
}

// OPEN FILE PICKER
if (importCustomHolidaysButton && importCustomHolidaysInput) {
  importCustomHolidaysButton.addEventListener("click", () => {
    importCustomHolidaysInput.click();
  });

  // IMPORT SELECTED FILE
  importCustomHolidaysInput.addEventListener("change", async () => {
    const file = importCustomHolidaysInput.files[0];

    if (file) {
      await importCustomHolidays(file);
      importCustomHolidaysInput.value = "";
    }
  });
}
// ============================================
// GET HOLIDAY
// CUSTOM HOLIDAYS + GENERAL HOLIDAYS
// ============================================

function getHoliday(date) {
  const dateKey = formatDateKey(date);

  if (CUSTOM_HOLIDAYS[dateKey]) {
    return CUSTOM_HOLIDAYS[dateKey];
  }

  return HOLIDAYS[dateKey] || null;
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
// CUSTOM HOLIDAY MANAGER
// ============================================

function renderCustomHolidays() {
  if (!customHolidayList) return;

  customHolidayList.replaceChildren();

  const dates = Object.keys(CUSTOM_HOLIDAYS).sort();

  if (dates.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No custom holidays added yet.";
    customHolidayList.appendChild(item);
    return;
  }

  dates.forEach(dateKey => {
    const item = document.createElement("li");

    const label = document.createElement("span");

    label.textContent =
      `${formatDisplayDate(parseDate(dateKey))} — ${CUSTOM_HOLIDAYS[dateKey]}`;

    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.dataset.date = dateKey;

    item.append(label, removeButton);
    customHolidayList.appendChild(item);
  });
}

function addCustomHoliday() {
  if (!customHolidayNameInput || !customHolidayDateInput) return;

  const name = customHolidayNameInput.value.trim();
  const dateValue = customHolidayDateInput.value;

  if (!name || !dateValue) {
    setText(customHolidayNotice, "Enter holiday name and date.");
    return;
  }

  if (name.length > 60) {
    setText(customHolidayNotice, "Maximum 60 characters allowed.");
    return;
  }

  if (!parseDate(dateValue)) {
    setText(customHolidayNotice, "Enter a valid date.");
    return;
  }

  if (CUSTOM_HOLIDAYS[dateValue] || HOLIDAYS[dateValue]) {
    setText(customHolidayNotice, "A holiday already exists on this date.");
    return;
  }

  CUSTOM_HOLIDAYS[dateValue] = name;

  if (!saveCustomHolidays()) {
    delete CUSTOM_HOLIDAYS[dateValue];
    return;
  }

  renderCustomHolidays();
  calculateDates();

  customHolidayNameInput.value = "";
  customHolidayDateInput.value = "";

  setText(customHolidayNotice, "Custom holiday added successfully.");
}

function removeCustomHoliday(dateValue) {
  if (!CUSTOM_HOLIDAYS[dateValue]) return;

  const previousName = CUSTOM_HOLIDAYS[dateValue];

  delete CUSTOM_HOLIDAYS[dateValue];

  if (!saveCustomHolidays()) {
    CUSTOM_HOLIDAYS[dateValue] = previousName;
    return;
  }

  renderCustomHolidays();
  calculateDates();

  setText(customHolidayNotice, "Custom holiday removed.");
}

// CUSTOM HOLIDAY BUTTON
if (addCustomHolidayButton) {
  addCustomHolidayButton.addEventListener(
    "click",
    addCustomHoliday
  );
}

// REMOVE HOLIDAY BUTTON
if (customHolidayList) {
  customHolidayList.addEventListener("click", event => {
    const button = event.target.closest("button[data-date]");

    if (button) {
      removeCustomHoliday(button.dataset.date);
    }
  });
}

// ============================================
// MAIN CALCULATION ENGINE
// ============================================

function calculateDates() {
  const start = parseDate(startInput?.value);
  const end = parseDate(endInput?.value);
  const inclusive = Boolean(inclusiveInput?.checked);

  if (!start || !end) {
    showResults(0, 0, 0);
    updateHolidayDetails([]);
    setText(dateNotice, "Select both start and end dates.");
    return;
  }

  const reversed = start > end;

  const firstDate = reversed ? end : start;
  const lastDate = reversed ? start : end;

  const difference = Math.round(
    (lastDate.getTime() - firstDate.getTime()) / 86400000
  );

  const totalDays = difference + (inclusive ? 1 : 0);

  const stopDate = inclusive
    ? addDays(lastDate, 1)
    : lastDate;

  let businessDays = 0;
  let holidayDays = 0;

  const holidaysInRange = [];

  let current = new Date(firstDate);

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

  showResults(totalDays, businessDays, holidayDays);
  updateHolidayDetails(holidaysInRange);

  const messages = [];

  if (reversed) {
    messages.push(
      "Dates entered in reverse order. Range normalized."
    );
  }

  if (
    firstDate.getUTCFullYear() < 2026 ||
    lastDate.getUTCFullYear() > 2027
  ) {
    messages.push(
      "Official holiday data is configured for 2026–2027 only."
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
  if (startInput) startInput.value = "";
  if (endInput) endInput.value = "";
  if (inclusiveInput) inclusiveInput.checked = false;

  showResults(0, 0, 0);
  updateHolidayDetails([]);

  setText(
    dateNotice,
    "Choose dates to begin a new calculation."
  );
}

if (resetButton) {
  resetButton.addEventListener("click", resetDates);
}

// ============================================
// LIVE CALCULATION
// ============================================

[startInput, endInput, inclusiveInput]
  .filter(Boolean)
  .forEach(element => {
    element.addEventListener("input", calculateDates);
    element.addEventListener("change", calculateDates);
  });

window.addEventListener("pageshow", calculateDates);

// ============================================
// COPY AND SHARE RESULTS
// ============================================

const copyResultsButton =
  document.getElementById("copyResultsButton");

const shareResultsButton =
  document.getElementById("shareResultsButton");

function getShareResultsText() {
  function formatDate(value) {
    if (!value) return "Not selected";

    const date = parseDate(value);

    return date ? formatDisplayDate(date) : "Invalid date";
  }

  const holidayDetails = holidayDetailsList
    ? Array.from(holidayDetailsList.querySelectorAll("li"))
        .map(item => item.textContent.trim())
        .join("\n")
    : "No holiday details available.";

  return `
CINEFLASH_X — DATE INTELLIGENCE

START DATE: ${formatDate(startInput.value)}
END DATE: ${formatDate(endInput.value)}

INCLUDE END DATE: ${inclusiveInput.checked ? "YES" : "NO"}

TOTAL DAYS: ${totalDaysEl.textContent}
BUSINESS DAYS: ${businessDaysEl.textContent}
KARNATAKA HOLIDAYS: ${holidayDaysEl.textContent}

HOLIDAY DETAILS:
${holidayDetails}

Calculated using CFX Calendar Calculation.
`.trim();
}

if (copyResultsButton) {
  copyResultsButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(getShareResultsText());
      alert("Results copied successfully!");
    } catch (error) {
      alert("Unable to copy results.");
    }
  });
}

if (shareResultsButton) {
  shareResultsButton.addEventListener("click", async () => {
    const text = getShareResultsText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "CINEFLASH_X Date Calculation",
          text
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          alert("Unable to share results.");
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert("Results copied instead.");
      } catch (error) {
        alert("Unable to share results.");
      }
    }
  });
}

// ============================================
// PDF EXPORT
// ============================================

const downloadPdfButton =
  document.getElementById("downloadPdfButton");

const pdfGeneratedDate =
  document.getElementById("pdfGeneratedDate");

if (downloadPdfButton) {
  downloadPdfButton.addEventListener("click", () => {
    setText(
      pdfGeneratedDate,
      new Intl.DateTimeFormat("en-IN", {
        dateStyle: "full"
      }).format(new Date())
    );

    window.print();
  });
}

// ============================================
// PWA SERVICE WORKER
// ============================================

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => {
        console.error("Service worker error:", error);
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

// ============================================
// INITIALIZE APPLICATION
// ============================================

renderCustomHolidays();
calculateDates();


  
  



    
    

  
