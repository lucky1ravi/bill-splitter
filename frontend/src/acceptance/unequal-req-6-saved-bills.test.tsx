import { expect, test } from "vitest";
import {
  KEY, dishLine, expectShares, expectTotals, freshBrowser, open, openDish, pageText, rateField, reopen, saveDish,
  sharesField, savedShare, typeShares,
} from "./helpers";

freshBrowser();

/** The text exactly as the version before this change saves it. */
const OLD =
  '{"people":[{"id":1,"name":"Asha"},{"id":2,"name":"Ravi"},{"id":3,"name":"Meena"}],' +
  '"dishes":[{"name":"Paneer","price":30000,"who":[1,2]},{"name":"Thali","price":10000,"who":[1,2,3]},' +
  '{"name":"Lassi","price":12000,"who":[3]}],"tax":500,"tip":0}';

function openOld() {
  localStorage.setItem(KEY, OLD);
  open();
}

test("[REQ-6.a] a bill saved before the change opens with the same people, dishes, rates and amounts", () => {
  openOld();
  expect(dishLine("Paneer")).toContain("Asha, Ravi");
  expect(dishLine("Paneer")).toContain("₹300.00");
  expect(dishLine("Thali")).toContain("Asha, Ravi, Meena");
  expect(dishLine("Lassi")).toContain("₹120.00");
  expect(rateField("Tax").value).toBe("5");
  expect(rateField("Tip").value).toBe("0");
  // Food 520.00, tax 26.00. Asha and Ravi ate 183 1/3 each, Meena 153 1/3.
  expectShares({ Asha: "192.50", Ravi: "192.50", Meena: "161.00" });
  expectTotals({ food: "520.00", tax: "26.00", total: "546.00" });
  expect(pageText()).not.toMatch(/could not be read/i);
  expect(localStorage.getItem(KEY)).toBe(OLD);
});

test("[REQ-6.b] on a dish of an old bill every ticked person has 1 share", async () => {
  openOld();
  await openDish("Thali");
  for (const name of ["Asha", "Ravi", "Meena"]) expect(sharesField(name).value).toBe("1");
});

test("[REQ-6.c] a number added to an old bill is kept and the other dishes stay equal", async () => {
  openOld();
  await openDish("Paneer");
  await typeShares("Asha", "2");
  await saveDish();
  reopen();
  await openDish("Paneer");
  expect(sharesField("Asha").value).toBe("2");
  expect(savedShare(1, 1)).toBe(1);
  expect(savedShare(2, 3)).toBe(1);
  // Food: Asha 233 1/3, Ravi 133 1/3, Meena 153 1/3; tax 5%.
  expectShares({ Asha: "245.00", Ravi: "140.00", Meena: "161.00" });
}, 30_000);
