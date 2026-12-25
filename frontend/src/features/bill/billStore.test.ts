import { beforeEach, expect, test } from "vitest";
import { type Bill, emptyBill } from "./bill";
import { openBill, saveBill } from "./billStore";

const KEY = "bill-splitter.bill";

const good: Bill = {
  people: [
    { id: 1, name: "Asha" },
    { id: 2, name: "Ravi" },
  ],
  dishes: [{ name: "Paneer", price: 30000, who: [1, 2] }],
  tax: 500,
  tip: 1000,
};

const person = (id: unknown, name: unknown) => ({ ...good, people: [{ id, name }], dishes: [] });
const dish = (change: object) => ({ ...good, dishes: [{ ...good.dishes[0], ...change }] });

beforeEach(() => localStorage.clear());

test("nothing saved is an empty bill", () => {
  expect(openBill()).toEqual({ bill: emptyBill(), unreadable: false });
});

test("a saved bill is read back, also with a dish that nobody shared", () => {
  const bill = { ...good, dishes: [{ name: "Naan", price: 1, who: [] }] };
  saveBill(bill);
  expect(openBill()).toEqual({ bill, unreadable: false });
});

test.each([
  ["no JSON", "{"],
  ["null", "null"],
  ["a missing list", JSON.stringify({ ...good, dishes: undefined })],
  ["21 people", JSON.stringify({ ...good, dishes: [], people: Array.from({ length: 21 }, (_, i) => ({ id: i + 1, name: `F${i}` })) })],
  ["101 dishes", JSON.stringify({ ...good, dishes: Array(101).fill(good.dishes[0]) })],
  ["an id of 0", JSON.stringify(person(0, "Asha"))],
  ["the same id twice", JSON.stringify({ ...good, people: [good.people[0], { id: 1, name: "Ravi" }] })],
  ["the same name in capitals", JSON.stringify({ ...good, people: [good.people[0], { id: 2, name: "ASHA" }] })],
  ["a name with spaces at the ends", JSON.stringify(person(1, " Asha"))],
  ["a name of 31 characters", JSON.stringify(person(1, "a".repeat(31)))],
  ["a dish without a name", JSON.stringify(dish({ name: "" }))],
  ["a price of 0", JSON.stringify(dish({ price: 0 }))],
  ["a price with a part of a paisa", JSON.stringify(dish({ price: 1.5 }))],
  ["a price above the limit", JSON.stringify(dish({ price: 10_000_001 }))],
  ["a sharer who is not on the bill", JSON.stringify(dish({ who: [3] }))],
  ["a sharer twice", JSON.stringify(dish({ who: [1, 1] }))],
  ["tax above 100%", JSON.stringify({ ...good, tax: 10001 })],
  ["a tip as text", JSON.stringify({ ...good, tip: "10" })],
])("saved text with %s is unreadable", (_, text) => {
  localStorage.setItem(KEY, text);
  expect(openBill()).toEqual({ bill: emptyBill(), unreadable: true });
  expect(localStorage.getItem(KEY)).toBe(text);
});
