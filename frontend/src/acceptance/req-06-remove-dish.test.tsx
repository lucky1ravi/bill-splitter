import { expect, test } from "vitest";
import {
  expectNoShares, expectShares, expectTotals, freshBrowser, hasDish, makeBill, openWith, remove, says,
} from "./helpers";

freshBrowser();

test("[REQ-6.a] a removed dish is gone and only the other one is counted", async () => {
  openWith(makeBill(["Asha", "Ravi"], [["Dosa", 200, [1]], ["Paneer", 300, [1, 2]]]));
  await remove("Dosa");
  expect(hasDish("Dosa")).toBe(false);
  expectShares({ Asha: "150.00", Ravi: "150.00" });
  expectTotals({ food: "300.00", total: "300.00" });
});

test("[REQ-6.b] after the last dish is removed no shares are shown and the page asks for a dish", async () => {
  openWith(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]]));
  await remove("Paneer");
  expectNoShares(["Asha", "Ravi"]);
  says(/add (a |some |at least one )?dish(es)? to|add a dish to see/i);
});
