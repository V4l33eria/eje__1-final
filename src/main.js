const API_BASE = "https://eje-1-fqcy.onrender.com";
const TOKEN_KEY = "token_real";

/* =============================
   DOM ELEMENTS
============================= */
const loginView = document.querySelector("#loginView");
const dashboardView = document.querySelector("#dashboardView");
const lightView = document.querySelector("#lightView");

const loginForm = document.querySelector("#loginForm");
const emailInput = document.querySelector("#email");
const passInput = document.querySelector("#password");
const loginError = document.querySelector("#loginError");

const registerForm = document.querySelector("#registerForm");
const regEmail = document.querySelector("#regEmail");
const regPassword = document.querySelector("#regPassword");
const registerError = document.querySelector("#registerError");
const registerSuccess = document.querySelector("#registerSuccess");

const loginBtn = document.querySelector("#loginBtn");
const logoutBtn = document.querySelector("#logoutBtn");
const userEmailSpan = document.querySelector("#userEmail");

const links = Array.from(document.querySelectorAll("[data-view]"));

const lightBulb = document.querySelector("#lightBulb");
const lightText = document.querySelector("#lightStateText");
const lightError = document.querySelector("#lightError");
const lightStatusBadge = document.querySelector("#lightStatusBadge");
const btnOn = document.querySelector("#btnOn");
const btnOff = document.querySelector("#btnOff");

/* =============================
   AUTH HELPERS
============================= */
const isAuthenticated = () => Boolean(localStorage.getItem(TOKEN_KEY));
const logout = () => localStorage.removeItem(TOKEN_KEY);
const getToken = () => localStorage.getItem(TOKEN_KEY);

/* =============================
   UI STATE
============================= */
function showView(view) {
  loginView.classList.add("d-none");
  dashboardView.classList.add("d-none");
  lightView.classList.add("d-none");

  if (!isAuthenticated() && (view === "dashboard" || view === "light")) {
    loginView.classList.remove("d-none");
    return;
  }
  if (view === "login") loginView.classList.remove("d-none");
  if (view === "dashboard") dashboardView.classList.remove("d-none");
  if (view === "light") {
    lightView.classList.remove("d-none");
    getStatus();
  }
}

function updateNav() {
  if (isAuthenticated()) {
    userEmailSpan.textContent = localStorage.getItem("last_email") || "Usuario";
    userEmailSpan.classList.remove("d-none");
    loginBtn.classList.add("d-none");
    logoutBtn.classList.remove("d-none");
  } else {
    userEmailSpan.textContent = "";
    userEmailSpan.classList.add("d-none");
    loginBtn.classList.remove("d-none");
    logoutBtn.classList.add("d-none");
  }
}

/* =============================
   EVENTOS GENERALES
============================= */
links.forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const view = a.getAttribute("data-view");
    links.forEach((l) => l.classList.remove("active"));
    a.classList.add("active");
    showView(view);
  });
});

loginBtn.addEventListener("click", () => showView("login"));

logoutBtn.addEventListener("click", () => {
  logout();
  updateNav();
  links.forEach((l) => l.classList.remove("active"));
  showView("login");
});

/* =============================
   LOGIN REAL
============================= */
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("d-none");

  const email = emailInput.value.trim();
  const pass = passInput.value;

  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass }),
    });

    if (!res.ok) throw new Error("Credenciales inválidas");

    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem("last_email", data.email);

    updateNav();
    links.forEach((l) => l.classList.remove("active"));
    document.querySelector('[data-view="dashboard"]').classList.add("active");
    showView("dashboard");
  } catch (err) {
    loginError.textContent = err.message;
    loginError.classList.remove("d-none");
  }
});

/* =============================
   REGISTER REAL
============================= */
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  registerError.classList.add("d-none");
  registerSuccess.classList.add("d-none");

  const email = regEmail.value.trim();
  const password = regPassword.value;

  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || "Error al registrar");
    }

    registerSuccess.textContent = "Registro exitoso. Ahora inicia sesión.";
    registerSuccess.classList.remove("d-none");
    registerForm.reset();
  } catch (err) {
    registerError.textContent = err.message;
    registerError.classList.remove("d-none");
  }
});

/* =============================
   CONTROL FOCO (API)
============================= */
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

function authHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

btnOn.addEventListener("click", turnOn);
btnOff.addEventListener("click", turnOff);

/* =============================
   INICIALIZACIÓN
============================= */
updateNav();
showView(isAuthenticated() ? "dashboard" : "login");
