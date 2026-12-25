import { act } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import {
  addDish, addPerson, clearBill, expectShares, freshBrowser, hasDish, open, peopleCount, remove, setRate, stored,
} from "./helpers";
import { watchNetwork } from "./network";

freshBrowser();

function connection(online: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
  act(() => {
    window.dispatchEvent(new Event(online ? "online" : "offline"));
  });
}

test("[REQ-16.a] without a connection, adding, removing, working out shares and clearing still work", async () => {
  watchNetwork();
  open();
  connection(false);
  await addPerson("Asha");
  await addDish("Dosa", "200", ["Asha"]);
  await addDish("Naan", "50", ["Asha"]);
  await setRate("Tip", "10");
  await remove("Naan");
  expectShares({ Asha: "220.00" });
  await clearBill();
  expect(peopleCount()).toBe(0);
}, 30_000);

test("[REQ-16.b] a change made without a connection is still there when the connection returns", async () => {
  watchNetwork();
  open();
  await addPerson("Asha");
  connection(false);
  await addDish("Dosa", "200", ["Asha"]);
  connection(true);
  expect(hasDish("Dosa")).toBe(true);
  expectShares({ Asha: "200.00" });
  expect(stored()?.dishes).toHaveLength(1);
}, 30_000);
