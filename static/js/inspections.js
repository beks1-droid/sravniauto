// Запись на осмотр и её отмена (ПР 3). Нужен api.js

const inspectionForm = document.getElementById("inspection-form");
if (inspectionForm) {
  inspectionForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearServerErrors(inspectionForm);
    try {
      await api("/api/inspections", "POST", {
        car_id: Number(inspectionForm.dataset.carId),
        visit_date: inspectionForm.elements.visit_date.value,
        comment: inspectionForm.elements.comment.value
      });
      inspectionForm.hidden = true;
      document.getElementById("inspection-success").hidden = false;
    } catch (error) {
      showServerError(inspectionForm, error.detail);
    }
  });
}

document.querySelectorAll(".delete-inspection").forEach(function (button) {
  button.addEventListener("click", async function () {
    try {
      await api("/api/inspections/" + button.dataset.id, "DELETE");
      window.location.reload();
    } catch (error) {
      alert(translate(error.detail.message, currentLanguage));
    }
  });
});
