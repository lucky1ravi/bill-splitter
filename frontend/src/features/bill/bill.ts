/** The bill, as 05-data-model.md describes it, and the changes that can be made to it. */

export type Person = { id: number; name: string };
/** `price` is in paise, `who` holds person ids, `shares` the numbers of shares that are not 1. */
export type Dish = { name: string; price: number; who: number[]; shares?: Record<number, number> };
/** `tax` and `tip` are in hundredths of a percent. */
export type Bill = { people: Person[]; dishes: Dish[]; tax: number; tip: number };

export const MAX_PEOPLE = 20;
export const MAX_DISHES = 100;
export const MAX_PERSON_NAME = 30;
export const MAX_DISH_NAME = 40;
export const MAX_PRICE = 1_00_00_000;
export const MAX_RATE = 100_00;
export const MAX_SHARES = 20;

export const emptyBill = (): Bill => ({ people: [], dishes: [], tax: 0, tip: 0 });

/** Characters are counted as Unicode code points. */
export const length = (text: string) => [...text].length;

export const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Why this name can't be used, or "" if it can. `ownId` is the person who is being renamed. */
export function nameProblem(people: Person[], name: string, ownId?: number) {
  if (!name) return "Enter a name.";
  if (length(name) > MAX_PERSON_NAME) return `A name can have up to ${MAX_PERSON_NAME} characters.`;
  if (people.some((p) => p.id !== ownId && sameName(p.name, name))) {
    return `“${name}” is already on the bill. Each person needs a different name.`;
  }
  return "";
}

export function addPerson(bill: Bill, name: string): Bill {
  const id = Math.max(0, ...bill.people.map((p) => p.id)) + 1;
  return { ...bill, people: [...bill.people, { id, name }] };
}

export function renamePerson(bill: Bill, id: number, name: string): Bill {
  return { ...bill, people: bill.people.map((p) => (p.id === id ? { id, name } : p)) };
}

/** A person's number of shares on a dish that they are ticked for. */
export const shareOf = (dish: Dish, id: number) => dish.shares?.[id] ?? 1;

/** A dish as it is saved: it keeps the numbers of those ticked only, and only those that are not 1. */
export function makeDish(
  name: string,
  price: number,
  who: number[],
  numberOf: (id: number) => number,
): Dish {
  const others = who.filter((id) => numberOf(id) !== 1);
  if (others.length === 0) return { name, price, who };
  return { name, price, who, shares: Object.fromEntries(others.map((id) => [id, numberOf(id)])) };
}

/** What is wrong with each part of a dish. Nothing is set when the dish can be saved. */
export type DishProblems = { name?: string; price?: string; who?: string; shares?: string };

/**
 * `price` is in paise, or null if the typed text isn't an amount. `numbers` are those of the people
 * in `who`, each null if the typed text isn't an allowed number of shares.
 */
export function dishProblems(
  name: string,
  price: number | null,
  who: number[],
  numbers: (number | null)[],
) {
  const problems: DishProblems = {};
  if (!name || length(name) > MAX_DISH_NAME) {
    problems.name = `Enter a dish name of 1 to ${MAX_DISH_NAME} characters.`;
  }
  if (price === null || price < 1 || price > MAX_PRICE) {
    problems.price = "Enter a price from ₹0.01 to ₹1,00,000, with at most 2 decimals.";
  }
  if (who.length === 0) problems.who = "Who shared it? Tick at least one person.";
  if (numbers.includes(null)) {
    problems.shares = `Shares must be a whole number from 1 to ${MAX_SHARES}.`;
  }
  return problems;
}

/** Adds the dish at the end, or with `at` puts it in the place of the dish there. */
export function saveDish(bill: Bill, dish: Dish, at?: number): Bill {
  return {
    ...bill,
    dishes:
      at === undefined ? [...bill.dishes, dish] : bill.dishes.map((d, i) => (i === at ? dish : d)),
  };
}

export function removeDish(bill: Bill, at: number): Bill {
  return { ...bill, dishes: bill.dishes.filter((_, i) => i !== at) };
}

/** Removing a person also unticks them from every dish. */
export function removePerson(bill: Bill, id: number): Bill {
  return {
    ...bill,
    people: bill.people.filter((p) => p.id !== id),
    dishes: bill.dishes.map((d) =>
      makeDish(d.name, d.price, d.who.filter((w) => w !== id), (w) => shareOf(d, w)),
    ),
  };
}
