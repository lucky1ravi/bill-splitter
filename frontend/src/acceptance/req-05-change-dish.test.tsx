import { expect, test } from "vitest";
import {
  cancelDialog, expectShares, expectTotals, fillDish, freshBrowser, makeBill, openDish, openWith, saveDish, says,
  stored, tickExactly,
} from "./helpers";

freshBrowser();

const bill = () => makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]]);

test("[REQ-5.a] a changed price shows in the shares and totals", async () => {
  openWith(bill());
  await openDish("Paneer");
  await fillDish(null, "400");
  await saveDish();
  expectShares({ Asha: "200.00", Ravi: "200.00" });
  expectTotals({ food: "400.00", total: "400.00" });
});

test("[REQ-5.b] a price of 0 or nobody ticked leaves the dish as it was and says why", async () => {
  openWith(bill());
  await openDish("Paneer");
  await fillDish(null, "0");
  await saveDish();
  says(/0\.01|2 decimals|two decimals|valid price|enter a price/i);
  expect(stored()?.dishes).toEqual(bill().dishes);
  await cancelDialog();
  await openDish("Paneer");
  await tickExactly([]);
  await saveDish();
  says(/who shared it\?|at least one|tick (someone|somebody|a person)/i);
  expect(stored()?.dishes).toEqual(bill().dishes);
  await cancelDialog();
  expectShares({ Asha: "150.00", Ravi: "150.00" });
});
