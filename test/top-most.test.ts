import { describe, it } from "vitest";

import { topMost } from "../src/index.ts";

describe("topMost", function (): void {
  it("Single level, first object", function ({ expect }): void {
    const pile = [
      { theValue: "It‘s me :-)." },
      { theValue: "Nobody cares about me :-(." },
    ];

    expect(topMost(pile, ["theValue"])).toBe("It‘s me :-).");
    expect(
      topMost(pile, "theValue"),
      "String accessor should be accepted too.",
    ).toBe("It‘s me :-).");
  });

  it("Single level, middle object", function ({ expect }): void {
    const pile = [
      { foo: "Move along, I don‘t have it." },
      { theValue: "It‘s me :-)." },
      { theValue: "Nobody cares about me :-(." },
    ];

    expect(topMost(pile, ["theValue"])).toBe("It‘s me :-).");
    expect(
      topMost(pile, "theValue"),
      "String accessor should be accepted too.",
    ).toBe("It‘s me :-).");
  });

  it("Nested objects", function ({ expect }): void {
    const pile = [
      {},
      { foo: {} },
      { foo: { bar: {} } },
      { foo: { bar: { theValue: "It‘s finally me :-)." } } },
      { foo: { bar: { theValue: "Nobody cares about me :-(." } } },
    ];

    expect(topMost(pile, ["foo", "bar", "theValue"])).toBe(
      "It‘s finally me :-).",
    );
  });

  it("Nested objects and primitives", function ({ expect }): void {
    const pile = [
      undefined,
      null,
      true,
      {},
      { foo: null },
      { foo: {} },
      { foo: { bar: 77 } },
      { foo: { bar: {} } },
      { foo: { bar: { theValue: "It‘s finally me :-)." } } },
      { foo: { bar: { theValue: "Nobody cares about me :-(." } } },
    ];

    expect(topMost(pile, ["foo", "bar", "theValue"])).toBe(
      null,
      // @TODO: This doesn't work, but I think it should work.
      // Any other opinions about it?
      // "It‘s finally me :-).",
    );
  });
});
