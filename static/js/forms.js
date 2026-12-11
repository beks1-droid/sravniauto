// Общие функции для всех форм: показать ошибку рядом с полем и убрать её.

function showError(input, message) {
  const field = input.closest(".field");
  let error = field.querySelector(".error");

  if (!error) {
    error = document.createElement("p");
    error.className = "error";
    error.id = input.id + "-error";
    field.append(error);
    input.setAttribute("aria-describedby", error.id);
  }

  error.textContent = message;
  input.setAttribute("aria-invalid", "true");
}

function clearError(input) {
  const field = input.closest(".field");
  const error = field.querySelector(".error");

  if (error) {
    error.remove();
  }
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-describedby");
}

// Показывает ошибку, если она есть, иначе убирает. Возвращает true, если поле заполнено верно.
function checkField(input, errorMessage) {
  if (errorMessage) {
    showError(input, errorMessage);
    return false;
  }
  clearError(input);
  return true;
}
