/**
 * How the acceptance tests use the page: by the labels and button names of the approved screens,
 * and by the saved entry that the design describes (05-data-model.md).
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, vi } from "vitest";
import { App } from "../App";

export const KEY = "bill-splitter.bill";

export type Bill = {
  people: { id: number; name: string }[];
  dishes: { name: string; price: number; who: number[]; shares?: Record<string, number> }[];
  tax: number;
  tip: number;
};

export let user = userEvent.setup();

/** Every test starts with an empty browser. */
export function freshBrowser() {
  beforeEach(() => {
    localStorage.clear();
    user = userEvent.setup();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });
}

export function makeBill(
  names: string[],
  dishes: [string, number, number[]][] = [],
  tax = 0,
  tip = 0,
): Bill {
  return {
    people: names.map((name, i) => ({ id: i + 1, name })),
    dishes: dishes.map(([name, rupees, who]) => ({ name, price: Math.round(rupees * 100), who })),
    tax: Math.round(tax * 100),
    tip: Math.round(tip * 100),
  };
}

/** Asha had a 200 dish alone, Asha and Ravi shared a 300 dish, tax 5, tip 10 (REQ-9.a). */
export const usualBill = () =>
  makeBill(["Asha", "Ravi"], [["Dosa", 200, [1]], ["Paneer", 300, [1, 2]]], 5, 10);

export const open = () => render(<App />);

export function openWith(bill: Bill) {
  localStorage.setItem(KEY, JSON.stringify(bill));
  return open();
}

export function reopen() {
  cleanup();
  return open();
}

export const stored = (): Bill | null => {
  const text = localStorage.getItem(KEY);
  return text === null ? null : (JSON.parse(text) as Bill);
};

export const pageText = () => document.body.textContent ?? "";

export function says(pattern: RegExp) {
  expect(pageText()).toMatch(pattern);
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });

export async function addPerson(name: string) {
  const field = screen.getByLabelText(/friend.s name/i);
  await user.clear(field);
  if (name !== "") await user.type(field, name);
  await user.click(button(/^add person$/i));
}

export const hasPerson = (name: string) => screen.queryByLabelText(`Remove ${name}`) !== null;

export const peopleCount = () => screen.queryAllByLabelText(/^Rename /).length;

export async function rename(from: string, to: string) {
  // After a refused name the field may still be open.
  const start = screen.queryByLabelText(`Rename ${from}`);
  if (start) await user.click(start);
  const field = screen.getByLabelText(new RegExp(`new name for ${from}`, "i"));
  await user.clear(field);
  if (to !== "") await user.type(field, to);
  await user.click(button(/^save name$/i));
}

/** Waits a moment first: the design ignores a "Remove" tap right after another removal. */
export async function remove(name: string) {
  await new Promise((done) => setTimeout(done, 350));
  await user.click(screen.getByLabelText(`Remove ${name}`));
}

export const dialog = () => screen.getByRole("dialog");

export async function openNewDish() {
  await user.click(button(/^add dish$/i));
}

export async function openDish(name: string) {
  await user.click(screen.getByLabelText(`Change ${name}`));
}

/** Ticks exactly these people in the open dish form. */
export async function tickExactly(names: string[]) {
  const form = within(dialog());
  for (const person of stored()?.people.map((p) => p.name) ?? names) {
    const box =
      form.queryByRole("checkbox", { name: person }) ?? form.getByRole("button", { name: person });
    const ticked =
      box instanceof HTMLInputElement ? box.checked : box.getAttribute("aria-pressed") === "true";
    if (ticked !== names.includes(person)) await user.click(box);
  }
}

export async function fillDish(name: string | null, price: string | null) {
  const form = within(dialog());
  if (name !== null) {
    const field = form.getByLabelText(/dish name/i);
    await user.clear(field);
    if (name !== "") await user.type(field, name);
  }
  if (price !== null) {
    const field = form.getByLabelText(/^price/i);
    await user.clear(field);
    if (price !== "") await user.type(field, price);
  }
}

export async function saveDish() {
  await user.click(within(dialog()).getByRole("button", { name: /^save dish$/i }));
}

export async function cancelDialog() {
  await user.click(within(dialog()).getByRole("button", { name: /^cancel$/i }));
}

export async function addDish(name: string, price: string, who: string[]) {
  await openNewDish();
  await fillDish(name, price);
  await tickExactly(who);
  await saveDish();
}

export const hasDish = (name: string) => screen.queryByLabelText(`Change ${name}`) !== null;

export const dishCount = () => screen.queryAllByLabelText(/^Change /).length;

/** The text of a dish's line in the list: the smallest block around its button that has a price. */
export function dishLine(name: string) {
  let at: HTMLElement | null = screen.getByLabelText(`Change ${name}`);
  while (at && !at.textContent?.includes("₹")) at = at.parentElement;
  return at?.textContent ?? "";
}

export const rateField = (which: "Tax" | "Tip") =>
  screen.getByLabelText(new RegExp(`^${which} \\(%\\)`, "i")) as HTMLInputElement;

/** Types a percent and leaves the field. */
export async function setRate(which: "Tax" | "Tip", value: string) {
  const field = rateField(which);
  await user.clear(field);
  if (value !== "") await user.type(field, value);
  await user.tab();
}

export async function clearBill() {
  await user.click(button(/^clear$/i));
  await user.click(within(dialog()).getByRole("button", { name: /yes.*clear/i }));
}

/** The "Who pays what" block, with the shares and the totals. */
export function result() {
  let at: HTMLElement | null = screen.getByRole("heading", { name: /who pays what/i });
  while (at && !/Total[^₹]*₹/.test(at.textContent ?? "")) at = at.parentElement;
  return at?.textContent ?? "";
}

const exactly = (amount: string) => `₹${amount.replace(/\./g, "\\.")}(?!\\d)`;

export function expectShares(shares: Record<string, string>) {
  const text = result();
  for (const [name, amount] of Object.entries(shares)) {
    expect(text).toMatch(new RegExp(`${name}[^₹]*${exactly(amount)}`));
  }
}

export function expectTotals(totals: { food?: string; tax?: string; tip?: string; total?: string }) {
  const text = result();
  const labels = { food: "Food", tax: "Tax", tip: "Tip", total: "Total" } as const;
  for (const [key, amount] of Object.entries(totals)) {
    expect(text).toMatch(new RegExp(`${labels[key as keyof typeof labels]}[^₹]*${exactly(amount)}`));
  }
}

export function expectNoShares(names: string[]) {
  const text = result();
  for (const name of names) expect(text).not.toContain(name);
}

/** A bill with one dish on which people have numbers of shares, by person id (05-data-model.md). */
export function withShares(bill: Bill, at: number, shares: Record<string, number>): Bill {
  return { ...bill, dishes: bill.dishes.map((dish, i) => (i === at ? { ...dish, shares } : dish)) };
}

/** The number field of a ticked person in the open dish form. */
export const sharesField = (name: string) =>
  within(dialog()).getByLabelText(`Shares for ${name}`) as HTMLInputElement;

export async function typeShares(name: string, value: string) {
  const field = sharesField(name);
  await user.clear(field);
  if (value !== "") await user.type(field, value);
}

/** A person's button on the dish form: a tap ticks or unticks. */
export async function tap(name: string) {
  await user.click(within(dialog()).getByRole("button", { name }));
}

/** The saved number of a person on a dish. A dish keeps no number for somebody who has 1. */
export const savedShare = (at: number, id: number) => stored()?.dishes[at]?.shares?.[id] ?? 1;
