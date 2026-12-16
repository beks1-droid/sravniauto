// Страница «Сравнение»: таблица строится из выбранных автомобилей, модели можно добавлять и убирать.

const summaryText = document.querySelector("#compare-summary");
const tableWrap = document.querySelector("#compare-table-wrap");
const headRow = document.querySelector("#compare-head-row");
const tableBody = document.querySelector("#compare-body");
const addForm = document.querySelector("#add-form");
const addSelect = document.querySelector("#add-car");
const addButton = document.querySelector("#add-button");
const addHint = document.querySelector("#add-hint");

const summaryMessages = [
  "Пока ничего не выбрано. Добавьте модели ниже или в каталоге.",
  "Выбрана одна модель. Добавьте ещё хотя бы одну, чтобы сравнить.",
  "Выбрано две модели. Характеристики расположены в одной таблице.",
  "Выбрано три модели. Характеристики расположены в одной таблице.",
];

// Строки таблицы: название и то, как получить значение из данных автомобиля
const compareRows = [
  { label: "Цена", key: "price", getValue: (car) => car.price.toLocaleString("ru-RU") + " ₽" },
  { label: "Год выпуска", getValue: (car) => String(car.year) },
  { label: "Пробег", getValue: (car) => car.km.toLocaleString("ru-RU") + " км" },
  { label: "Кузов", getValue: (car) => car.body },
  { label: "Двигатель", getValue: (car) => car.engine || "нет данных" },
  { label: "Топливо", getValue: (car) => car.fuel },
  { label: "Коробка передач", getValue: (car) => car.gearbox },
];

function createCell(tagName, text, scope) {
  const cell = document.createElement(tagName);
  cell.textContent = text;
  if (scope) {
    cell.scope = scope;
  }
  return cell;
}

function createCarHeader(car) {
  const header = document.createElement("th");
  header.scope = "col";

  const link = document.createElement("a");
  link.href = "car-" + car.id + ".html";
  link.textContent = car.name;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "link-button";
  removeButton.textContent = "Убрать";
  removeButton.setAttribute("aria-label", "Убрать " + car.name + " из сравнения");
  removeButton.addEventListener("click", () => handleRemove(car.id));

  header.append(link, removeButton);
  return header;
}

function renderTable(cars) {
  headRow.replaceChildren(createCell("th", "Параметр", "col"), ...cars.map(createCarHeader));

  const rows = compareRows.map((row) => {
    const tr = document.createElement("tr");
    const values = cars.map((car) => {
      const cell = createCell("td", row.getValue(car));
      if (row.key === "price") cell.dataset.rubPrice = car.price;
      return cell;
    });
    tr.append(createCell("th", row.label, "row"), ...values);
    return tr;
  });
  tableBody.replaceChildren(...rows);
}

// Список «Добавить модель» содержит только те машины, которых ещё нет в таблице
function renderAddForm(cars) {
  const selectedIds = cars.map((car) => car.id);
  const freeCars = CARS.filter((car) => !selectedIds.includes(car.id));
  const isFull = cars.length >= MAX_COMPARE;

  addSelect.replaceChildren(...freeCars.map((car) => new Option(car.name + ", " + car.year, car.id)));
  addSelect.disabled = isFull;
  addButton.disabled = isFull;
  addHint.textContent = isFull ? "Можно сравнить не больше трёх моделей. Уберите одну, чтобы добавить другую." : "";
}

function renderCompare() {
  const cars = getCompareIds().map(findCar).filter(Boolean);

  summaryText.textContent = summaryMessages[cars.length];
  tableWrap.hidden = cars.length === 0;
  document.getElementById("clear-compare").disabled = cars.length === 0;
  renderTable(cars);
  renderAddForm(cars);
}

function handleAdd(event) {
  event.preventDefault();
  addToCompare(Number(addSelect.value));
  renderCompare();
  summaryText.focus(); // чтобы фокус не потерялся после перерисовки
}

function handleRemove(id) {
  removeFromCompare(id);
  renderCompare();
  summaryText.focus();
}

addForm.addEventListener("submit", handleAdd);
watchComparison(renderCompare);
