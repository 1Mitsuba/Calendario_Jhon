const grid = document.querySelector("#dayGrid");
const dialog = document.querySelector("#giftDialog");
const previewMode = false;
const today = new Date();
const todayMonth = today.getMonth();
const todayDate = today.getDate();

const loginForm = document.querySelector("#loginForm");
const loginGate = document.querySelector("#loginGate");
const giftIntro = document.querySelector("#giftIntro");
const calendarApp = document.querySelector("#calendarApp");
const loginError = document.querySelector("#loginError");
const loginSessionKey = "calendarioJhonAutorizado";
let wendyReviewMode = false;

function showCalendar(isWendyReview = false) {
  wendyReviewMode = isWendyReview;
  loginGate.hidden = true;
  giftIntro.hidden = true;
  calendarApp.hidden = false;
  const reviewPanel = document.querySelector("#wendyReviewPanel");
  reviewPanel.hidden = !wendyReviewMode;
  dateCopy();
  buildCalendar();
  if (wendyReviewMode) fillReviewPanel();
}

function showGiftIntro(isWendyReview = false) {
  wendyReviewMode = isWendyReview;
  loginGate.hidden = true;
  giftIntro.hidden = false;
  calendarApp.hidden = true;
}

const savedLogin = sessionStorage.getItem(loginSessionKey);
if (savedLogin === "wendy") showGiftIntro(true);
else if (savedLogin === "yes" || savedLogin === "jhon") showGiftIntro();

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#loginName").value.trim().toLocaleLowerCase("es");
  const password = document.querySelector("#loginPassword").value.trim();
  const isJhon = name === "jhon";
  const isWendy = name === "wendy";
  if ((isJhon || isWendy) && password === "05/11/2026") {
    sessionStorage.setItem(loginSessionKey, isWendy ? "wendy" : "jhon");
    loginError.textContent = "";
    showGiftIntro(isWendy);
    return;
  }
  loginError.textContent = "El nombre o la fecha no coinciden. Inténtalo otra vez.";
});

document.querySelector("#openGiftButton").addEventListener("click", event => {
  const button = event.currentTarget;
  if (button.classList.contains("opening")) return;
  button.classList.add("opening");
  button.disabled = true;
  button.setAttribute("aria-label", "El regalo se está abriendo");
  document.querySelector("#introHint").textContent = "¡Una sorpresa navideña para ti!";
  document.querySelector("#introLive").textContent = "El sobre se está abriendo. Después se abrirán las cortinas para mostrar tu calendario.";
  giftIntro.classList.add("celebrating");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reviewMode = wendyReviewMode;
  window.setTimeout(() => {
    showCalendar(reviewMode);
    const reveal = document.querySelector("#calendarReveal");
    reveal.hidden = false;
    window.setTimeout(() => reveal.classList.add("opening"), reducedMotion ? 20 : 450);
    window.setTimeout(() => {
      reveal.hidden = true;
      reveal.classList.remove("opening");
    }, reducedMotion ? 250 : 2050);
  }, reducedMotion ? 100 : 700);
});

function canOpenForJhon(day) {
  if (previewMode) return true;
  if (todayMonth < 11) return false;
  if (todayMonth > 11) return true;
  return day <= todayDate;
}

function canOpen(day) {
  return wendyReviewMode || canOpenForJhon(day);
}

function dateCopy() {
  const label = document.querySelector("#countdownText");
  if (wendyReviewMode) {
    label.textContent = "Vista de Wendy: todos los regalos están abiertos para revisar";
    return;
  }
  if (todayMonth === 11 && todayDate <= 25) {
    const remaining = 25 - todayDate;
    label.textContent = remaining === 0 ? "Hoy es el día de la sorpresa grande 🎄" : `Faltan ${remaining} día${remaining === 1 ? "" : "s"} para Navidad`;
  } else if (todayMonth === 11 && todayDate > 25) {
    label.textContent = "¡Feliz Navidad! Todas las ventanitas están listas para ti";
  }
  if (previewMode) label.textContent = "Vista previa: todas las sorpresas están abiertas";
}

function imageLoads(source) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = source;
  });
}

