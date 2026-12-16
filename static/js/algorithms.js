// Возвращаем новый массив, даже если добавить модель нельзя.
function addCompareId(ids, id, maxCount) {
  if (ids.includes(id) || ids.length >= maxCount) {
    return { ids: [...ids], added: false };
  }
  return { ids: [...ids, id], added: true };
}

// Бюджет задан в выбранной валюте, цены машин всегда в рублях.
function filterCars(cars, filters, rate) {
  const { budget, year, km, currency } = filters;
  const limit = budget === null || currency === "RUB" ? budget : budget * rate[currency];
  return cars.filter(car =>
    (limit === null || car.price <= limit) &&
    (year === null || car.year >= year) &&
    (km === null || car.km <= km)
  );
}

// Те же функции доступны тестам Node.js.
if (typeof module !== "undefined") module.exports = { addCompareId, filterCars };
