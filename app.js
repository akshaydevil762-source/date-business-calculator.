const startInput = document.getElementById("startDate");
const endInput = document.getElementById("endDate");
const inclusiveInput = document.getElementById("inclusive");
const totalDaysEl = document.getElementById("totalDays");
const businessDaysEl = document.getElementById("businessDays");
const dateNotice = document.getElementById("dateNotice");
const resetButton = document.getElementById("resetButton");

// Read YYYY-MM-DD as a UTC date so daylight-saving changes cannot affect the count.
function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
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
  const todayUtc = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const september15 = new Date(Date.UTC(today.getFullYear(), 8, 15));
  // If September 15 is still in the future, use January 1 of this year.
  startInput.value = formatDate(september15 > todayUtc
    ? new Date(Date.UTC(today.getFullYear(), 0, 1))
    : september15);
  endInput.value = formatDate(todayUtc);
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
  dateNotice.textContent = "";

  // Count forward even if the user selects the dates in reverse order.
  if (start > end) {
    [start, end] = [end, start];
    dateNotice.textContent = "Dates were reversed, so the earlier date is counted first.";
  }

  const dayMs = 86400000;
  const difference = Math.round((end - start) / dayMs);
  const inclusiveExtra = inclusiveInput.checked ? 1 : 0;
  const totalDays = difference + inclusiveExtra;

  // The default range is start-inclusive and end-exclusive.
  // Enabling the checkbox includes the end date as well.
  let businessDays = 0;
  const current = new Date(start);
  const limit = new Date(end.getTime() + inclusiveExtra * dayMs);
  while (current < limit) {
    const weekday = current.getUTCDay(); // Sunday = 0, Saturday = 6
    if (weekday !== 0 && weekday !== 6) businessDays++;
    current.setUTCDate(current.getUTCDate() + 1);
  }

  totalDaysEl.textContent = totalDays.toLocaleString();
  businessDaysEl.textContent = businessDays.toLocaleString();
}
[startInput, endInput, inclusiveInput].forEach(input => {
  input.addEventListener("input", calculate);
  input.addEventListener("change", calculate);
});
resetButton.addEventListener("click", () => {
  setDefaultDates();
  calculate();
});

setDefaultDates();
calculate();

// Register the service worker to enable offline use after the first successful visit.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.error("Service worker registration failed:", error);
    });
  });
}

// Show the browser's install prompt when Android Chrome makes it available.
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
