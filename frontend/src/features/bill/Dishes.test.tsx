import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "../../App";
import type { Bill } from "./bill";
import { Dishes } from "./Dishes";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

const two: Bill = {
  people: [{ id: 1, name: "Asha" }],
  dishes: [
    { name: "Dosa", price: 20000, who: [1] },
    { name: "Naan", price: 8000, who: [1] },
  ],
  tax: 0,
  tip: 0,
};

function List() {
  const [bill, setBill] = useState(two);
  return <Dishes bill={bill} onChange={setBill} onAdd={() => {}} onChangeDish={() => {}} />;
}

test.each([
  // The list "<15> ×2, <n> ×1" has 23 + n characters.
  [17, "Naan" + "a".repeat(15) + " ×2, " + "b".repeat(17) + " ×1" + "₹80.00"],
  [18, "Naan" + "₹80.00" + "a".repeat(15) + " ×2, " + "b".repeat(18) + " ×1"],
])("a list with numbers moves below the price above 40 characters (%i)", (second, text) => {
  const bill: Bill = {
    people: [
      { id: 1, name: "a".repeat(15) },
      { id: 2, name: "b".repeat(second) },
    ],
    dishes: [{ name: "Naan", price: 8000, who: [1, 2], shares: { 1: 2 } }],
    tax: 0,
    tip: 0,
  };
  render(<Dishes bill={bill} onChange={() => {}} onAdd={() => {}} onChangeDish={() => {}} />);
  expect(screen.getByRole("listitem").textContent).toBe(text);
});

test("a second Remove tap within 300 ms is ignored, a later one counts", () => {
  const clock = vi.spyOn(performance, "now").mockReturnValue(1000);
  render(<List />);
  fireEvent.click(screen.getByLabelText("Remove Dosa"));
  clock.mockReturnValue(1299);
  fireEvent.click(screen.getByLabelText("Remove Naan"));
  expect(screen.queryByLabelText("Remove Naan")).not.toBeNull();
  clock.mockReturnValue(1300);
  fireEvent.click(screen.getByLabelText("Remove Naan"));
  expect(screen.queryByLabelText("Remove Naan")).toBeNull();
});

test("focus returns to Change when a save moves the list below the price and back", async () => {
  const names = ["Asha", "Ravi", "Meena", "Imran", "Divya", "Karan", "Neha"];
  const bill: Bill = {
    people: names.map((name, i) => ({ id: i + 1, name })),
    dishes: [{ name: "Naan", price: 28000, who: names.map((_, i) => i + 1) }],
    tax: 0,
    tip: 0,
  };
  localStorage.setItem("bill-splitter.bill", JSON.stringify(bill));
  const user = userEvent.setup();
  render(<App />);
  const change = () => screen.getByRole("button", { name: "Change Naan" });
  for (const shares of ["2", "1"]) {
    change().focus();
    await user.keyboard("{Enter}");
    const field = screen.getByLabelText("Shares for Asha");
    await user.clear(field);
    await user.type(field, `${shares}{Enter}`);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(change().closest("li")?.textContent).toContain(shares === "2" ? "Asha ×2" : "All 7 people");
    expect(document.activeElement).toBe(change());
  }
});
