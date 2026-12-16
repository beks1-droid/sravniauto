// Запись на осмотр и её отмена (ПР 3). Нужен api.js

const inspectionForm = document.getElementById("inspection-form");
if (inspectionForm) {
  inspectionForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = inspectionForm.querySelector("button");
    if (button.disabled) return;
    button.disabled = true;
    clearServerErrors(inspectionForm);
    try {
      await api("/api/inspections", "POST", {
        car_id: Number(inspectionForm.dataset.carId),
        visit_date: inspectionForm.elements.visit_date.value,
        phone: inspectionForm.elements.phone.value,
        comment: inspectionForm.elements.comment.value
      });
      inspectionForm.hidden = true;
      document.getElementById("inspection-success").hidden = false;
    } catch (error) {
      button.disabled = false;
      showServerError(inspectionForm, error.detail);
    }
  });
}

document.querySelectorAll(".delete-inspection").forEach(function (button) {
  button.addEventListener("click", async function () {
    button.disabled = true;
    try {
      await api("/api/inspections/" + button.dataset.id, "DELETE");
      window.location.reload();
    } catch (error) {
      button.disabled = false;
      alert(translate(error.detail.message, currentLanguage));
    }
  });
});
