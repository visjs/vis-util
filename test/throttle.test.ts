import { afterEach, beforeEach, describe, it, vi } from "vitest";

import { throttle } from "../src/index.ts";

describe("throttle", function (): void {
  const queue: ((str: string) => void)[] = [];
  const fire = (): void => {
    queue.splice(0).forEach((fn): void => {
      fn("This should never be seen in the throttled callback.");
    });
  };

  beforeEach((): void => {
    (global as any).requestAnimationFrame = queue.push.bind(queue);
  });
  afterEach((): void => {
    delete (global as any).requestAnimationFrame;
  });

  it("called on animation frame", function ({ expect }): void {
    const throttleSpy = vi.fn<() => void>();
    const throttled = throttle(throttleSpy);

    throttled();

    expect(throttleSpy).not.toHaveBeenCalled();
    fire();
    expect(throttleSpy).toHaveBeenCalledOnce();
    expect(throttleSpy).toHaveBeenCalledWith();
  });

  it("called only once", function ({ expect }): void {
    const throttleSpy = vi.fn<() => void>();
    const throttled = throttle(throttleSpy);

    throttled();
    throttled();
    throttled();
    throttled();

    expect(throttleSpy).not.toHaveBeenCalled();
    fire();
    expect(throttleSpy).toHaveBeenCalledOnce();
    expect(throttleSpy).toHaveBeenCalledWith();
  });

  it("called once on each animation frame", function ({ expect }): void {
    const throttleSpy = vi.fn<() => void>();
    const throttled = throttle(throttleSpy);

    throttled();
    throttled();
    throttled();
    throttled();
    expect(throttleSpy).not.toHaveBeenCalled();

    throttled();
    throttled();
    fire();
    expect(throttleSpy).toHaveBeenCalledOnce();
    expect(throttleSpy).toHaveBeenCalledWith();

    throttled();
    fire();
    expect(throttleSpy).toHaveBeenCalledTimes(2);
    expect(throttleSpy).toHaveBeenCalledWith();
    expect(throttleSpy.mock.calls.every((call) => call.length === 0)).toBe(
      true,
    );

    throttled();
    throttled();
    throttled();
    fire();
    expect(throttleSpy).toHaveBeenCalledTimes(3);
    expect(throttleSpy).toHaveBeenCalledWith();
    expect(throttleSpy.mock.calls.every((call) => call.length === 0)).toBe(
      true,
    );
  });

  it("called only if requested before the animation frame", function ({
    expect,
  }): void {
    const throttleSpy = vi.fn<() => void>();
    const throttled = throttle(throttleSpy);

    throttled();
    throttled();
    expect(throttleSpy).not.toHaveBeenCalled();

    throttled();
    fire();
    expect(throttleSpy).toHaveBeenCalledOnce();
    expect(throttleSpy).toHaveBeenCalledWith();

    fire();
    expect(throttleSpy).toHaveBeenCalledOnce();
    expect(throttleSpy).toHaveBeenCalledWith();

    throttled();
    throttled();
    fire();
    expect(throttleSpy).toHaveBeenCalledTimes(2);
    expect(throttleSpy).toHaveBeenCalledWith();
    expect(throttleSpy.mock.calls.every((call) => call.length === 0)).toBe(
      true,
    );
  });
});
