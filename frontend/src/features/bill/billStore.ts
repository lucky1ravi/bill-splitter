/** The only code that touches local storage. */
import {
  type Bill,
  emptyBill,
  length,
  MAX_DISH_NAME,
  MAX_DISHES,
  MAX_PEOPLE,
  MAX_PERSON_NAME,
  MAX_PRICE,
  MAX_RATE,
  MAX_SHARES,
  sameName,
} from "./bill";

const KEY = "bill-splitter.bill";

/** The text that this tab last read or wrote. Null means that nothing was saved. */
let seen: string | null = null;

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields => typeof value === "object" && value !== null;

const isWhole = (value: unknown, min: number, max: number): value is number =>
  Number.isSafeInteger(value) && (value as number) >= min && (value as number) <= max;

const isName = (value: unknown, max: number): value is string =>
  typeof value === "string" && value !== "" && value === value.trim() && length(value) <= max;

/** Missing, or numbers of shares by person id. A number for an unticked person is let through. */
const areShares = (value: unknown) =>
  value === undefined ||
  (isObject(value) &&
    !Array.isArray(value) &&
    Object.values(value).every((number) => isWhole(number, 1, MAX_SHARES)));

/** Whether saved data follows every rule of 05-data-model.md. */
function isBill(value: unknown): value is Bill {
  if (!isObject(value)) return false;
  const { people, dishes, tax, tip } = value;
  if (!Array.isArray(people) || people.length > MAX_PEOPLE) return false;
  if (!Array.isArray(dishes) || dishes.length > MAX_DISHES) return false;
  if (!isWhole(tax, 0, MAX_RATE) || !isWhole(tip, 0, MAX_RATE)) return false;

  const ids = new Set<unknown>();
  const names: string[] = [];
  for (const person of people as unknown[]) {
    if (!isObject(person)) return false;
    const { id, name } = person;
    if (!isWhole(id, 1, Number.MAX_SAFE_INTEGER) || ids.has(id)) return false;
    if (!isName(name, MAX_PERSON_NAME) || names.some((other) => sameName(other, name))) return false;
    ids.add(id);
    names.push(name);
  }

  return (dishes as unknown[]).every(
    (dish) =>
      isObject(dish) &&
      isName(dish.name, MAX_DISH_NAME) &&
      isWhole(dish.price, 1, MAX_PRICE) &&
      Array.isArray(dish.who) &&
      dish.who.every((id) => ids.has(id)) &&
      new Set(dish.who).size === dish.who.length &&
      areShares(dish.shares),
  );
}

/** Reading and saving can be refused, for example when the browser blocks storage. */
function refused(error: unknown) {
  if (!(error instanceof DOMException)) throw error;
}

/** The saved text, null if nothing is saved, or undefined if the browser refuses to read. */
function read() {
  try {
    return localStorage.getItem(KEY);
  } catch (error) {
    refused(error);
    return undefined;
  }
}

/** `unreadable` says that something is saved but it isn't a valid bill. */
function parse(text: string | null): { bill: Bill; unreadable: boolean } {
  if (text === null) return { bill: emptyBill(), unreadable: false };
  let saved: unknown;
  try {
    saved = JSON.parse(text);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return { bill: emptyBill(), unreadable: true };
  }
  return isBill(saved)
    ? { bill: saved, unreadable: false }
    : { bill: emptyBill(), unreadable: true };
}

/** The saved bill, when the page opens. `noRead` is set if the browser refuses to read. */
export function openBill(): { bill: Bill; unreadable: boolean; noRead?: true } {
  const text = read();
  seen = text ?? null;
  return text === undefined ? { ...parse(null), noRead: true } : parse(text);
}

/**
 * To be called right before every change. Null if this tab is up to date. Otherwise another tab
 * has saved or cleared the bill: this is what is there now, and the change must be dropped.
 */
export function takeOver() {
  const text = read();
  if (text === undefined || text === seen) return null;
  seen = text;
  return { ...parse(text), cleared: text === null };
}

/** Says whether the bill was saved. Nothing is written while the browser refuses to read. */
export function saveBill(bill: Bill) {
  if (read() === undefined) return false;
  const text = JSON.stringify(bill);
  try {
    localStorage.setItem(KEY, text);
  } catch (error) {
    refused(error);
    return false;
  }
  seen = text;
  return true;
}

/**
 * Erases the saved bill, and says whether that worked. Call `takeOver` first. Like saving, it
 * doesn't touch anything while the browser refuses to read.
 */
export function clearBill() {
  if (read() === undefined) return false;
  try {
    localStorage.removeItem(KEY);
  } catch (error) {
    refused(error);
    return false;
  }
  seen = null;
  return true;
}
