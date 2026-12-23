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

       

