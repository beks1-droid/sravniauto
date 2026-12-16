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
    const message = document.getElementById("logout-error");
    message.hidden = true;
    logoutButton.disabled = true;
    try {
      await api("/api/logout", "POST");
      window.location.replace("/index.html");
    } catch (error) {
      message.textContent = error.detail.message;
      message.hidden = false;
      logoutButton.disabled = false;
    }
  });
}

const passwordForm = document.getElementById("password-form");
if (passwordForm) {
  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = passwordForm.querySelector("button");
    if (button.disabled) return;
    button.disabled = true;
    clearServerErrors(passwordForm);
    try {
      await api("/api/change-password", "POST", {
        current_password: passwordForm.elements.current_password.value,
        new_password: passwordForm.elements.new_password.value
      });
      window.location.replace("/login.html?changed=1");
    } catch (error) {
      showServerError(passwordForm, error.detail);
      button.disabled = false;
    }
  });
}
