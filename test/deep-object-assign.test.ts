import { describe, it } from "vitest";

import { DELETE, deepObjectAssign } from "../src/index.ts";

// Symbols don't currently work in the library, they're either completely
// ignored or outright throw errors when tested.

// const SYMBOL_KEY = Symbol("key");
// const SYMBOL_ORIGINAL = Symbol("original");
// const SYMBOL_NEW = Symbol("new");

describe("deepObjectAssign", function (): void {
  it("should return empty object for empty inputs", function ({
    expect,
  }): void {
    expect(deepObjectAssign({})).toStrictEqual({});
    expect(deepObjectAssign({}, {})).toStrictEqual({});
    expect(deepObjectAssign({}, {}, {})).toStrictEqual({});
  });

  it("should merge simple objects", function ({ expect }): void {
    expect(
      deepObjectAssign({ zero: 0, two: 0 }, { one: 1, two: 2 }),
    ).toStrictEqual({
      zero: 0,
      one: 1,
      two: 2,
    });
  });

  it("should merge arrays in objects", function ({ expect }): void {
    expect(
      deepObjectAssign({ zero: [0], two: [0, 0] }, { one: [1], two: [2] }),
    ).toStrictEqual({
      zero: [0],
      one: [1],
      two: [2],
    });
  });

  it("should merge nested arrays and objects", function ({ expect }): void {
    expect(
      deepObjectAssign(
        { zero: [0], two: [[0], 0] },
        { one: [[1], { ONE: 1 }], two: [{ TWO: [2] }] },
      ),
    ).toStrictEqual({
      zero: [0],
      one: [[1], { ONE: 1 }],
      two: [{ TWO: [2] }],
    });
  });

  it("should merge multiple objects with nested properties", function ({
    expect,
  }): void {
    expect(
      deepObjectAssign(
        { zero: 0, two: 0 },
        { one: 1, two: 1 },
        { two: 2 },
        { nested: { threeThenOne: 1 } },
      ),
    ).toStrictEqual({
      zero: 0,
      one: 1,
      two: 2,
      nested: { threeThenOne: 1 },
    });
  });

  it("should merge multiple objects with nested properties", function ({
    expect,
  }): void {
    expect(
      deepObjectAssign(
        { zero: 0, two: 0 },
        { one: 1, two: 1 },
        { two: 2 },
        { nested: { threeThenOne: 1 } },
      ),
    ).toStrictEqual({
      zero: 0,
      one: 1,
      two: 2,
      nested: { threeThenOne: 1 },
    });
  });

  it("should preserve existing values when merging", function ({
    expect,
  }): void {
    expect(
      deepObjectAssign(
        {
          bolean: true,
          id: 0.25,
          number: 37,
          string: "oops",
          // symbol: SYMBOL_ORIGINAL,
        },
        {
          bolean: true,
          number: 42,
          string: "yay",
          // symbol: SYMBOL_NEW,
        },
      ),
    ).toStrictEqual({
      bolean: true,
      id: 0.25,
      number: 42,
      string: "yay",
      // symbol: SYMBOL_NEW,
    });
  });

  it("should handle falsy values correctly", function ({ expect }): void {
    expect(
      deepObjectAssign(
        {
          bolean: false,
          id: 0.25,
          number: Number.NaN,
          string: "",
          // symbol: SYMBOL_ORIGINAL,
        },
        {
          bolean: true,
          number: 42,
          string: "yay",
          // symbol: SYMBOL_NEW,
        },
      ),
    ).toStrictEqual({
      bolean: true,
      id: 0.25,
      number: 42,
      string: "yay",
      // symbol: SYMBOL_NEW,
    });

    expect(
      deepObjectAssign(
        {
          bolean: true,
          id: 0.25,
          number: 4,
          string: "oops",
          // symbol: SYMBOL_ORIGINAL,
        },
        {
          bolean: false,
          number: Number.NaN,
          string: "",
          // symbol: SYMBOL_NEW,
        },
      ),
    ).toStrictEqual({
      bolean: false,
      id: 0.25,
      number: Number.NaN,
      string: "",
      // symbol: SYMBOL_NEW,
    });
  });

  it("should delete properties with DELETE symbol", function ({
    expect,
  }): void {
    expect(
      deepObjectAssign(
        {
          bolean: true,
          id: 0.25,
          number: 4,
          string: "oops",
          // symbol: SYMBOL_ORIGINAL,
        },
        {
          bolean: DELETE,
          number: DELETE,
          string: DELETE,
          symbol: DELETE,
        },
      ),
    ).toStrictEqual({
      id: 0.25,
    });

    expect(
      deepObjectAssign(
        {
          id: 0.25,
          one: {
            two: {
              three: {
                four: "oops",
              },
            },
          },
        },
        {
          one: DELETE,
        },
      ),
    ).toStrictEqual({
      id: 0.25,
    });
  });

  it("should handle DELETE on nested properties", function ({ expect }): void {
    expect(
      deepObjectAssign(
        {
          id: 0.25,
          one: {
            two: {
              three: {
                four: "oops",
              },
            },
          },
        },
        {
          one: { miss: DELETE },
        },
      ),
    ).toStrictEqual({
      id: 0.25,
      one: {
        two: {
          three: {
            four: "oops",
          },
        },
      },
    });

    expect(
      deepObjectAssign(
        {
          id: 0.25,
          one: {
            two: {
              three: {
                four: "oops",
              },
            },
          },
        },
        {
          double: { miss: DELETE },
        },
      ),
    ).toStrictEqual({
      id: 0.25,
      one: {
        two: {
          three: {
            four: "oops",
          },
        },
      },
      double: {},
    });
  });

  it("should delete nested properties while preserving siblings", function ({
    expect,
  }): void {
    expect(
      deepObjectAssign(
        {
          id: 0.25,
          one: {
            two: {
              survivor: "yay",
              three: {
                four: "oops",
              },
            },
          },
        },
        {
          one: { two: { three: DELETE } },
        },
      ),
    ).toStrictEqual({
      id: 0.25,
      one: {
        two: {
          survivor: "yay",
        },
      },
    });
  });

  it("should handle numeric properties", function ({ expect }): void {
    expect(
      deepObjectAssign(
        {
          id: 0.25,
          // [SYMBOL_KEY]: 1,
        },
        {
          // [SYMBOL_KEY]: 2,
        },
      ),
    ).toStrictEqual({
      id: 0.25,
      // [SYMBOL_KEY]: 2,
    });
  });

  it("should handle basic object merging", function ({ expect }): void {
    expect(
      deepObjectAssign(
        {},
        {
          foo: "bar",
          deleteFoo: "foo",
        },
      ),
    ).toStrictEqual({
      foo: "bar",
      deleteFoo: "foo",
    });
  });

  it("should replace a record with a cloned Date", function ({ expect }): void {
    const target: { start: Date | { year: number } } = {
      start: { year: 2024 },
    };
    const date = new Date(0);

    deepObjectAssign(target, { start: date });

    expect(target.start).toStrictEqual(date);
    expect(target.start).not.toBe(date);
  });

  it("should replace a Date with a record", function ({ expect }): void {
    const date = new Date(0);
    const target: { start: Date | { year: number } } = { start: date };
    const record = { year: 2024 };

    deepObjectAssign(target, { start: record });

    expect(target.start).toStrictEqual(record);
    expect(target.start).not.toBe(record);
    expect(date).not.toHaveProperty("year");
  });

  it("should handle Date objects", function ({ expect }): void {
    const date = new Date(0);
    const date2 = new Date(50000);
    const date3 = new Date(150000);

    // Merge single date into empty object
    expect(
      deepObjectAssign(
        {},
        {
          start: date,
        },
      ),
    ).toStrictEqual({
      start: date,
    });

    // Merge single date into non-empty object (no overlap)
    expect(
      deepObjectAssign(
        { start: date },
        {
          end: date2,
        },
      ),
    ).toStrictEqual({
      start: date,
      end: date2,
    });

    // Merge single date into non-empty object (overlap)
    expect(
      deepObjectAssign(
        { start: date, end: date2 },
        {
          end: date3,
        },
      ),
    ).toStrictEqual({
      start: date,
      end: date3,
    });
  });
});
