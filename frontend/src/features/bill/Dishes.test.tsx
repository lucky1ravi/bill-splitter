import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import type { Bill } from "./bill";
import { Dishes } from "./Dishes";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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
