import { describe, it, vi } from "vitest";

import {
  getAbsoluteLeft,
  getAbsoluteRight,
  getAbsoluteTop,
} from "../src/index.ts";

describe("getAbsolute*", function (): void {
  const elem = {
    getBoundingClientRect: vi.fn<
      () => Pick<DOMRect, "top" | "right" | "bottom" | "left">
    >(() => ({
      top: 1,
      right: 2,
      bottom: 3,
      left: 4,
    })),
  };

  it("getAbsoluteTop", function ({ expect }): void {
    expect(getAbsoluteTop(elem as any)).toBe(1);
  });

  it("getAbsoluteRight", function ({ expect }): void {
    expect(getAbsoluteRight(elem as any)).toBe(2);
  });

  it("getAbsoluteLeft", function ({ expect }): void {
    expect(getAbsoluteLeft(elem as any)).toBe(4);
  });
});
