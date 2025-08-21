const API_BASE = "https://eje-1-fqcy.onrender.com";

const registerForm = document.getElementById("registerForm");
const regEmail = document.getElementById("regEmail");
const regPassword = document.getElementById("regPassword");
const registerError = document.getElementById("registerError");
const registerSuccess = document.getElementById("registerSuccess");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  registerError.classList.add("d-none");
  registerSuccess.classList.add("d-none");

  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: regEmail.value.trim(),
        password: regPassword.value,
      }),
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
