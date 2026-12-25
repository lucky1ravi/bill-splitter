import { expect, test } from "vitest";
import {
  dishLine, expectShares, expectTotals, freshBrowser, makeBill, openWith, withShares,
} from "../helpers";

freshBrowser();

test("[REQ-4.a] several dishes with different sums of numbers, with tax and tip", () => {
  let bill = makeBill(["Asha", "Ravi", "Meena"], [["Feast", 230, [1, 2]], ["Thali", 100, [1, 3]]], 5, 10);
  bill = withShares(bill, 0, { "1": 20, "2": 3 });
  bill = withShares(bill, 1, { "3": 3 });
  openWith(bill);
  expectShares({ Asha: "258.75", Ravi: "34.50", Meena: "86.25" });
  expectTotals({ total: "379.50" });
});

test("[REQ-4.b] parts of single dishes are not rounded before they are added", () => {
  let bill = makeBill(["Asha", "Ravi"], [["Dosa", 1, [1, 2]], ["Idli", 1, [1, 2]], ["Vada", 1, [1, 2]]]);
  for (const at of [0, 1, 2]) bill = withShares(bill, at, { "2": 2 });
  openWith(bill);
  expectShares({ Asha: "1.00", Ravi: "2.00" });
});

test("[REQ-5.a] names stand in the order of the people, and only ticked people count", () => {
  let bill = makeBill(["Asha", "Ravi", "Meena"], [["Dosa", 90, [2, 1]], ["Idli", 90, [1, 2]]]);
  bill = withShares(bill, 0, { "2": 3 });
  // A tab with the old page can leave a number behind for a person it removed from a dish.
  bill = withShares(bill, 1, { "3": 7 });
  openWith(bill);
  expect(dishLine("Dosa")).toContain("Asha ×1, Ravi ×3");
  expect(dishLine("Idli")).toContain("Asha, Ravi");
  expect(dishLine("Idli")).not.toContain("×");
});
