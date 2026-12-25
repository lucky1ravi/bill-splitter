import { within } from "@testing-library/react";
import { expect, test } from "vitest";
import {
  KEY, dialog, dishCount, expectShares, freshBrowser, makeBill, openDish, openWith, peopleCount, reopen, saveDish,
  savedShare, says, sharesField, stored, typeShares,
} from "./helpers";

freshBrowser();

const bill = () => makeBill(["Asha", "Ravi"], [["Paneer", 210, [1, 2]]]);

/** A message of the form that says which numbers are allowed. The column title is not one. */
const refusal = () =>
  within(dialog())
    .queryAllByRole("alert")
    .filter((line) => /\b1\s*(to|and|-|–)\s*20\b/.test(line.textContent ?? ""));

test("[REQ-2.a] 1 and 20 are saved", async () => {
  openWith(bill());
  await openDish("Paneer");
  await typeShares("Asha", "1");
  await typeShares("Ravi", "20");
  await saveDish();
  expect(savedShare(0, 1)).toBe(1);
  expect(savedShare(0, 2)).toBe(20);
  expectShares({ Asha: "10.00", Ravi: "200.00" });
}, 30_000);

test("[REQ-2.b] 0, 21, 1.5, -1, letters and nothing are refused and the dish stays", async () => {
  openWith(bill());
  await openDish("Paneer");
  for (const wrong of ["0", "21", "1.5", "-1", "two", ""]) {
    await typeShares("Asha", wrong);
    await saveDish();
    expect(refusal(), `message for "${wrong}"`).not.toHaveLength(0);
    expect(sharesField("Asha").value).toBe(wrong);
    expect(stored(), `saved bill after "${wrong}"`).toEqual(bill());
  }
  expectShares({ Asha: "105.00", Ravi: "105.00" });
}, 30_000);

test("[REQ-2.b] saved numbers that are not allowed make the bill unreadable", () => {
  const bill = makeBill(["Asha", "Ravi"], [["Dosa", 200, [1, 2]]]);
  for (const shares of [{ "1": 0 }, { "1": 21 }, { "1": 1.5 }, { "1": "2" }, [2, 1], null]) {
    localStorage.setItem(KEY, JSON.stringify({ ...bill, dishes: [{ ...bill.dishes[0], shares }] }));
    reopen();
    expect(peopleCount(), JSON.stringify(shares)).toBe(0);
    expect(dishCount()).toBe(0);
    says(/(could not|couldn.t|can.t|cannot|can not) (be )?read/i);
  }
});
