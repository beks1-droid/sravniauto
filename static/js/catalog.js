// Каталог: поиск по названию, фильтр по бюджету, году и пробегу + сортировка без перезагрузки страницы.
// Данные для фильтра берём из атрибутов data-price, data-year, data-km у каждой карточки.

const filterForm = document.querySelector("#filter-form");
const searchInput = document.querySelector("#q");
const budgetInput = document.querySelector("#budget");
const yearInput = document.querySelector("#year");
const kmInput = document.querySelector("#km");
const sortSelect = document.querySelector("#sort");
const resetButton = document.querySelector("#reset-button");
const cardsContainer = document.querySelector(".cards");
const foundCount = document.querySelector("#found-count");
const emptyMessage = document.querySelector("#empty-message");

const allCards = Array.from(cardsContainer.querySelectorAll(".card"));
const catalogCars = allCards.map(card => ({
  id: Number(card.dataset.id),
  name: card.dataset.name.toLowerCase(),
  price: Number(card.dataset.price),
  year: Number(card.dataset.year),
  km: Number(card.dataset.km)
}));

// Как сравнивать две карточки при сортировке
const sortRules = {
  price: (a, b) => Number(a.dataset.price) - Number(b.dataset.price),
  year: (a, b) => Number(b.dataset.year) - Number(a.dataset.year),
  km: (a, b) => Number(a.dataset.km) - Number(b.dataset.km),
};

// Какие значения допустимы в полях фильтра
const filterRules = [
  { input: budgetInput, min: 1, max: 100000000, message: "Бюджет — число больше нуля." },
  { input: yearInput, min: 1980, max: 2026, message: "Год выпуска — число от 1980 до 2026." },
  { input: kmInput, min: 0, max: 1000000, message: "Пробег — число от 0 до 1 000 000 км." },
];

function getFilterError(rule) {
  const input = rule.input;

  if (input.validity.badInput) {
    return "Введите число.";
  }
  if (input.value === "") {
    return ""; // пустое поле — значит, этот фильтр не нужен
  }

  const value = Number(input.value);
  if (value < rule.min || value > rule.max) {
    return rule.message;
  }
  return "";
}

function validateFilter() {
  let allCorrect = true;

  filterRules.forEach((rule) => {
    const isCorrect = checkField(rule.input, getFilterError(rule));
    if (!isCorrect) {
      allCorrect = false;
    }
  });

  return allCorrect;
}

// Превращает значение поля в число (или null, если поле пустое)
function readNumber(input) {
  return input.value === "" ? null : Number(input.value);
}

function applyFilter() {
  const filters = {
    budget: readNumber(budgetInput),
    year: readNumber(yearInput),
    km: readNumber(kmInput),
    currency: window.sravniaCurrency.getCurrencyCode()
  };
  const query = searchInput.value.trim().toLowerCase();
  const matches = filterCars(catalogCars, filters, window.sravniaCurrency.getRates());
  const ids = new Set(matches.filter(car => car.name.includes(query)).map(car => car.id));

  const sortedCards = [...allCards].sort(sortRules[sortSelect.value]);
  sortedCards.forEach(card => {
    card.hidden = !ids.has(Number(card.dataset.id));
    cardsContainer.append(card);
  });
  foundCount.textContent = ids.size;
  emptyMessage.hidden = ids.size !== 0;
}

function handleFilterSubmit(event) {
  event.preventDefault();

  if (validateFilter()) {
    applyFilter();
  }
}

function handleReset(event) {
  event.preventDefault();
  searchInput.value = "";
  sortSelect.value = "price";
  filterRules.forEach(rule => { rule.input.value = ""; });
  history.replaceState(null, "", "/catalog.html");
  filterRules.forEach((rule) => clearError(rule.input));
  applyFilter();
}

document.addEventListener("currencychange", () => {
  if (validateFilter()) applyFilter();
});
filterForm.addEventListener("submit", handleFilterSubmit);
sortSelect.addEventListener("change", handleFilterSubmit);
resetButton.addEventListener("click", handleReset);

applyFilter();
