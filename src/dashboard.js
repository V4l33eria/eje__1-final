const API_BASE = "https://eje-1-fqcy.onrender.com";
const TOKEN_KEY = "token_real";

const userEmailSpan = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");

const dashboardView = document.getElementById("dashboardView");
const lightView = document.getElementById("lightView");
const links = Array.from(document.querySelectorAll("[data-view]"));

const lightBulb = document.getElementById("lightBulb");
const lightText = document.getElementById("lightStateText");
const lightError = document.getElementById("lightError");
const lightStatusBadge = document.getElementById("lightStatusBadge");
const btnOn = document.getElementById("btnOn");
const btnOff = document.getElementById("btnOff");

const isAuthenticated = () => Boolean(localStorage.getItem(TOKEN_KEY));
const getToken = () => localStorage.getItem(TOKEN_KEY);
const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("last_email");
  window.location.href = "login.html";
};

const authHeaders = () => {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
};

function showView(view) {
  dashboardView.classList.add("d-none");
  lightView.classList.add("d-none");

  if (view === "dashboard") {
    dashboardView.classList.remove("d-none");
    loadLogs(); // ← Carga la tabla
  }
  if (view === "light") {
    lightView.classList.remove("d-none");
    getStatus();
  }
}

function updateNav() {
  userEmailSpan.textContent = localStorage.getItem("last_email") || "Usuario";
}

links.forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const view = a.getAttribute("data-view");
    links.forEach((l) => l.classList.remove("active"));
    a.classList.add("active");
    showView(view);
  });
});

logoutBtn.addEventListener("click", logout);

function renderLight(state) {
  const isOn = state === "on" || state === true;
  if (isOn) {
    lightBulb.classList.add("bulb-on");
    lightBulb.classList.remove("bulb-off");
    lightText.textContent = "Encendido";
    lightStatusBadge.className = "badge text-bg-success";
    lightStatusBadge.textContent = "Encendido";
  } else {
    lightBulb.classList.add("bulb-off");
    lightBulb.classList.remove("bulb-on");
    lightText.textContent = "Apagado";
    lightStatusBadge.className = "badge text-bg-secondary";
    lightStatusBadge.textContent = "Apagado";
  }
}

async function getStatus() {
  try {
    lightError.classList.add("d-none");
    const res = await fetch(`${API_BASE}/status`, {
      headers: authHeaders(),
    });
    const data = await res.json();
    renderLight(data.status.isOn);
  } catch (err) {
    lightError.textContent = "No se pudo obtener el estado del foco";
    lightError.classList.remove("d-none");
  }
}

async function turnOn() {
  try {
    lightError.classList.add("d-none");
    await fetch(`${API_BASE}/turn-on`, {
      method: "POST",
      headers: authHeaders(),
    });
    renderLight("on");
  } catch (err) {
    lightError.textContent = "No se pudo encender el foco";
    lightError.classList.remove("d-none");
  }
}

async function turnOff() {
  try {
    lightError.classList.add("d-none");
    await fetch(`${API_BASE}/turn-off`, {
      method: "POST",
      headers: authHeaders(),
    });
    renderLight("off");
  } catch (err) {
    lightError.textContent = "No se pudo apagar el foco";
    lightError.classList.remove("d-none");
  }
}

btnOn.addEventListener("click", turnOn);
btnOff.addEventListener("click", turnOff);

// 🔍 Cargar logs del usuario
async function loadLogs() {
  const logTableBody = document.querySelector("#logTable tbody");
  const logError = document.getElementById("logError");
  logTableBody.innerHTML = "";

  try {
    const res = await fetch(`${API_BASE}/logs`, {
      headers: authHeaders(),
    });
    const logs = await res.json();

    logs.forEach((log) => {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      const localDate = new Date(log.timestamp).toLocaleString("es-MX", {
        timeZone: "America/Mazatlan",
        hour12: false,
      });
      dateCell.textContent = localDate;

      const actionCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className =
        log.action === "encender"
          ? "badge text-bg-success"
          : "badge text-bg-secondary";
      badge.textContent = log.action === "encender" ? "Encendido" : "Apagado";
      actionCell.appendChild(badge);

      const deviceCell = document.createElement("td");
      deviceCell.textContent = log.enroll_id || "—";

      row.appendChild(dateCell);
      row.appendChild(actionCell);
      row.appendChild(deviceCell);
      logTableBody.appendChild(row);
    });

    logError.classList.add("d-none");
  } catch (err) {
    logError.classList.remove("d-none");
  }
}

// Inicialización
if (!isAuthenticated()) {
  window.location.href = "login.html";
} else {
  updateNav();
  showView("dashboard");
}
