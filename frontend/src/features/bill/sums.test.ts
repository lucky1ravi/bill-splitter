import { expect, test } from "vitest";
import { type Bill, MAX_DISHES, MAX_PEOPLE, MAX_PRICE, MAX_RATE } from "./bill";
import { hundredths, rupees, shares, totals } from "./sums";

/** A small seeded generator, so that every run makes the same bills. */
function numbers(seed: number) {
  return (min: number, max: number) => {
    seed = (seed * 48271) % 2147483647;
    return min + (seed % (max - min + 1));
  };
}

function billOf(people: number, dishes: number, next: ReturnType<typeof numbers>): Bill {
  const ids = Array.from({ length: people }, (_, i) => i + 1);
  return {
    people: ids.map((id) => ({ id, name: `Friend ${id}` })),
    dishes: Array.from({ length: dishes }, () => {
      const who = ids.filter(() => next(0, 1) === 1);
      return { name: "Dish", price: next(1, MAX_PRICE), who: who.length ? who : [next(1, people)] };
    }),
    tax: next(0, MAX_RATE),
    tip: next(0, MAX_RATE),
  };
}

const sum = (bill: Bill) => shares(bill).reduce((all, share) => all + share.pay, 0);

test("the shares of 10,000 made-up bills add up to the total", () => {
  const next = numbers(20261225);
  const wrong: Bill[] = [];
  for (let i = 0; i < 10_000; i += 1) {
    const bill = billOf(next(1, MAX_PEOPLE), next(1, 12), next);
    if (sum(bill) !== totals(bill).total) wrong.push(bill);
  }
  expect(wrong).toEqual([]);
}, 60_000);

test("the shares of the largest bill add up to the total", () => {
  const bill = billOf(MAX_PEOPLE, MAX_DISHES, numbers(1));
  bill.dishes.forEach((d) => (d.price = MAX_PRICE));
  bill.tax = bill.tip = MAX_RATE;
  expect(totals(bill).total).toBe(3_000_000_000);
  expect(sum(bill)).toBe(3_000_000_000);
});

test("tax and tip are each rounded to a paisa, half upwards", () => {
  const bill: Bill = { people: [], dishes: [{ name: "Mint", price: 10, who: [] }], tax: 500, tip: 400 };
  expect(totals(bill)).toEqual({ food: 10, tax: 1, tip: 0, total: 11 });
});

test("amounts are written with Indian grouping and two decimals", () => {
  expect(rupees(0)).toBe("₹0.00");
  expect(rupees(1_23_45_678_05)).toBe("₹1,23,45,678.05");
});

test("typed amounts are turned into hundredths without decimal arithmetic", () => {
  expect(["300", "10.5", "0.29", ".07", "5.", "100000.00"].map(hundredths)).toEqual([
    30000, 1050, 29, 7, 500, 10000000,
  ]);
  expect(["", ".", "10.005", "-1", "1,000", "1e3", "abc"].map(hundredths)).toEqual(Array(7).fill(null));
});
