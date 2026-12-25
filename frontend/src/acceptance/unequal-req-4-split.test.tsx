import { expect, test } from "vitest";
import {
  expectShares, expectTotals, freshBrowser, makeBill, openWith, remove, stored, withShares,
} from "./helpers";

freshBrowser();

test("[REQ-4.a] a dish split 2 to 1, with tax and tip following the food", () => {
  openWith(withShares(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]], 10, 5), 0, { "1": 2 }));
  expectShares({ Asha: "230.00", Ravi: "115.00" });
  expectTotals({ total: "345.00" });
});

test("[REQ-4.b] 100.00 split 2 to 1 adds up to 100.00", () => {
  openWith(withShares(makeBill(["Asha", "Ravi"], [["Paneer", 100, [1, 2]]]), 0, { "1": 2 }));
  expectShares({ Asha: "66.67", Ravi: "33.33" });
  expectTotals({ total: "100.00" });
});

test("[REQ-4.c] a tie for the leftover paisa goes to the person added first", () => {
  openWith(withShares(makeBill(["Asha", "Ravi"], [["Mint", 0.02, [1, 2]]]), 0, { "1": 3 }));
  expectShares({ Asha: "0.02", Ravi: "0.00" });
});

test("[REQ-4.d] 5 shares each give the same amounts as 1 each", () => {
  openWith(withShares(makeBill(["Asha", "Ravi"], [["Paneer", 100.01, [1, 2]]], 5, 10), 0, { "1": 5, "2": 5 }));
  // Food 100.01, tax 5.00, tip 10.00: 115.01 in two, the odd paisa to Asha.
  expectShares({ Asha: "57.51", Ravi: "57.50" });
});

test("[REQ-4.e] removing a person leaves the numbers of the others", async () => {
  openWith(withShares(makeBill(["Asha", "Ravi", "Meena"], [["Paneer", 400, [1, 2, 3]]]), 0, { "1": 2 }));
  await remove("Meena");
  expectShares({ Asha: "266.67", Ravi: "133.33" });
});

test("[REQ-4.e] the number of a removed person is erased from every dish", async () => {
  let bill = makeBill(["Asha", "Ravi", "Meena"], [["Dosa", 90, [1, 3]], ["Idli", 90, [2, 3]]]);
  bill = withShares(bill, 0, { "3": 2 });
  bill = withShares(bill, 1, { "2": 4, "3": 5 });
  openWith(bill);
  await remove("Meena");
  expect(stored()?.dishes[0]?.shares?.["3"]).toBeUndefined();
  expect(stored()?.dishes[1]?.shares).toEqual({ "2": 4 });
});
