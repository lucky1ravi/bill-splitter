import { expect, test } from "vitest";
import {
  dishLine, expectShares, freshBrowser, hasPerson, makeBill, openWith, rename, says, stored, usualBill,
} from "./helpers";

freshBrowser();

test("[REQ-2.a] a renamed person keeps their dishes and pays the same", async () => {
  openWith(usualBill());
  await rename("Asha", "Anu");
  expect(hasPerson("Anu")).toBe(true);
  expect(hasPerson("Asha")).toBe(false);
  expect(dishLine("Paneer")).toContain("Anu");
  expectShares({ Anu: "402.50", Ravi: "172.50" });
});

test("[REQ-2.b] renaming to a name already there, or to nothing, keeps the old name and says why", async () => {
  openWith(makeBill(["Asha", "Ravi"]));
  await rename("Ravi", "Asha");
  says(/already|different|same name|taken/i);
  expect(stored()?.people.map((p) => p.name)).toEqual(["Asha", "Ravi"]);
  await rename("Ravi", "");
  says(/enter a name|enter the name|type a name|needs? a name|name is required|empty/i);
  expect(stored()?.people.map((p) => p.name)).toEqual(["Asha", "Ravi"]);
});
