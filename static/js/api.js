// Общие функции для работы с сервером (ПР 3)

// Отправляет запрос на сервер. Если сервер ответил ошибкой — бросает исключение с полем detail.
async function api(url, method, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(url, options);
  } catch (e) {
    const error = new Error("network");
    error.detail = { field: "form", message: "Нет связи с сервером. Попробуйте позже." };
    throw error;
  }
  let data = null;
  try { data = await response.json(); } catch (e) { /* ответ без тела */ }
  if (!response.ok) {
    const error = new Error("api");
    error.detail = (data && data.detail && data.detail.message)
      ? data.detail
      : { field: "form", message: "Не удалось выполнить запрос. Проверьте данные." };
    throw error;
  }
  return data;
}

// Прячет все сообщения об ошибках в форме
function clearServerErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach(function (p) {
    p.hidden = true;
    p.textContent = "";
  });
  form.querySelectorAll("[aria-invalid]").forEach(function (input) {
    input.removeAttribute("aria-invalid");
  });
}

// Показывает ошибку рядом с нужным полем (или общую, если поля нет)
function showServerError(form, detail) {
  let place = form.querySelector('[data-error-for="' + detail.field + '"]');
  if (!place) { place = form.querySelector('[data-error-for="form"]'); }
  place.textContent = detail.message;
  place.hidden = false;
  const input = form.querySelector('[name="' + detail.field + '"]');
  if (input) { input.setAttribute("aria-invalid", "true"); input.focus(); }
}
