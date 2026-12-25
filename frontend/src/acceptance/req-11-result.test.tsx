import { test } from "vitest";
import {
  addDish, addPerson, expectNoShares, expectShares, expectTotals, freshBrowser, open, says, setRate,
} from "./helpers";

freshBrowser();

test("[REQ-11.a] a bill entered by hand shows each share and the food, tax, tip and total", async () => {
  open();
  await addPerson("Asha");
  await addPerson("Ravi");
  await addDish("Dosa", "200", ["Asha"]);
  await addDish("Paneer", "300", ["Asha", "Ravi"]);
  await setRate("Tax", "5");
  await setRate("Tip", "10");
  expectShares({ Asha: "402.50", Ravi: "172.50" });
  expectTotals({ food: "500.00", tax: "25.00", tip: "50.00", total: "575.00" });
}, 30_000);

test("[REQ-11.b] an empty bill shows no shares and says to add people and dishes", () => {
  open();
  says(/add (some |your )?(people|friends)( and | and some )dishes/i);
  expectNoShares(["Asha"]);
});
