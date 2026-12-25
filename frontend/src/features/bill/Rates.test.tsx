import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { BillPage } from "./BillPage";
import type { Bill } from "./bill";

const KEY = "bill-splitter.bill";

const bill: Bill = {
  people: [{ id: 1, name: "Asha" }],
  dishes: [{ name: "Thali", price: 50000, who: [1] }],
  tax: 500,
  tip: 0,
};

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(KEY, JSON.stringify(bill));
  render(<BillPage />);
});

const tax = () => screen.getByLabelText("Tax (%)") as HTMLInputElement;
const type = (value: string) => fireEvent.change(tax(), { target: { value } });
const saved = () => (JSON.parse(localStorage.getItem(KEY)!) as Bill).tax;
const shows = (text: string) => expect(document.body.textContent).toContain(text);

test("the result follows a valid entry while typing, and a refused one keeps the earlier percent", () => {
  type("10");
  shows("₹550.00");
  expect(saved()).toBe(500);
  type("101");
  shows("₹525.00");
  fireEvent.blur(tax());
  expect(saved()).toBe(500);
  shows("Tax stays 5%.");
});

test.each([
  ["pressing Enter", () => fireEvent.keyDown(tax(), { key: "Enter" })],
  ["closing the page", () => fireEvent(window, new Event("pagehide"))],
])("%s accepts the typed percent", (_, leave) => {
  type("12.5");
  leave();
  expect(saved()).toBe(1250);
});

test("an emptied field counts as 0", () => {
  type("");
  fireEvent.blur(tax());
  expect(saved()).toBe(0);
  expect(tax().value).toBe("0");
});

test("leaving without a change saves nothing and takes over nothing", () => {
  const newer = JSON.stringify({ ...bill, tax: 900 });
  localStorage.setItem(KEY, newer);
  fireEvent.blur(tax());
  type("5");
  fireEvent.blur(tax());
  expect(localStorage.getItem(KEY)).toBe(newer);
  expect(tax().value).toBe("5");
});

test("Add dish at the limit takes over a newer bill before it refuses", () => {
  const full = { ...bill, dishes: Array(100).fill(bill.dishes[0]) };
  localStorage.setItem(KEY, JSON.stringify(full));
  // The first change finds the tab behind and takes the full bill over.
  type("7");
  fireEvent.blur(tax());
  shows("changed in another tab");

  localStorage.removeItem(KEY);
  fireEvent.click(screen.getByRole("button", { name: "Add dish" }));
  shows("cleared in another tab");
  expect(screen.queryByRole("alert")).toBeNull();
});
