import { fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "../../App";
import { type Bill, emptyBill } from "./bill";
import { clearBill, openBill, saveBill, takeOver } from "./billStore";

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
afterEach(() => vi.restoreAllMocks());

const refuse = (method: "getItem" | "setItem" | "removeItem") =>
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new DOMException("no", "SecurityError");
  });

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

test("a tab that is up to date has nothing to take over, also after its own save", () => {
  openBill();
  expect(takeOver()).toBeNull();
  expect(saveBill(good)).toBe(true);
  expect(takeOver()).toBeNull();
});

test("a bill that another tab changed or cleared is taken over once", () => {
  saveBill(good);
  openBill();
  localStorage.setItem(KEY, JSON.stringify({ ...good, tax: 0 }));
  expect(takeOver()).toEqual({ bill: { ...good, tax: 0 }, unreadable: false, cleared: false });
  expect(takeOver()).toBeNull();
  localStorage.removeItem(KEY);
  expect(takeOver()).toEqual({ bill: emptyBill(), unreadable: false, cleared: true });
});

test("unreadable text from another tab is taken over as unreadable", () => {
  openBill();
  localStorage.setItem(KEY, "{");
  expect(takeOver()).toEqual({ bill: emptyBill(), unreadable: true, cleared: false });
});

test("a refused save is reported, and the tab stays up to date for the next try", () => {
  saveBill(good);
  openBill();
  refuse("setItem");
  expect(saveBill({ ...good, tax: 0 })).toBe(false);
  expect(takeOver()).toBeNull();
  vi.restoreAllMocks();
  expect(saveBill({ ...good, tax: 0 })).toBe(true);
});

test("while reading is refused, the bill is empty and nothing is written", () => {
  saveBill(good);
  refuse("getItem");
  const write = vi.spyOn(Storage.prototype, "setItem");
  expect(openBill()).toEqual({ bill: emptyBill(), unreadable: false, noRead: true });
  expect(takeOver()).toBeNull();
  expect(saveBill(emptyBill())).toBe(false);
  expect(write).not.toHaveBeenCalled();
});

test("a cleared bill leaves no entry, and the tab stays up to date", () => {
  saveBill(good);
  openBill();
  expect(clearBill()).toBe(true);
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(takeOver()).toBeNull();
});

test("a refused removal is reported, and the tab stays up to date", () => {
  saveBill(good);
  openBill();
  refuse("removeItem");
  expect(clearBill()).toBe(false);
  expect(localStorage.getItem(KEY)).toBe(JSON.stringify(good));
  expect(takeOver()).toBeNull();
});

test("while reading is refused, nothing is removed", () => {
  saveBill(good);
  refuse("getItem");
  const removal = vi.spyOn(Storage.prototype, "removeItem");
  expect(clearBill()).toBe(false);
  expect(removal).not.toHaveBeenCalled();
});

test("if removing is refused, the page is emptied and never says the bill is cleared", () => {
  saveBill(good);
  refuse("removeItem");
  render(createElement(App));
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, clear the bill" }));
  expect(screen.queryByLabelText("Remove Asha")).toBeNull();
  expect(screen.queryByLabelText("Change Paneer")).toBeNull();
  expect(document.body.textContent).toContain("The saved bill could not be erased.");
  expect(document.body.textContent).not.toContain("The bill is cleared");
});
