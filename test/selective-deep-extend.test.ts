import { describe, it } from "vitest";

import { selectiveDeepExtend } from "../src/index.ts";

describe("selectiveDeepExtend", function (): void {
  describe("copy 1, overwrite 1, ignore 1", function (): void {
    it("shallow → shallow", function ({ expect }): void {
      const target = { ignored: "target", merged: "target" };
      const source = Object.freeze({
        ignored: "source",
        merged: "source",
        copied: "source",
      });
      const copied = selectiveDeepExtend(["merged", "copied"], target, source);

      expect(copied, "They should be the same instance.").toBe(target);
      expect(
        copied,
        "The selected properties of the objects should be deeply merged",
      ).toStrictEqual({
        ignored: "target",
        merged: "source",
        copied: "source",
      });
    });

    it("deep → deep", function ({ expect }): void {
      const target = {
        ignored: { nested: { prop: "target" }, additional: "target" },
        merged: { nested: { prop: "target", additional: "target" } },
      };
      const source = Object.freeze({
        ignored: { nested: { prop: "source", another: "source" } },
        merged: { nested: { prop: "source" }, another: "source" },
        copied: { nested: { prop: "source", another: "source" } },
      });
      const copied = selectiveDeepExtend(["merged", "copied"], target, source);

      expect(copied, "They should be the same instance.").toBe(target);
      expect(
        copied,
        "The selected properties of the objects should be deeply merged",
      ).toStrictEqual({
        ignored: { nested: { prop: "target" }, additional: "target" },
        merged: {
          nested: { prop: "source", additional: "target" },
          another: "source",
        },
        copied: { nested: { prop: "source", another: "source" } },
      });
    });

    it("primitive → deep", function ({ expect }): void {
      const target = {
        ignored: { nested: { prop: "target" }, additional: "target" },
        merged: { nested: { prop: "target", additional: "target" } },
      };
      const source = Object.freeze({
        ignored: "source",
        merged: "source",
        copied: "source",
      });
      const copied = selectiveDeepExtend(["merged", "copied"], target, source);

      expect(copied, "They should be the same instance.").toBe(target);
      expect(
        copied,
        "The selected properties of the objects should be deeply merged",
      ).toStrictEqual({
        ignored: { nested: { prop: "target" }, additional: "target" },
        merged: "source",
        copied: "source",
      });
    });

    it("deep → primitive", function ({ expect }): void {
      const target = {
        ignored: "target",
        merged: "target",
      };
      const source = Object.freeze({
        ignored: { nested: { prop: "source", another: "source" } },
        merged: { nested: { prop: "source" }, another: "source" },
        copied: { nested: { prop: "source", another: "source" } },
      });
      const copied = selectiveDeepExtend(["merged", "copied"], target, source);

      expect(copied, "They should be the same instance.").toBe(target);
      expect(
        copied,
        "The selected properties of the objects should be deeply merged",
      ).toStrictEqual({
        ignored: "target",
        merged: { nested: { prop: "source" }, another: "source" },
        copied: { nested: { prop: "source", another: "source" } },
      });
    });

    it("deep → null", function ({ expect }): void {
      const target = {
        ignored: null,
        merged: null,
      };
      const source = Object.freeze({
        ignored: { nested: { prop: "source" } },
        merged: { nested: { prop: "source" }, another: "source" },
        copied: { nested: { prop: "source" } },
      });
      const copied = selectiveDeepExtend(["merged", "copied"], target, source);

      expect(copied, "They should be the same instance.").toBe(target);
      expect(
        copied,
        "The selected properties of the objects should be deeply merged",
      ).toStrictEqual({
        ignored: null,
        merged: { nested: { prop: "source" }, another: "source" },
        copied: { nested: { prop: "source" } },
      });
    });
  });

  describe("arrays", function (): void {
    it("array source", function ({ expect }): void {
      expect((): void => {
        selectiveDeepExtend(["prop"], {}, []);
      }).toThrow();
    });

    it("array → array", function ({ expect }): void {
      const target = {
        ignored: ["target", "target"],
        merged: ["target", "target"],
      };
      const source = Object.freeze({
        ignored: ["source"],
        merged: ["source"],
        copied: ["source"],
      });

      expect((): void => {
        selectiveDeepExtend(["merged", "copied"], target, source);
      }).toThrow();
    });
  });
});
