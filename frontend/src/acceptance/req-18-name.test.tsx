import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import pageSource from "../../index.html?raw";
import { freshBrowser, open } from "./helpers";

freshBrowser();

test("[REQ-18.a] the heading and the browser tab read Bill Splitter", () => {
  open();
  expect(screen.getByRole("heading", { level: 1 }).textContent?.trim()).toBe("Bill Splitter");
  const page = new DOMParser().parseFromString(pageSource, "text/html");
  expect(document.title || page.title).toBe("Bill Splitter");
});

test("[REQ-18.b] an empty bill still shows the name at the top", () => {
  open();
  expect(screen.getByRole("heading", { level: 1, name: "Bill Splitter" })).toBeDefined();
});
