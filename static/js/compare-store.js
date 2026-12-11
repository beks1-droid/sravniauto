// Список автомобилей для сравнения.

const COMPARE_KEY = "sravniauto-compare";
const MAX_COMPARE = 3;
const DEFAULT_COMPARE_IDS = [1, 9, 2]; // что показываем, пока пользователь ещё ничего не выбирал

function getCompareIds() {
  try {
    const saved = localStorage.getItem(COMPARE_KEY);
    const ids = saved === null ? null : JSON.parse(saved);
    return Array.isArray(ids) ? ids : [...DEFAULT_COMPARE_IDS];
  } catch (error) {
    return [...DEFAULT_COMPARE_IDS];
  }
}

function saveCompareIds(ids) {
  try {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(ids));
  } catch (error) {
    // Браузер не дал сохранить (например, приватный режим): выбор будет жить до перезагрузки
  }
}

// Возвращает false, если места нет (уже выбрано максимум)
function addToCompare(id) {
  const ids = getCompareIds();

  if (ids.includes(id)) {
    return true;
  }
  if (ids.length >= MAX_COMPARE) {
    return false;
  }

  saveCompareIds([...ids, id]);
  return true;
}

function removeFromCompare(id) {
  saveCompareIds(getCompareIds().filter((savedId) => savedId !== id));
}
