import { describe, it } from "vitest";

import { bridgeObject } from "../src/index.ts";

describe("bridgeObject", function (): void {
  describe("Invalid input", function (): void {
    it.for(
      [
        null,
        0,
        7,
        true,
        false,
        Symbol("This just shouldn‘t work."),
        Number.POSITIVE_INFINITY,
        Number.NaN,
        "",
        "Have a nice day!",
      ].map((input) => ({
        title: `${
          typeof input === "symbol" ? "Symbol" : JSON.stringify(input)
        }`,
        input,
      })),
    )("$title", function ({ input }, { expect }): void {
      expect(
        bridgeObject(input),
        "Null should be returned for invalid input.",
      ).toBeNull();
    });
  });

  describe("Valid input", function (): void {
    // @TODO: Set up DOM objects for testing.

    describe("Empty object", function (): void {
      const object = {};
      let bridgedObject: {};

      it("Bridge the object", function ({ expect }): void {
        bridgedObject = bridgeObject(object);
        expect(bridgedObject).toBeDefined();
      });

      it("Bridged object shouldn‘t equal the original", function ({
        expect,
      }): void {
        expect(bridgedObject).not.toBe(object);
      });

      it("Bridged object should have the original as it‘s prototype", function ({
        expect,
      }): void {
        expect(Object.getPrototypeOf(bridgedObject)).toBe(object);
      });

      it("Bridged object should have no additional properies", function ({
        expect,
      }): void {
        expect(Object.keys(bridgedObject)).toHaveLength(0);
      });
    });

    describe("Nested objects", function (): void {
      const o1 = {};
      const o2 = {};
      const o3 = {};
      const o4 = {};

      const object = {
        1: o1,
        2: { 2: o2 },
        3: { 3: { 3: o3 } },
        4: { 4: { 4: { 4: o4 } } },
      };
      let bridgedObject: typeof object;

      it("Bridge the object", function ({ expect }): void {
        bridgedObject = bridgeObject(object);
        expect(bridgedObject).toBeDefined();
      });

      it("Bridged object shouldn‘t equal the original", function ({
        expect,
      }): void {
        expect(bridgedObject).not.toBe(object);
      });

      it("Bridged object should have the original as it‘s prototype", function ({
        expect,
      }): void {
        expect(Object.getPrototypeOf(bridgedObject)).toBe(object);
      });

      it("Bridged object should have all original properties but no additional", function ({
        expect,
      }): void {
        expect(Object.keys(bridgedObject).toSorted()).toStrictEqual([
          "1",
          "2",
          "3",
          "4",
        ]);
      });

      describe("Objects should be deeply bridged", function (): void {
        it("#1", function ({ expect }): void {
          expect(bridgedObject[1]).not.toBe(o1);
          expect(Object.getPrototypeOf(bridgedObject[1])).toBe(o1);
        });

        it("#2", function ({ expect }): void {
          expect(bridgedObject[2][2]).not.toBe(o2);
          expect(Object.getPrototypeOf(bridgedObject[2][2])).toBe(o2);
        });

        it("#3", function ({ expect }): void {
          expect(bridgedObject[3][3][3]).not.toBe(o3);
          expect(Object.getPrototypeOf(bridgedObject[3][3][3])).toBe(o3);
        });

        it("#4", function ({ expect }): void {
          expect(bridgedObject[4][4][4][4]).not.toBe(o4);
          expect(Object.getPrototypeOf(bridgedObject[4][4][4][4])).toBe(o4);
        });
      });
    });
  });
});
