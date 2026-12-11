// Каталог: кнопки «В сравнение» на карточках.

const compareButtons = document.querySelectorAll(".compare-toggle");
function updateCompareButtons() {
  const ids = getCompareIds();

  compareButtons.forEach((button) => {
    const id = Number(button.dataset.carId);
    const name = findCar(id).name;
    const isInCompare = ids.includes(id);

    button.textContent = isInCompare ? "Убрать из сравнения" : "В сравнение";
    button.disabled = !isInCompare && ids.length >= MAX_COMPARE;
    button.setAttribute("aria-label", (isInCompare ? "Убрать " + name + " из сравнения" : "Добавить " + name + " в сравнение"));
  });
}

function handleToggleClick(event) {
  const id = Number(event.currentTarget.dataset.carId);

  if (getCompareIds().includes(id)) {
    removeFromCompare(id);
    updateCompareButtons();
    return;
  }

  const wasAdded = addToCompare(id);
  updateCompareButtons();
  if (!wasAdded) event.currentTarget.disabled = true;
}

compareButtons.forEach((button) => button.addEventListener("click", handleToggleClick));
updateCompareButtons();
