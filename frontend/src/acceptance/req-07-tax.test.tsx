import { expect, test } from "vitest";
import { expectTotals, freshBrowser, makeBill, openWith, says, setRate, stored } from "./helpers";

freshBrowser();

const bill = (tax = 0) => makeBill(["Asha"], [["Thali", 500, [1]]], tax);

test("[REQ-7.a] tax of 5 percent on 500 shows 25.00", async () => {
  openWith(bill());
  await setRate("Tax", "5");
  expectTotals({ tax: "25.00", total: "525.00" });
});

test("[REQ-7.b] a tax value out of range or with letters is refused and tax stays 5", async () => {
  openWith(bill(5));
  for (const entry of ["-1", "101", "5.125", "abc"]) {
    await setRate("Tax", entry);
    says(/0 to 100|between 0 and 100|2 decimals|two decimals/i);
    expectTotals({ tax: "25.00", total: "525.00" });
    expect(stored()?.tax, `entry "${entry}"`).toBe(500);
  }
});
