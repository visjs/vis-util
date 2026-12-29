import { describe, it, vi } from "vitest";

import { forEach } from "../src/index.ts";

describe("forEach", function (): void {
  it("Array", function ({ expect }): void {
    const forEachSpy =
      vi.fn<(value: number, index: number, array: number[]) => void>();
    const array = [-1, 0, 1];

    forEach(array, forEachSpy);

    expect(forEachSpy).toHaveBeenNthCalledWith(1, -1, 0, array);
    expect(forEachSpy).toHaveBeenNthCalledWith(2, 0, 1, array);
    expect(forEachSpy).toHaveBeenNthCalledWith(3, 1, 2, array);
    expect(forEachSpy).toHaveBeenCalledTimes(3);
  });

  it("Object", function ({ expect }): void {
    const forEachSpy =
      vi.fn<
        (value: number, key: string, object: Record<string, number>) => void
      >();
    const objectProto = {
      ignore: "me",
    };
    const object = Object.create(objectProto);
    object.a = -1;
    object.b = 0;
    object.c = 1;

    forEach(object, forEachSpy);

    expect(forEachSpy).toHaveBeenCalledWith(-1, "a", object);
    expect(forEachSpy).toHaveBeenCalledWith(0, "b", object);
    expect(forEachSpy).toHaveBeenCalledWith(1, "c", object);
    expect(forEachSpy).not.toHaveBeenCalledWith("me", "ignore", object);
    expect(forEachSpy).toHaveBeenCalledTimes(3);
  });
});
