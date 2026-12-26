import { describe, it } from "vitest";

import { copyArray } from "../src/index.ts";

describe("copyArray", function (): void {
  it("number[]", function ({ expect }): void {
    const original = Object.freeze([-77, 14, 78]);
    const copied = copyArray(original);

    expect(copied).toStrictEqual(original);
    expect(copied).not.toBe(original);
  });

  it("object[]", function ({ expect }): void {
    const original = Object.freeze([
      Object.freeze({ hi: ":-)" }),
      Object.freeze({ bye: ":-(" }),
    ]);
    const copied = copyArray(original);

    expect(copied).not.toBe(original);
    expect(copied[0]).toBe(original[0]);
    expect(copied[1]).toBe(original[1]);
  });
});
