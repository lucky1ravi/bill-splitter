import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import {
  addDish, cancelDialog, dishCount, dishLine, fillDish, freshBrowser, hasDish, makeBill, openNewDish, openWith,
  says, saveDish, stored, tickExactly,
} from "./helpers";

freshBrowser();

test("[REQ-4.a] an added dish is listed with its price and both sharers", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await addDish("Paneer", "300", ["Asha", "Ravi"]);
  const line = dishLine("Paneer");
  expect(line).toContain("₹300.00");
  expect(line).toContain("Asha");
  expect(line).toContain("Ravi");
});

test("[REQ-4.b] a bad price or an empty dish name adds no dish and says why", async () => {
  openWith(makeBill(["Asha"]));
  for (const price of ["", "0", "100000.01", "10.005", "abc"]) {
    await openNewDish();
    await fillDish("Naan", price);
    await tickExactly(["Asha"]);
    await saveDish();
    expect(stored()?.dishes, `price "${price}"`).toEqual([]);
    says(/0\.01|2 decimals|two decimals|valid price|enter a price/i);
    await cancelDialog();
  }
  await openNewDish();
  await fillDish("", "50");
  await tickExactly(["Asha"]);
  await saveDish();
  expect(stored()?.dishes).toEqual([]);
  says(/enter a dish name|enter a name|dish name of|needs? a name|name is required|1 to 40/i);
}, 30_000);

test("[REQ-4.c] a dish with nobody ticked is not added and the page asks who shared it", async () => {
  openWith(makeBill(["Asha"]));
  await openNewDish();
  await fillDish("Naan", "50");
  await saveDish();
  expect(stored()?.dishes).toEqual([]);
  says(/who shared it\?|at least one|tick (someone|somebody|a person)/i);
});

test("[REQ-4.d] a 101st dish is refused and the page says the limit is 100", async () => {
  openWith(makeBill(["Asha"], Array.from({ length: 100 }, (_, i): [string, number, number[]] => [`Dish ${i + 1}`, 10, [1]])));
  await openNewDish();
  // A page may refuse on "Add dish" or only on saving.
  if (screen.queryByRole("dialog")) {
    await fillDish("Kulfi", "50");
    await tickExactly(["Asha"]);
    await saveDish();
  }
  says(/(up to|limit|at most|maximum)[^.]{0,20}\b100\b(?![,.]\d)|\b100\b[^.]{0,20}(limit|maximum)/i);
  expect(hasDish("Kulfi")).toBe(false);
  expect(dishCount()).toBe(100);
  expect(stored()?.dishes).toHaveLength(100);
}, 60_000);
