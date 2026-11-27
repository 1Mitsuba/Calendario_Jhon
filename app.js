const grid = document.querySelector("#dayGrid");
const dialog = document.querySelector("#giftDialog");
const previewMode = new URLSearchParams(location.search).has("preview");
const today = new Date();
const todayMonth = today.getMonth();
const todayDate = today.getDate();

const loginForm = document.querySelector("#loginForm");
const loginGate = document.querySelector("#loginGate");
const calendarApp = document.querySelector("#calendarApp");
const loginError = document.querySelector("#loginError");
const loginSessionKey = "calendarioJhonAutorizado";

function showCalendar() {
  loginGate.hidden = true;
  calendarApp.hidden = false;
}

if (sessionStorage.getItem(loginSessionKey) === "yes") showCalendar();

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#loginName").value.trim().toLocaleLowerCase("es");
  const password = document.querySelector("#loginPassword").value.trim();
  if (name === "jhon" && password === "05/11/2026") {
    sessionStorage.setItem(loginSessionKey, "yes");
    loginError.textContent = "";
    showCalendar();
    return;
  }
  loginError.textContent = "El nombre o la fecha no coinciden. Inténtalo otra vez.";
});

function canOpen(day) {
  if (previewMode) return true;
  if (todayMonth < 11) return false;
  if (todayMonth > 11) return true;
  return day <= todayDate;
}

function dateCopy() {
  const label = document.querySelector("#countdownText");
  if (todayMonth === 11 && todayDate <= 25) {
    const remaining = 25 - todayDate;
    label.textContent = remaining === 0 ? "Hoy es el día de la sorpresa grande 🎄" : `Faltan ${remaining} día${remaining === 1 ? "" : "s"} para Navidad`;
  } else if (todayMonth === 11 && todayDate > 25) {
    label.textContent = "¡Feliz Navidad! Todas las ventanitas están listas para ti";
  }
  if (previewMode) label.textContent = "Vista previa: todas las sorpresas están abiertas";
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
  window.regalos.forEach((gift, index) => {
    const day = index + 1;
    const locked = !canOpen(day);
    const button = document.createElement("button");
    button.className = `day-card${locked ? " locked" : " available"}${gift.featured ? " final-day" : ""}`;
    button.type = "button";
    button.disabled = locked;
    button.setAttribute("aria-label", locked ? `Día ${day}, todavía cerrado` : `Abrir sorpresa del día ${day}: ${gift.title}`);
    button.innerHTML = `<span class="day-number">${String(day).padStart(2, "0")}</span><span class="day-symbol" aria-hidden="true">${locked ? "✦" : gift.icon || "✧"}</span><span class="day-label">${gift.featured ? "Navidad" : locked ? "Misterio" : "Abrir"}</span>`;
    button.addEventListener("click", () => openGift(day));
    grid.append(button);
  });
}

document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
document.querySelector("#doneDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dateCopy();
buildCalendar();
