import { describe, it } from "vitest";

import { Activator } from "../src/index.ts";

describe("Activator", function (): void {
  it("keeps event listeners isolated between instances", function ({
    expect,
  }): void {
    const first = new Activator(document.createElement("div"));
    const second = new Activator(document.createElement("div"));
    let firstCalls = 0;
    let secondCalls = 0;

    try {
      first.on("test", () => {
        firstCalls += 1;
      });
      second.on("test", () => {
        secondCalls += 1;
      });

      first.emit("test");
      expect(firstCalls).toBe(1);
      expect(secondCalls).toBe(0);

      second.emit("test");
      expect(firstCalls).toBe(1);
      expect(secondCalls).toBe(1);

      first.off("test");
      second.emit("test");
      expect(firstCalls).toBe(1);
      expect(secondCalls).toBe(2);
    } finally {
      first.destroy();
      second.destroy();
    }
  });
});
