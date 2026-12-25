import { test } from "vitest";
import { expectShares, expectTotals, freshBrowser, makeBill, openWith } from "../helpers";

freshBrowser();

test("[REQ-9.a] tax and tip are rounded each on its own, half a paisa going up", () => {
  openWith(makeBill(["Asha"], [["Mint", 0.1, [1]]], 5, 5));
  expectTotals({ food: "0.10", tax: "0.01", tip: "0.01", total: "0.12" });
  expectShares({ Asha: "0.12" });
});

test("[REQ-10.a] a share of a dish is not rounded before the final share", () => {
  openWith(makeBill(["Asha", "Ravi"], [["Mint", 0.01, [1, 2]], ["Clove", 0.01, [1, 2]]]));
  expectShares({ Asha: "0.01", Ravi: "0.01" });
});

test("[REQ-10.a] among equal losses the leftover paisa goes to the person added first", () => {
  openWith(makeBill(["Asha", "Ravi", "Meena"], [["Thali", 10, [1, 2, 3]], ["Mint", 0.01, [3]]]));
  expectShares({ Asha: "3.34", Ravi: "3.33", Meena: "3.34" });
});

test("[REQ-10.a] the largest bill adds up exactly", () => {
  const names = Array.from({ length: 20 }, (_, i) => `Friend${String.fromCharCode(65 + i)}`);
  const all = names.map((_, i) => i + 1);
  openWith(makeBill(names, Array.from({ length: 100 }, (_, i): [string, number, number[]] => [`Dish ${i + 1}`, 100000, all]), 100, 100));
  expectTotals({ food: "1,00,00,000.00", total: "3,00,00,000.00" });
  expectShares({ FriendA: "15,00,000.00", FriendT: "15,00,000.00" });
}, 30_000);
