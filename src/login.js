const API_BASE = "https://eje-1-fqcy.onrender.com";
const TOKEN_KEY = "token_real";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passInput = document.getElementById("password");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("d-none");

  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passInput.value,
      }),
    });

    if (!res.ok) throw new Error("Credenciales inválidas");

    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem("last_email", data.email);

    window.location.href = "dashboard.html";
  } catch (err) {
    loginError.textContent = err.message;
    loginError.classList.remove("d-none");
  }
});
