/**
 * Bills saved before people had numbers of shares. The texts, and what the page showed for them,
 * were taken from the version before that change. They must stay as they are.
 */
import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { App } from "../../App";

const KEY = "bill-splitter.bill";

beforeEach(() => localStorage.clear());

const people = (names: string[]) => names.map((name, i) => ({ id: i + 1, name }));
const seven = ["Asha", "Ravi", "Meena", "Imran", "Divya", "Karan", "Neha"];
const twenty = Array.from({ length: 20 }, (_, i) => `Friend ${i + 1}`);

/** 100 dishes, four kinds taken in turn, so that the list is short to write down. */
const kinds = [
  { name: "Thali", price: 45001, who: [1, 2, 3] },
  { name: "Naan", price: 9999, who: [4, 5, 6, 7, 8, 9, 10] },
  { name: "Lassi", price: 12345, who: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20] },
  { name: "Dosa", price: 18007, who: [20] },
];

function open(text: string) {
  localStorage.setItem(KEY, text);
  render(<App />);
  expect(screen.queryByText(/could not be read/i)).toBeNull();
  expect(localStorage.getItem(KEY)).toBe(text);
  const section = (name: RegExp) => screen.getByRole("heading", { name }).closest("section")!;
  const lines = (name: RegExp) =>
    within(section(name)).queryAllByRole("listitem").map((line) => line.textContent);
  return {
    people: lines(/^People/).length,
    dishes: lines(/^Dishes/),
    rates: [/^Tax \(%\)/, /^Tip \(%\)/].map((label) => (screen.getByLabelText(label) as HTMLInputElement).value),
    result: section(/who pays what/i).textContent,
  };
}

test("one dish for two people", () => {
  const text = JSON.stringify({
    people: people(["Asha", "Ravi"]),
    dishes: [{ name: "Paneer", price: 30000, who: [1, 2] }],
    tax: 0,
    tip: 0,
  });
  expect(open(text)).toMatchInlineSnapshot(`
    {
      "dishes": [
        "PaneerAsha, Ravi₹300.00",
      ],
      "people": 2,
      "rates": [
        "0",
        "0",
      ],
      "result": "Who pays whatAsha₹150.00Ravi₹150.00Food₹300.00Tax₹0.00Tip₹0.00Total₹300.00",
    }
  `);
});

test("tax and tip with leftover paise", () => {
  const text = JSON.stringify({
    people: people(["Asha", "Ravi", "Meena"]),
    dishes: [{ name: "Thali", price: 10000, who: [1, 2, 3] }],
    tax: 525,
    tip: 1000,
  });
  expect(open(text)).toMatchInlineSnapshot(`
    {
      "dishes": [
        "ThaliAsha, Ravi, Meena₹100.00",
      ],
      "people": 3,
      "rates": [
        "5.25",
        "10",
      ],
      "result": "Who pays whatAsha₹38.42Ravi₹38.42Meena₹38.41Food₹100.00Tax₹5.25Tip₹10.00Total₹115.25",
    }
  `);
});

test("a dish that all of 7 people share", () => {
  const text = JSON.stringify({
    people: people(seven),
    dishes: [{ name: "Biryani", price: 62000, who: [1, 2, 3, 4, 5, 6, 7] }],
    tax: 500,
    tip: 0,
  });
  expect(open(text)).toMatchInlineSnapshot(`
    {
      "dishes": [
        "BiryaniAll 7 people₹620.00",
      ],
      "people": 7,
      "rates": [
        "5",
        "0",
      ],
      "result": "Who pays whatAsha₹93.00Ravi₹93.00Meena₹93.00Imran₹93.00Divya₹93.00Karan₹93.00Neha₹93.00Food₹620.00Tax₹31.00Tip₹0.00Total₹651.00",
    }
  `);
});

test("a dish with nobody ticked", () => {
  const text = JSON.stringify({
    people: people(["Asha"]),
    dishes: [{ name: "Kulfi", price: 8000, who: [] }],
    tax: 500,
    tip: 500,
  });
  expect(open(text)).toMatchInlineSnapshot(`
    {
      "dishes": [
        "KulfiNobody ticked₹80.00",
      ],
      "people": 1,
      "rates": [
        "5",
        "5",
      ],
      "result": "Who pays whatNobody is ticked for Kulfi. Tick someone or remove the dish to see the shares.Food₹80.00Tax₹4.00Tip₹4.00Total₹88.00",
    }
  `);
});

test("20 people with 100 dishes", () => {
  const text = JSON.stringify({
    people: people(twenty),
    dishes: Array.from({ length: 100 }, (_, i) => kinds[i % 4]),
    tax: 500,
    tip: 750,
  });
  const shown = open(text);
  const list = shown.dishes;
  expect(list).toEqual(Array.from({ length: 100 }, (_, i) => list[i % 4]));
  expect({ ...shown, dishes: list.slice(0, 4) }).toMatchInlineSnapshot(`
    {
      "dishes": [
        "ThaliFriend 1, Friend 2, Friend 3₹450.01",
        "NaanFriend 4, Friend 5, Friend 6, Friend 7, Friend 8, Friend 9, Friend 10₹99.99",
        "LassiFriend 11, Friend 12, Friend 13, Friend 14, Friend 15, Friend 16, Friend 17, Friend 18, Friend 19, Friend 20₹123.45",
        "DosaFriend 20₹180.07",
      ],
      "people": 20,
      "rates": [
        "5",
        "7.5",
      ],
      "result": "Who pays whatFriend 1₹4,218.85Friend 2₹4,218.84Friend 3₹4,218.84Friend 4₹401.75Friend 5₹401.75Friend 6₹401.75Friend 7₹401.75Friend 8₹401.75Friend 9₹401.75Friend 10₹401.75Friend 11₹347.20Friend 12₹347.20Friend 13₹347.20Friend 14₹347.20Friend 15₹347.20Friend 16₹347.20Friend 17₹347.20Friend 18₹347.20Friend 19₹347.20Friend 20₹5,411.67Food₹21,338.00Tax₹1,066.90Tip₹1,600.35Total₹24,005.25",
    }
  `);
});
