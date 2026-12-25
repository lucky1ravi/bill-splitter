import { test } from "vitest";
import { expectShares, expectTotals, freshBrowser, makeBill, openWith } from "./helpers";

freshBrowser();

test("[REQ-10.a] 100 shared by three gives 33.34, 33.33 and 33.33", () => {
  openWith(makeBill(["Asha", "Ravi", "Meena"], [["Thali", 100, [1, 2, 3]]]));
  expectShares({ Asha: "33.34", Ravi: "33.33", Meena: "33.33" });
  expectTotals({ total: "100.00" });
});

test("[REQ-10.b] the leftover paisa goes to who lost most in rounding, not to who was added first", () => {
  openWith(makeBill(["Ravi", "Asha"], [["Sweet", 0.2, [1]], ["Mint", 0.1, [2]]], 5));
  expectTotals({ total: "0.32" });
  expectShares({ Ravi: "0.21", Asha: "0.11" });
});

test("[REQ-10.c] 0.02 shared by three gives a paisa to the first two added", () => {
  openWith(makeBill(["Asha", "Ravi", "Meena"], [["Mint", 0.02, [1, 2, 3]]]));
  expectShares({ Asha: "0.01", Ravi: "0.01", Meena: "0.00" });
});
