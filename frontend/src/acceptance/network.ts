/** Watches every way a page can send something from a script. */
import { vi } from "vitest";

export function watchNetwork() {
  const calls: string[] = [];
  const note = (how: string) => calls.push(how);
  vi.stubGlobal("fetch", (...args: unknown[]) => {
    note(`fetch ${String(args[0])}`);
    return Promise.reject(new TypeError("offline"));
  });
  vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(() => {
    note("XMLHttpRequest");
  });
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    value: (url: string) => {
      note(`sendBeacon ${url}`);
      return false;
    },
  });
  for (const name of ["WebSocket", "EventSource", "Image"]) {
    vi.stubGlobal(
      name,
      class {
        constructor() {
          note(name);
        }
        close() {}
        send() {}
      },
    );
  }
  return calls;
}