async function fillReviewPanel() {
  const count = document.querySelector("#reviewPendingCount");
  const list = document.querySelector("#reviewPendingList");
  const pending = [];

  for (const [index, gift] of window.regalos.entries()) {
    const day = index + 1;
    if (gift.image && !(await imageLoads(gift.image))) {
      pending.push(`Día ${day}: falta agregar la foto (${gift.image}).`);
    }
    if (Object.prototype.hasOwnProperty.call(gift, "link") && !gift.link) {
      pending.push(`Día ${day}: falta agregar el enlace.`);
    }
  }

  count.textContent = pending.length
    ? `Hay ${pending.length} elementos por completar.`
    : "No encontré fotos o enlaces marcados como pendientes.";
  list.replaceChildren();
  pending.forEach(item => {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  });
}

function openGift(day) {
  const gift = window.regalos[day - 1];
  if (!canOpen(day)) return;
  document.querySelector("#giftDay").textContent = day === 25 ? "25 DE DICIEMBRE · LA SORPRESA GRANDE" : `DÍA ${day} · DICIEMBRE`;
  document.querySelector("#giftTitle").textContent = gift.title;
  document.querySelector("#giftMessage").textContent = gift.message;
  document.querySelector("#giftIcon").textContent = gift.icon || "✦";
  const photo = document.querySelector("#giftPhoto");
  const image = photo.querySelector("img");
  photo.hidden = !gift.image;
  photo.querySelector(".photo-caption").textContent = gift.photoCaption || "";
  image.onerror = () => { photo.classList.add("empty-photo"); image.hidden = true; };
  image.onload = () => { photo.classList.remove("empty-photo"); image.hidden = false; };
  image.src = gift.image || "";
  const link = document.querySelector("#giftLink");
  link.hidden = !gift.link;
  link.href = gift.link || "#";
  link.textContent = gift.linkText || "Abrir enlace";
  dialog.classList.toggle("featured", Boolean(gift.featured));
  dialog.showModal();
}

function buildCalendar() {
  const tileLayouts = {
    1: "wide", 5: "tall", 7: "wide", 10: "featured", 12: "tall",
    14: "wide", 16: "wide", 18: "tall", 20: "wide", 23: "wide", 25: "featured"
  };
  const decorations = [
    "🎁", "⚽", "🌧️", "🎵", "✉", "⚽", "♫", "🎮", "❄️", "⚽",
    "🎀", "☕", "✧", "🎬", "⭐", "♥", "⚽", "⚽", "♡", "❄️",
    "🎁", "💛", "✦", "🎄", "🎁"
  ];
  const soccerDays = new Set([2, 6, 10, 17, 18]);

  window.regalos.forEach((gift, index) => {
    const day = index + 1;
    const locked = !canOpen(day);
    const pendingForJhon = !canOpenForJhon(day);
    const button = document.createElement("button");
    button.className = `day-card tile-${tileLayouts[day] || "square"}${soccerDays.has(day) ? " soccer-tile" : ""}${locked ? " locked" : " available"}${wendyReviewMode && pendingForJhon ? " review-pending" : ""}${gift.featured ? " final-day" : ""}`;
    button.dataset.decor = decorations[day - 1];
    if (wendyReviewMode) button.title = pendingForJhon ? "Abierto para revisar; todavía pendiente para Jhon" : "Abierto para revisar";
    button.type = "button";
    button.disabled = locked;
    button.setAttribute("aria-label", locked ? `Día ${day}, todavía cerrado` : `Abrir sorpresa del día ${day}: ${gift.title}`);
    button.innerHTML = `<span class="day-number">${String(day).padStart(2, "0")}</span><span class="day-symbol" aria-hidden="true">${locked ? "✦" : gift.icon || "✧"}</span><span class="day-label">${gift.featured ? "Navidad" : locked ? "Misterio" : "Abrir"}</span>`;
    if (wendyReviewMode) button.querySelector(".day-label").textContent = pendingForJhon ? "Pendiente" : "Ya abierto";
    button.addEventListener("click", () => openGift(day));
    grid.append(button);
  });
}

document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
document.querySelector("#doneDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dateCopy();
