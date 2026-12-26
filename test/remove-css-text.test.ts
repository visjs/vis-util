import { describe, it } from "vitest";

import { removeCssText } from "../src/index.ts";

describe("removeCssText", function (): void {
  it("Remove color and background URL from nothing", function ({
    expect,
  }): void {
    const element = document.createElement("div");
    element.style.cssText = "";

    removeCssText(
      element,
      "color: blue; background: url(http://www.example.com:8080/b.jpg);",
    );

    expect(element.style.cssText).toBe("");
  });

  it("Remove nothing from color, margin and background URL", function ({
    expect,
  }): void {
    const element = document.createElement("div");
    element.style.cssText =
      "color: red; margin: 1em; background: url(http://www.example.com:8080/a.jpg);";

    removeCssText(element, "");

    expect(element.style.cssText).toBe(
      'color: red; margin: 1em; background: url("http://www.example.com:8080/a.jpg");',
    );
  });

  it("Remove padding from color, margin and background URL", function ({
    expect,
  }): void {
    const element = document.createElement("div");
    element.style.cssText =
      "color: red; margin: 1em; background: url(http://www.example.com:8080/a.jpg);";

    removeCssText(element, "padding: 4ex;");

    expect(element.style.cssText).toBe(
      'color: red; margin: 1em; background: url("http://www.example.com:8080/a.jpg");',
    );
  });

  it("Remove color and background URL from color, margin and background URL", function ({
    expect,
  }): void {
    const element = document.createElement("div");
    element.style.cssText =
      "color: red; margin: 1em; background: url(http://www.example.com:8080/a.jpg);";

    removeCssText(
      element,
      "color: blue; background: url(http://www.example.com:8080/b.jpg);",
    );

    expect(element.style.cssText).toBe("margin: 1em;");
  });
});
