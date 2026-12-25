import { expect, test } from "vitest";
import {
  expectNoShares, expectShares, freshBrowser, hasDish, hasPerson, makeBill, openWith, remove, stored,
} from "./helpers";

freshBrowser();

test("[REQ-3.a] removing one of two sharers leaves the whole dish to the other", async () => {
  openWith(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]]));
  await remove("Ravi");
  expect(hasPerson("Ravi")).toBe(false);
  expectShares({ Asha: "300.00" });
});

test("[REQ-3.b] removing the only sharer keeps the dish with nobody ticked and hides the shares", async () => {
  openWith(makeBill(["Asha", "Ravi"], [["Dosa", 200, [1]], ["Lassi", 120, [2]]]));
  await remove("Ravi");
  expect(hasDish("Lassi")).toBe(true);
  expect(stored()?.dishes[1]?.who).toEqual([]);
  expectNoShares(["Asha", "Ravi"]);
});
