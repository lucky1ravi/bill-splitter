import { expect, test } from "vitest";
import { addPerson, freshBrowser, hasPerson, makeBill, open, openWith, peopleCount, says, stored } from "./helpers";

freshBrowser();

test("[REQ-1.a] an added friend appears in the list of people", async () => {
  open();
  await addPerson("Asha");
  expect(hasPerson("Asha")).toBe(true);
  expect(peopleCount()).toBe(1);
});

test("[REQ-1.b] the same name in other capitals and spaces, or an empty name, is refused with a reason", async () => {
  open();
  await addPerson("Asha");
  await addPerson(" asha ");
  expect(peopleCount()).toBe(1);
  says(/already|different|same name|taken/i);
  await addPerson("");
  expect(peopleCount()).toBe(1);
  says(/enter a name|enter the name|type a name|needs? a name|name is required|empty/i);
  expect(stored()?.people.map((p) => p.name)).toEqual(["Asha"]);
});

test("[REQ-1.c] a 21st person is refused and the page says the limit is 20", async () => {
  openWith(makeBill(Array.from({ length: 20 }, (_, i) => `Friend ${i + 1}`)));
  await addPerson("Zoya");
  expect(hasPerson("Zoya")).toBe(false);
  expect(peopleCount()).toBe(20);
  says(/(up to|limit|at most|maximum)[^.]{0,20}\b20\b|\b20\b[^.]{0,20}(limit|maximum)/i);
  expect(stored()?.people).toHaveLength(20);
}, 30_000);
