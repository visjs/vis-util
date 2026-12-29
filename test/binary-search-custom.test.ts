import { describe, it, vi } from "vitest";

import { binarySearchCustom } from "../src/index.ts";
import { deepFreeze } from "./helpers/index.ts";

describe("binarySearchCustom", function (): void {
  const orderedItems = deepFreeze([
    { prop1: -79, nested: { prop2: -0.79 } },
    { prop1: -27, nested: { prop2: -0.27 } },
    { prop1: -18, nested: { prop2: -0.18 } },
    { prop1: -11, nested: { prop2: -0.11 } },
    { prop1: 4, nested: { prop2: 0.4 } },
    { prop1: 18, nested: { prop2: 0.18 } },
    { prop1: 28, nested: { prop2: 0.28 } },
    { prop1: 33, nested: { prop2: 0.33 } },
    { prop1: 37, nested: { prop2: 0.37 } },
    { prop1: 47, nested: { prop2: 0.47 } },
    { prop1: 64, nested: { prop2: 0.64 } },
    { prop1: 71, nested: { prop2: 0.71 } },
    { prop1: 71, nested: { prop2: 0.71 } },
    { prop1: 71, nested: { prop2: 0.71 } },
    { prop1: 71, nested: { prop2: 0.71 } },
    { prop1: 87, nested: { prop2: 0.87 } },
  ]);
  const comparatorFactory =
    (target: number): ((value: number) => -1 | 0 | 1) =>
    (value: number): -1 | 0 | 1 => {
      if (value < target) {
        return -1;
      } else if (value > target) {
        return 1;
      } else {
        return 0;
      }
    };

  describe("array[index][prop1]", function (): void {
    it("comparator args", function ({ expect }): void {
      const bscMock = vi.fn<(value: number) => -1 | 0 | 1>().mockReturnValue(0);

      binarySearchCustom(orderedItems, bscMock, "prop1");

      expect(bscMock).toHaveBeenCalledOnce();
      expect(
        bscMock.mock.calls[0],
        "The comparator should receive the value retrieved from the array item using the passed property name.",
      ).toHaveLength(1);
      expect(bscMock.mock.calls[0][0]).toBeTypeOf("number");
    });

    it("missing item", function ({ expect }): void {
      expect(
        binarySearchCustom(orderedItems, comparatorFactory(13), "prop1"),
      ).toBe(-1);
    });

    it("present item", function ({ expect }): void {
      expect(
        binarySearchCustom(orderedItems, comparatorFactory(28), "prop1"),
      ).toBe(6);
    });

    it("multiple equal items", function ({ expect }): void {
      const result = binarySearchCustom(
        orderedItems,
        comparatorFactory(71),
        "prop1",
      );
      expect(result).toBeGreaterThanOrEqual(11);
      expect(result).toBeLessThanOrEqual(14);
    });
  });

  describe("array[index][prop1][prop2]", function (): void {
    it("comparator args", function ({ expect }): void {
      const bscMock = vi.fn<(value: number) => -1 | 0 | 1>().mockReturnValue(0);

      binarySearchCustom(orderedItems, bscMock, "nested", "prop2");

      expect(bscMock).toHaveBeenCalledOnce();
      expect(
        bscMock.mock.calls[0],
        "The comparator should receive the value retrieved from the array item using the passed property names.",
      ).toHaveLength(1);
      expect(bscMock.mock.calls[0][0]).toBeTypeOf("number");
    });

    it("missing item", function ({ expect }): void {
      expect(
        binarySearchCustom(
          orderedItems,
          comparatorFactory(0.13),
          "nested",
          "prop2",
        ),
      ).toBe(-1);
    });

    it("present item", function ({ expect }): void {
      expect(
        binarySearchCustom(
          orderedItems,
          comparatorFactory(0.28),
          "nested",
          "prop2",
        ),
      ).toBe(6);
    });

    it("multiple equal items", function ({ expect }): void {
      const result = binarySearchCustom(
        orderedItems,
        comparatorFactory(0.71),
        "nested",
        "prop2",
      );
      expect(result).toBeGreaterThanOrEqual(11);
      expect(result).toBeLessThanOrEqual(14);
    });
  });
});
