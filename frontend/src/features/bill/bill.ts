/** The bill, as 05-data-model.md describes it, and the changes that can be made to it. */

export type Person = { id: number; name: string };
/** `price` is in paise, `who` holds person ids. */
export type Dish = { name: string; price: number; who: number[] };
/** `tax` and `tip` are in hundredths of a percent. */
export type Bill = { people: Person[]; dishes: Dish[]; tax: number; tip: number };

export const MAX_PEOPLE = 20;
export const MAX_DISHES = 100;
export const MAX_PERSON_NAME = 30;
export const MAX_DISH_NAME = 40;
export const MAX_PRICE = 1_00_00_000;
export const MAX_RATE = 100_00;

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

/** Removing a person also unticks them from every dish. */
export function removePerson(bill: Bill, id: number): Bill {
  return {
    ...bill,
    people: bill.people.filter((p) => p.id !== id),
    dishes: bill.dishes.map((d) => ({ ...d, who: d.who.filter((w) => w !== id) })),
  };
}
