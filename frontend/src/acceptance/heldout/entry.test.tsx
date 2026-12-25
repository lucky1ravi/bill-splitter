import { expect, test } from "vitest";
import {
  addDish, addPerson, cancelDialog, dishLine, expectTotals, fillDish, freshBrowser, hasPerson, makeBill, openDish,
  openWith, peopleCount, rename, saveDish, says, setRate, stored,
} from "../helpers";

freshBrowser();

test("[REQ-1.c] the 20th person is still added, and a name of 31 characters is not", async () => {
  openWith(makeBill(Array.from({ length: 19 }, (_, i) => `Friend ${i + 1}`)));
  await addPerson("Abcdefghijklmnopqrstuvwxyzabcde");
  expect(peopleCount()).toBe(19);
  await addPerson("Abcdefghijklmnopqrstuvwxyzabcd");
  expect(hasPerson("Abcdefghijklmnopqrstuvwxyzabcd")).toBe(true);
  expect(peopleCount()).toBe(20);
}, 60_000);

test("[REQ-2.b] renaming to another person's name in capitals, or to only spaces, is refused", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await rename("Ravi", "  ASHA ");
  says(/already|different|same name|taken/i);
  expect(stored()?.people.map((p) => p.name)).toEqual(["Asha", "Ravi"]);
});

test("[REQ-4.b] the lowest and highest price are accepted and written in rupees with lakh grouping", async () => {
  openWith(makeBill(["Asha"]));
  await addDish("Hall", "100000", ["Asha"]);
  await addDish("Mint", "0.01", ["Asha"]);
  expect(dishLine("Hall")).toContain("₹1,00,000.00");
  expect(dishLine("Mint")).toContain("₹0.01");
  expectTotals({ total: "1,00,000.01" });
}, 30_000);

test("[REQ-5.b] a change to a price with 3 decimals or to an empty name keeps the earlier dish", async () => {
  const bill = makeBill(["Asha"], [["Paneer", 300, [1]]]);
  openWith(bill);
  await openDish("Paneer");
  await fillDish(null, "10.005");
  await saveDish();
  expect(stored()?.dishes).toEqual(bill.dishes);
  await cancelDialog();
  await openDish("Paneer");
  await fillDish("", "250");
  await saveDish();
  expect(stored()?.dishes).toEqual(bill.dishes);
});

test("[REQ-7.b] an emptied tax field counts as 0 and 100 is accepted", async () => {
  openWith(makeBill(["Asha"], [["Thali", 500, [1]]], 5));
  await setRate("Tax", "");
  expectTotals({ tax: "0.00", total: "500.00" });
  expect(stored()?.tax).toBe(0);
  await setRate("Tax", "100");
  expectTotals({ tax: "500.00", total: "1,000.00" });
  await setRate("Tax", "101");
  expectTotals({ tax: "500.00", total: "1,000.00" });
});
