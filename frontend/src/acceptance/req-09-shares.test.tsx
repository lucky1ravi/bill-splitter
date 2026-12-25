import { test } from "vitest";
import { expectShares, freshBrowser, makeBill, openWith, usualBill } from "./helpers";

freshBrowser();

test("[REQ-9.a] dishes are divided equally and tax and tip follow each person's food", () => {
  openWith(usualBill());
  expectShares({ Asha: "402.50", Ravi: "172.50" });
});

test("[REQ-9.b] a person ticked for no dish pays 0.00 and the others do not change", () => {
  openWith(makeBill(["Asha", "Ravi", "Meena"], [["Dosa", 200, [1]], ["Paneer", 300, [1, 2]]], 5, 10));
  expectShares({ Asha: "402.50", Ravi: "172.50", Meena: "0.00" });
});
