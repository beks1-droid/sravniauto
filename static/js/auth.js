// Вход, регистрация и выход (ПР 3). Нужен api.js

const authForm = document.getElementById("auth-form");
if (authForm) {
  authForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearServerErrors(authForm);
    const mode = authForm.dataset.mode;               // "login" или "register"
    const body = {
      email: authForm.elements.email.value,
      password: authForm.elements.password.value
    };
    if (mode === "register") { body.name = authForm.elements.name.value; }
    try {
      await api("/api/" + mode, "POST", body);
      window.location.href = "/profile.html";
    } catch (error) {
      showServerError(authForm, error.detail);
    }
  });
}

const logoutButton = document.getElementById("logout-button");
if (logoutButton) {
  logoutButton.addEventListener("click", async function () {
    await api("/api/logout", "POST");
    window.location.href = "/index.html";
  });
}
