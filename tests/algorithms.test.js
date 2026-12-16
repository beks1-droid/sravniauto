const test = require("node:test");
const assert = require("node:assert/strict");
const { addCompareId, filterCars } = require("../static/js/algorithms.js");

test("Добавление не меняет исходный список", () => {
  const ids = Object.freeze([1, 9]);
  assert.deepEqual(addCompareId(ids, 2, 3), { ids: [1, 9, 2], added: true });
  assert.deepEqual(addCompareId([], 1000000, 1), { ids: [1000000], added: true });
});

test("Повтор и превышение лимита", () => {
  assert.deepEqual(addCompareId([1, 9], 9, 3), { ids: [1, 9], added: false });
  assert.deepEqual(addCompareId([1, 9, 2], 5, 3), { ids: [1, 9, 2], added: false });
});

const cars = Object.freeze([
  Object.freeze({ id: 1, price: 900000, year: 2017, km: 75000 }),
  Object.freeze({ id: 2, price: 2450000, year: 2018, km: 70000 })
]);
const rates = Object.freeze({ USD: 90, EUR: 100 });

test("Рубли, доллары, евро и включение границы бюджета", () => {
  for (const [currency, budget] of [["RUB", 900000], ["USD", 10000], ["EUR", 9000]]) {
    const filters = Object.freeze({ currency, budget, year: null, km: null });
    assert.deepEqual(filterCars(cars, filters, rates), [cars[0]]);
  }
});

test("Год и пробег включают границы, пустые поля не меняют порядок", () => {
  const filters = { budget: null, year: 2018, km: 70000, currency: "USD" };
  assert.deepEqual(filterCars(cars, filters, rates), [cars[1]]);
  assert.deepEqual(filterCars(cars, { ...filters, year: null, km: null }, rates), cars);
  assert.deepEqual(filterCars(cars, { ...filters, km: 0 }, rates), []);
});
