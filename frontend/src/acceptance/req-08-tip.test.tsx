import { expect, test } from "vitest";
import { expectTotals, freshBrowser, makeBill, openWith, says, setRate, stored } from "./helpers";

freshBrowser();

const bill = (tip = 0) => makeBill(["Asha"], [["Thali", 500, [1]]], 0, tip);

test("[REQ-8.a] a tip of 10 percent on 500 shows 50.00", async () => {
  openWith(bill());
  await setRate("Tip", "10");
  expectTotals({ tip: "50.00", total: "550.00" });
});

test("[REQ-8.b] a tip value out of range or with letters is refused and the tip stays 10", async () => {
  openWith(bill(10));
  for (const entry of ["-1", "101", "10.125", "abc"]) {
    await setRate("Tip", entry);
    says(/0 to 100|between 0 and 100|2 decimals|two decimals/i);
    expectTotals({ tip: "50.00", total: "550.00" });
    expect(stored()?.tip, `entry "${entry}"`).toBe(1000);
  }
});
