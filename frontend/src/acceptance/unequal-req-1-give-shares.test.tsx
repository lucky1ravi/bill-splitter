import { expect, test } from "vitest";
import {
  KEY, addDish, cancelDialog, expectShares, freshBrowser, makeBill, openDish, openNewDish, openWith, fillDish, reopen,
  saveDish, savedShare, says, sharesField, stored, tickExactly, typeShares, withShares,
} from "./helpers";

freshBrowser();

const paneer = () => withShares(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]]), 0, { "1": 2 });

test("[REQ-1.a] numbers given on a new dish are still there after the page is reloaded", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await openNewDish();
  await fillDish("Paneer", "300");
  await tickExactly(["Asha", "Ravi"]);
  await typeShares("Asha", "2");
  await saveDish();
  reopen();
  await openDish("Paneer");
  expect(sharesField("Asha").value).toBe("2");
  expect(sharesField("Ravi").value).toBe("1");
}, 30_000);

test("[REQ-1.b] a changed number is dropped on Cancel", async () => {
  openWith(paneer());
  await openDish("Paneer");
  await typeShares("Asha", "3");
  await cancelDialog();
  expect(stored()).toEqual(paneer());
  expectShares({ Asha: "200.00", Ravi: "100.00" });
  await openDish("Paneer");
  expect(sharesField("Asha").value).toBe("2");
  expect(sharesField("Ravi").value).toBe("1");
}, 30_000);

test("[REQ-1.c] a number given on one dish does not change another dish", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await addDish("Dosa", "100", ["Asha", "Ravi"]);
  await addDish("Kulfi", "100", ["Asha", "Ravi"]);
  await openDish("Dosa");
  await typeShares("Asha", "2");
  await saveDish();
  await openDish("Kulfi");
  expect(sharesField("Asha").value).toBe("1");
  expect(sharesField("Ravi").value).toBe("1");
  expect(savedShare(1, 1)).toBe(1);
  expect(savedShare(1, 2)).toBe(1);
}, 30_000);

test("[REQ-1.d] numbers saved in a tab that is behind are dropped and the newer bill is shown", async () => {
  openWith(makeBill(["Asha", "Ravi"], [["Paneer", 300, [1, 2]]]));
  await openDish("Paneer");
  await typeShares("Asha", "2");
  // What another tab saves in the meantime.
  const newer = JSON.stringify(makeBill(["Asha", "Ravi"], [["Paneer", 500, [1, 2]]]));
  localStorage.setItem(KEY, newer);
  await saveDish();
  expect(localStorage.getItem(KEY)).toBe(newer);
  expectShares({ Asha: "250.00", Ravi: "250.00" });
  says(/(another|other) tab/i);
}, 30_000);
