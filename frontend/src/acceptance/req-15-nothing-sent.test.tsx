import { expect, test } from "vitest";
import {
  addDish, addPerson, clearBill, expectShares, freshBrowser, open, openWith, remove, rename, setRate, usualBill,
} from "./helpers";
import { watchNetwork } from "./network";

freshBrowser();

test("[REQ-15.a] entering, changing and clearing a bill makes no network request", async () => {
  const calls = watchNetwork();
  open();
  await addPerson("Asha");
  await addDish("Dosa", "200", ["Asha"]);
  await setRate("Tax", "5");
  await rename("Asha", "Anu");
  await remove("Dosa");
  await clearBill();
  expect(calls).toEqual([]);
  expect(document.cookie).toBe("");
  expect(window.location.search + window.location.hash).toBe("");
}, 30_000);

test("[REQ-15.b] opening a saved bill makes no network request", () => {
  const calls = watchNetwork();
  openWith(usualBill());
  expectShares({ Asha: "402.50" });
  expect(calls).toEqual([]);
  expect(window.location.search + window.location.hash).toBe("");
});
