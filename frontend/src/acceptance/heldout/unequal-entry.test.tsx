import { expect, test } from "vitest";
import {
  dishLine, expectShares, fillDish, freshBrowser, makeBill, openNewDish, openWith, saveDish, savedShare, sharesField,
  stored, tap, typeShares,
} from "../helpers";

freshBrowser();

test("[REQ-2.b] on a new dish, 100, 1.0, +2 and 2e1 are refused as typed", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await openNewDish();
  await fillDish("Kulfi", "50");
  await tap("Asha");
  await tap("Ravi");
  for (const wrong of ["100", "1.0", "+2", "2e1"]) {
    await typeShares("Ravi", wrong);
    await saveDish();
    expect(sharesField("Ravi").value).toBe(wrong);
    expect(stored()?.dishes).toEqual([]);
  }
}, 30_000);

test("[REQ-3.b] on a new dish, a typed number is forgotten by unticking", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await openNewDish();
  await fillDish("Kulfi", "90");
  await tap("Ravi");
  await tap("Asha");
  await typeShares("Ravi", "25");
  await tap("Ravi");
  await tap("Ravi");
  expect(sharesField("Ravi").value).toBe("1");
  await typeShares("Asha", "2");
  await saveDish();
  expect(savedShare(0, 1)).toBe(2);
  expect(savedShare(0, 2)).toBe(1);
  expect(dishLine("Kulfi")).toContain("Asha ×2, Ravi ×1");
  expectShares({ Asha: "60.00", Ravi: "30.00" });
}, 30_000);
