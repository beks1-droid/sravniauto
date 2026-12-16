// Список автомобилей для сравнения.

const COMPARE_KEY = "sravniauto-compare";
const MAX_COMPARE = 3;
let temporaryIds = null;

function getCompareIds() {
  if (temporaryIds !== null) return [...temporaryIds];
  try {
    const ids = JSON.parse(localStorage.getItem(COMPARE_KEY));
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids)].filter(id => findCar(id)).slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

function saveCompareIds(ids) {
  try {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(ids));
    temporaryIds = null;
  } catch {
    temporaryIds = [...ids];
  }
}

function addToCompare(id) {
  const result = addCompareId(getCompareIds(), id, MAX_COMPARE);
  if (result.added) saveCompareIds(result.ids);
  return result.added;
}

function removeFromCompare(id) {
  saveCompareIds(getCompareIds().filter(savedId => savedId !== id));
}

// Синхронизация вкладок и восстановление страницы кнопкой «Назад».
function watchComparison(render) {
  window.addEventListener("storage", event => {
    if (event.key === COMPARE_KEY || event.key === null) render();
  });
  window.addEventListener("pageshow", render);
  document.getElementById("clear-compare").addEventListener("click", () => {
    saveCompareIds([]);
    render();
  });
  render();
}
