import { expect, test } from "vitest";
import {
  expectShares, fillDish, freshBrowser, makeBill, openDish, openNewDish, openWith, saveDish, savedShare, sharesField,
  tap, tickExactly, withShares,
} from "./helpers";

freshBrowser();

test("[REQ-3.a] ticked people start at 1 and the dish is split equally", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await openNewDish();
  await fillDish("Paneer", "300");
  await tickExactly(["Asha", "Ravi"]);
  expect(sharesField("Asha").value).toBe("1");
  expect(sharesField("Ravi").value).toBe("1");
  await saveDish();
  expect(savedShare(0, 1)).toBe(1);
  expect(savedShare(0, 2)).toBe(1);
  expectShares({ Asha: "150.00", Ravi: "150.00" });
}, 30_000);

test("[REQ-3.b] a person who is unticked and ticked again is back at 1", async () => {
  openWith(withShares(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]]), 0, { "1": 2 }));
  await openDish("Paneer");
  expect(sharesField("Asha").value).toBe("2");
  await tap("Asha");
  await tap("Asha");
  expect(sharesField("Asha").value).toBe("1");
  await saveDish();
  expect(savedShare(0, 1)).toBe(1);
  expectShares({ Asha: "150.00", Ravi: "150.00" });
}, 30_000);
