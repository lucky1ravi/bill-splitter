import { expect, test } from "vitest";
import {
  expectNoShares, expectShares, freshBrowser, makeBill, openDish, openWith, remove, result, saveDish, tickExactly,
} from "./helpers";

freshBrowser();

const held = () => makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]], ["Naan", 80, []]]);

test("[REQ-12.a] with a dish that nobody shared, no shares are shown and the dish is named", async () => {
  openWith(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1]], ["Naan", 80, [2]]]));
  await remove("Ravi");
  expectNoShares(["Asha", "Ravi"]);
  expect(result()).toContain("Naan");
});

test("[REQ-12.b] ticking someone for the dish brings the shares back", async () => {
  openWith(held());
  await openDish("Naan");
  await tickExactly(["Asha"]);
  await saveDish();
  expectShares({ Asha: "230.00", Ravi: "150.00" });
});

test("[REQ-12.b] removing the dish brings the shares back", async () => {
  openWith(held());
  await remove("Naan");
  expectShares({ Asha: "150.00", Ravi: "150.00" });
});
