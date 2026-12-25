import { expect, test, vi } from "vitest";
import {
  KEY, addDish, addPerson, expectShares, freshBrowser, hasDish, hasPerson, makeBill, open, openWith, peopleCount,
  rateField, reopen, says, setRate,
} from "./helpers";

freshBrowser();

test("[REQ-13.a] the bill is still there after the page is closed and opened again", async () => {
  open();
  await addPerson("Asha");
  await addDish("Dosa", "200", ["Asha"]);
  await setRate("Tax", "5");
  await setRate("Tip", "10");
  reopen();
  expect(hasPerson("Asha")).toBe(true);
  expect(hasDish("Dosa")).toBe(true);
  expect(rateField("Tax").value).toBe("5");
  expect(rateField("Tip").value).toBe("10");
  expectShares({ Asha: "230.00" });
}, 30_000);

test("[REQ-13.b] when the browser refuses to save, the person is listed and the page warns", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  open();
  await addPerson("Asha");
  expect(hasPerson("Asha")).toBe(true);
  says(/not be kept|not be saved|won.t be (kept|saved)|can.?.?t (be )?(save|keep)|cannot (be )?(save|keep)|could not (be )?(save|keep)/i);
});

test("[REQ-13.c] saved data that can't be read gives an empty bill and a message", () => {
  localStorage.setItem(KEY, "{not a bill");
  open();
  expect(peopleCount()).toBe(0);
  says(/(could not|couldn.t|can.t|cannot|can not) (be )?read/i);
});

test("[REQ-13.d] a change in a tab that is behind is dropped and the newer bill is shown", async () => {
  openWith(makeBill([]));
  // What another tab saves when "Asha" is added there.
  const newer = JSON.stringify(makeBill(["Asha"]));
  localStorage.setItem(KEY, newer);
  await addPerson("Ravi");
  expect(hasPerson("Asha")).toBe(true);
  expect(hasPerson("Ravi")).toBe(false);
  says(/(another|other) tab/i);
  expect(localStorage.getItem(KEY)).toBe(newer);
});
