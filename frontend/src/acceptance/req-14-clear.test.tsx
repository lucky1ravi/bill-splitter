import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import {
  KEY, addPerson, cancelDialog, clearBill, dialog, dishCount, expectShares, freshBrowser, openWith, peopleCount,
  rateField, reopen, says, stored, usualBill, user,
} from "./helpers";

freshBrowser();

function expectEmptyPage() {
  expect(peopleCount()).toBe(0);
  expect(dishCount()).toBe(0);
  expect(rateField("Tax").value).toMatch(/^0?$/);
  expect(rateField("Tip").value).toMatch(/^0?$/);
}

test("[REQ-14.a] Clear and confirm erases everything, also after reopening", async () => {
  openWith(usualBill());
  await clearBill();
  expectEmptyPage();
  reopen();
  expectEmptyPage();
  expect(localStorage.getItem(KEY) ?? "").not.toMatch(/Asha|Ravi|Dosa|Paneer/);
});

test("[REQ-14.b] Clear and cancel changes nothing", async () => {
  openWith(usualBill());
  await user.click(screen.getByRole("button", { name: /^clear$/i }));
  expect(within(dialog()).getByRole("button", { name: /yes.*clear/i })).toBeDefined();
  await cancelDialog();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(stored()).toEqual(usualBill());
  expectShares({ Asha: "402.50", Ravi: "172.50" });
});

test("[REQ-14.c] after a clear in another tab, a change shows the empty bill and nothing returns", async () => {
  openWith(usualBill());
  // What another tab does when the bill is cleared there.
  localStorage.removeItem(KEY);
  await addPerson("Meena");
  expectEmptyPage();
  says(/cleared in (another|the other) tab|(another|other) tab[^.]{0,40}cleared/i);
  expect(localStorage.getItem(KEY) ?? "").not.toMatch(/Asha|Ravi|Dosa|Paneer|Meena/);
  reopen();
  expectEmptyPage();
});
