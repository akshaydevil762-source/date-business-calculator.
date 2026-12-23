
const startInput = document.getElementById("startDate");
const endInput = document.getElementById("endDate");
const inclusiveInput = document.getElementById("inclusive");

const totalDaysEl = document.getElementById("totalDays");
const businessDaysEl = document.getElementById("businessDays");
const dateNotice = document.getElementById("dateNotice");
const resetButton = document.getElementById("resetButton");

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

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
    dateNotice.textContent = "Choose both dates to calculate.";
    return;
  }

  let start = parseDate(startInput.value);
  let end = parseDate(endInput.value);

  if (!start || !end) {
    totalDaysEl.textContent = "—";
    businessDaysEl.textContent = "—";
    dateNotice.textContent = "Please enter valid dates.";
    return;
  }

  dateNotice.textContent = "";

  if (start > end) {
    [start, end] = [end, start];
    dateNotice.textContent =
      "Dates reversed. Earlier date counted first.";
  }

  const DAY = 86400000;
  const difference = (end - start) / DAY;
  const inclusive = inclusiveInput.checked;

  const totalDays = difference + (inclusive ? 1 : 0);

  let businessDays = 0;
  const current = new Date(start);

  while (current < end || (inclusive && current <= end)) {
    const weekday = current.getUTCDay();

    if (weekday !== 0 && weekday !== 6) {
      businessDays++;
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  totalDaysEl.textContent = totalDays.toLocaleString();
  businessDaysEl.textContent = businessDays.toLocaleString();
}

function resetCalculator() {
  setDefaultDates();
  calculate();
}

[startInput, endInput, inclusiveInput].forEach(input => {
  input.addEventListener("input", calculate);
  input.addEventListener("change", calculate);
});

resetButton.addEventListener("click", resetCalculator);

setDefaultDates();
calculate();

if ("serviceWorker" in navigator &&
    location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => {
        console.error("Service worker registration failed:", error);
      });
  });
}

let installPrompt = null;
const installButton = document.getElementById("installButton");

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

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
