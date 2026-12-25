/** Totals, shares and amounts in rupees. Every amount is a whole number of paise. */
import { type Bill, type Dish, MAX_SHARES, shareOf } from "./bill";

/**
 * Typed text such as "10.5" as a whole number of hundredths (1050), worked out from the digits.
 * Null if the text isn't a number with at most 2 decimals.
 */
export function hundredths(text: string) {
  const match = /^(\d*)(?:\.(\d{0,2}))?$/.exec(text);
  if (!match || !/\d/.test(text)) return null;
  const [, whole, part = ""] = match;
  return Number(whole) * 100 + Number(part.padEnd(2, "0"));
}

/** Typed text as a number of shares. Null if it isn't a whole number from 1 to the most allowed. */
export function shareNumber(text: string) {
  const digits = text.trim();
  const number = Number(digits);
  return /^\d+$/.test(digits) && number >= 1 && number <= MAX_SHARES ? number : null;
}

const sharesOfAll = (dish: Dish) =>
  BigInt(dish.who.reduce((sum, id) => sum + shareOf(dish, id), 0));

const greatestDivisor = (a: bigint, b: bigint): bigint => (b === 0n ? a : greatestDivisor(b, a % b));

/**
 * The least number that divides evenly by the sum of shares of every dish, so that a part of a
 * dish is never cut off. A dish with nobody ticked has no sum and is left out.
 */
function commonUnit(sums: bigint[]) {
  return sums.reduce((unit, sum) => (sum ? (unit / greatestDivisor(unit, sum)) * sum : unit), 1n);
}

export function totals(bill: Bill) {
  const food = bill.dishes.reduce((sum, d) => sum + d.price, 0);
  // Tax and tip are rounded separately, half a paisa upwards.
  const percentOfFood = (hundredths: number) => Math.floor((food * hundredths + 5000) / 10000);
  const tax = percentOfFood(bill.tax);
  const tip = percentOfFood(bill.tip);
  return { food, tax, tip, total: food + tax + tip };
}

/**
 * What each person pays, in the order of the people. Needs at least one dish, and somebody
 * ticked for every dish; the shares then add up to the total.
 */
export function shares(bill: Bill) {
  const { food, total } = totals(bill);
  const unit = commonUnit(bill.dishes.map(sharesOfAll));
  const by = unit * BigInt(food);
  const parts = bill.people.map((person) => {
    const mine = bill.dishes.reduce(
      (sum, d) =>
        d.who.includes(person.id)
          ? sum + BigInt(d.price) * BigInt(shareOf(d, person.id)) * (unit / sharesOfAll(d))
          : sum,
      0n,
    );
    const exact = mine * BigInt(total);
    return { ...person, pay: Number(exact / by), rest: exact % by };
  });
  const left = total - parts.reduce((sum, p) => sum + p.pay, 0);
  // Leftover paise go to the largest remainders. The sort is stable: ties stay in list order.
  const favoured = new Set(
    [...parts].sort((a, b) => (a.rest === b.rest ? 0 : a.rest > b.rest ? -1 : 1)).slice(0, left),
  );
  return parts.map((p) => ({ id: p.id, name: p.name, pay: favoured.has(p) ? p.pay + 1 : p.pay }));
}

const rupeeFormat = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const rupees = (paise: number) => `₹${rupeeFormat.format(paise / 100)}`;
