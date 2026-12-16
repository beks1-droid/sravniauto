// Страница «Контакты»: проверка формы обратной связи и раскрывающиеся ответы на вопросы.

const contactForm = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#msg");
const successMessage = document.querySelector("#contact-success");


function getNameError(value) {
  if (value.trim().length < 2) {
    return "Введите имя — не меньше 2 символов.";
  }
  return "";
}

function getEmailError(value) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (value.trim() === "") {
    return "Введите электронную почту.";
  }
  if (!emailPattern.test(value.trim())) {
    return "Почта должна выглядеть так: name@example.ru";
  }
  return "";
}

function getMessageError(value) {
  if (value.trim().length < 10) {
    return "Напишите сообщение — не меньше 10 символов.";
  }
  return "";
}

async function handleContactSubmit(event) {
  event.preventDefault();
  const button = contactForm.querySelector("button");
  if (button.disabled) return;
  successMessage.hidden = true;
  clearServerErrors(contactForm);

  // Проверяем все три поля сразу, чтобы показать все ошибки, а не только первую
  const nameOk = checkField(nameInput, getNameError(nameInput.value));
  const emailOk = checkField(emailInput, getEmailError(emailInput.value));
  const messageOk = checkField(messageInput, getMessageError(messageInput.value));

  if (!nameOk || !emailOk || !messageOk) {
    successMessage.hidden = true;
    contactForm.querySelector("[aria-invalid]").focus();
    return;
  }

  button.disabled = true;
  try {
    await api("/api/messages", "POST", {
      name: nameInput.value, email: emailInput.value, message: messageInput.value
    });
    successMessage.textContent = "Сообщение принято.";
    successMessage.hidden = false;
    contactForm.reset();
  } catch (error) {
    showServerError(contactForm, error.detail);
  } finally {
    button.disabled = false;
  }
}

contactForm.addEventListener("submit", handleContactSubmit);
nameInput.addEventListener("blur", () => checkField(nameInput, getNameError(nameInput.value)));
emailInput.addEventListener("blur", () => checkField(emailInput, getEmailError(emailInput.value)));
messageInput.addEventListener("blur", () => checkField(messageInput, getMessageError(messageInput.value)));

// раскрывающиеся вопросы

function toggleAnswer(button) {
  const answer = document.getElementById(button.getAttribute("aria-controls"));
  const isOpen = button.getAttribute("aria-expanded") === "true";

  button.setAttribute("aria-expanded", String(!isOpen));
  answer.hidden = isOpen;
}

document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => toggleAnswer(button));
});
