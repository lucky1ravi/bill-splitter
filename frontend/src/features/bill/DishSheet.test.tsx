import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { DishSheet } from "./DishSheet";

const messages = () => screen.queryAllByRole("alert").map((alert) => alert.textContent);
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save dish" }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

test.each([
  ["a new dish", undefined],
  ["a saved dish", { name: "Dal", price: 5000, who: [1] }],
])("a second Save shows only the current reasons for %s", (_, dish) => {
  const onSave = vi.fn();
  render(<DishSheet people={[{ id: 1, name: "Asha" }]} dish={dish} onSave={onSave} onCancel={vi.fn()} />);
  type("Dish name", "");
  type("Price (₹)", "");
  if (dish) fireEvent.click(screen.getByRole("button", { name: "Asha" }));

  save();
  const first = messages();
  expect(first).toHaveLength(3);
  save();
  expect(messages()).toEqual(first);

  type("Dish name", "Naan");
  save();
  expect(messages()).toEqual(first.slice(1));

  type("Price (₹)", "50");
  save();
  expect(messages()).toEqual([first[2]]);
  expect(onSave).not.toHaveBeenCalled();
});
