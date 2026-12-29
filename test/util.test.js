import { beforeAll, describe, it } from "vitest";

import {
  binarySearchValue,
  deepExtend,
  easingFunctions,
  equalArray,
  fillIfDefined,
  getScrollBarWidth,
  getType,
  isDate,
  mergeOptions,
  option,
  recursiveDOMDelete,
  selectiveDeepExtend,
  selectiveNotDeepExtend,
} from "../src/index.ts";

describe("util", function () {
  /**
   * Tests for copy and extend methods.
   *
   * Goal: to cover all possible paths within the tested method(s)
   * @remarks
   * - All these methods have the inherent flaw that it's possible to define
   * properties on an object with value 'undefined'. e.g. in `node`:
   *
   * > a = { b:undefined }
   * > a.hasOwnProperty('b')
   * true
   *
   * The logic for handling this in the code is minimal and accidental. For the time being,
   * this flaw is ignored.
   */
  describe("extend routines", function () {
    /*
     * Check if values have been copied over from b to a as intended
     */
    function checkExtended(expect, a, _b, checkCopyTarget = false) {
      var result = {
        color: "green",
        sub: {
          enabled: false,
          sub2: {
            font: "awesome",
          },
        },
      };

      expect(a.color).toBe(result.color);
      expect(a.notInSource).toBe(true);
      if (checkCopyTarget) {
        expect(a.notInTarget).toBe(true);
      } else {
        expect(a.notInTarget).toBe(undefined);
      }

      var sub = a.sub;
      expect(sub).not.toBe(undefined);
      expect(sub.enabled).toBe(result.sub.enabled);
      expect(sub.notInSource).toBe(true);
      if (checkCopyTarget) {
        expect(sub.notInTarget).toBe(true);
      } else {
        expect(sub.notInTarget).toBe(undefined);
      }

      sub = a.sub.sub2;
      expect(sub).not.toBe(undefined);
      expect(sub.font).toBe(result.sub.sub2.font);
      expect(sub.notInSource).toBe(true);
      expect(a.subNotInSource).not.toBe(undefined);
      if (checkCopyTarget) {
        expect(a.subNotInTarget.enabled).toBe(true);
        expect(sub.notInTarget).toBe(true);
      } else {
        expect(a.subNotInTarget).toBe(undefined);
        expect(sub.notInTarget).toBe(undefined);
      }
    }

    /*
     * Spot check on values of a unchanged as intended
     */
    function testAUnchanged(expect, a) {
      var sub = a.sub;
      expect(sub).not.toBe(undefined);
      expect(sub.enabled).toBe(true);
      expect(sub.notInSource).toBe(true);
      expect(sub.notInTarget).toBe(undefined);
      expect(sub.deleteThis).toBe(true);

      sub = a.sub.sub2;
      expect(sub).not.toBe(undefined);
      expect(sub.font).toBe("arial");
      expect(sub.notInSource).toBe(true);
      expect(sub.notInTarget).toBe(undefined);

      expect(a.subNotInSource).not.toBe(undefined);
      expect(a.subNotInTarget).toBe(undefined);
    }

    function initA() {
      return {
        color: "red",
        notInSource: true,
        sub: {
          enabled: true,
          notInSource: true,
          sub2: {
            font: "arial",
            notInSource: true,
          },
          deleteThis: true,
        },
        subNotInSource: {
          enabled: true,
        },
        deleteThis: true,
        subDeleteThis: {
          enabled: true,
        },
      };
    }

    function getTestData() {
      return {
        a: initA(),
        b: {
          color: "green",
          notInTarget: true,
          sub: {
            enabled: false,
            notInTarget: true,
            sub2: {
              font: "awesome",
              notInTarget: true,
            },
            deleteThis: null,
          },
          subNotInTarget: {
            enabled: true,
          },
          deleteThis: null,
          subDeleteThis: null,
        },
      };
    }

    it("performs fillIfDefined() as advertized", function ({ expect }) {
      var { a, b } = getTestData();

      fillIfDefined(a, b);
      checkExtended(expect, a, b);

      // NOTE: if allowDeletion === false, null values are copied over!
      //       This is due to existing logic; it might not be the intention and hence a bug
      expect(a.sub.deleteThis).toBe(null);
      expect(a.deleteThis).toBe(null);
      expect(a.subDeleteThis).toBe(null);
    });

    it("performs fillIfDefined() as advertized with deletion", function ({
      expect,
    }) {
      var { a, b } = getTestData();

      fillIfDefined(a, b, true); //  thrid param: allowDeletion
      checkExtended(expect, a, b);

      // Following should be removed now
      expect(a.sub.deleteThis).toBe(undefined);
      expect(a.deleteThis).toBe(undefined);
      expect(a.subDeleteThis).toBe(undefined);
    });

    it("performs selectiveDeepExtend() as advertized", function ({ expect }) {
      var { a, b } = getTestData();

      // pedantic: copy nothing
      selectiveDeepExtend([], a, b);
      expect(a.color).toBe("red");
      expect(a.notInSource).toBe(true);
      expect(a.notInTarget).toBe(undefined);

      // pedantic: copy nonexistent property (nothing happens)
      expect(b.iDontExist).toBe(undefined);
      selectiveDeepExtend(["iDontExist"], a, b, true);
      expect(a.iDontExist).toBe(undefined);

      // At this point nothing should have changed yet.
      testAUnchanged(expect, a);

      // Copy one property
      selectiveDeepExtend(["color"], a, b);
      expect(a.color).toBe("green");

      // Copy property Object
      var sub = a.sub;
      expect(sub.deleteThis).toBe(true); // pre
      selectiveDeepExtend(["sub"], a, b);
      expect(sub).not.toBe(undefined);
      expect(sub.enabled).toBe(false);
      expect(sub.notInSource).toBe(true);
      expect(sub.notInTarget).toBe(true);
      expect(sub.deleteThis).toBe(null);

      // Copy new Objects
      expect(a.notInTarget).toBe(undefined); // pre
      expect(a.subNotInTarget).toBe(undefined); // pre
      selectiveDeepExtend(["notInTarget", "subNotInTarget"], a, b);
      expect(a.notInTarget).toBe(true);
      expect(a.subNotInTarget.enabled).toBe(true);

      // Copy null objects
      expect(a.deleteThis).not.toBe(null); // pre
      expect(a.subDeleteThis).not.toBe(null); // pre
      selectiveDeepExtend(["deleteThis", "subDeleteThis"], a, b);

      // NOTE: if allowDeletion === false, null values are copied over!
      //       This is due to existing logic; it might not be the intention and hence a bug
      expect(a.deleteThis).toBe(null);
      expect(a.subDeleteThis).toBe(null);
    });

    it("performs selectiveDeepExtend() as advertized with deletion", function ({
      expect,
    }) {
      var { a, b } = getTestData();

      // Only test expected differences here with test allowDeletion === false

      // Copy object property with properties to be deleted
      var sub = a.sub;
      expect(sub.deleteThis).toBe(true); // pre
      selectiveDeepExtend(["sub"], a, b, true);
      expect(sub.deleteThis).toBe(undefined); // should be deleted

      // Spot check on rest of properties in `a.sub` - there should have been copied
      sub = a.sub;
      expect(sub).not.toBe(undefined);
      expect(sub.enabled).toBe(false);
      expect(sub.notInSource).toBe(true);
      expect(sub.notInTarget).toBe(true);

      // Copy null objects
      expect(a.deleteThis).toBe(true); // pre
      expect(a.subDeleteThis).not.toBe(undefined); // pre
      expect(a.subDeleteThis.enabled).toBe(true); // pre
      selectiveDeepExtend(["deleteThis", "subDeleteThis"], a, b, true);
      expect(a.deleteThis).toBe(undefined); // should be deleted
      expect(a.subDeleteThis).toBe(undefined); // should be deleted
    });

    it("performs selectiveNotDeepExtend() as advertized", function ({
      expect,
    }) {
      var { a, b } = getTestData();

      // Exclude all properties, nothing copied
      selectiveNotDeepExtend(Object.keys(b), a, b);
      testAUnchanged(expect, a);

      // Exclude nothing, everything copied
      selectiveNotDeepExtend([], a, b);
      checkExtended(expect, a, b, true);

      // Exclude some
      a = initA();
      expect(a.notInTarget).toBe(undefined); // pre
      expect(a.subNotInTarget).toBe(undefined); // pre
      selectiveNotDeepExtend(["notInTarget", "subNotInTarget"], a, b);
      expect(a.notInTarget).toBe(undefined); // not copied
      expect(a.subNotInTarget).toBe(undefined); // not copied
      expect(a.sub.notInTarget).toBe(true); // copied!
    });

    it("replaces null with an object in selectiveNotDeepExtend()", function ({
      expect,
    }) {
      var a = { nullInTarget: null, excluded: null };
      var b = {
        nullInTarget: { sub: { enabled: true } },
        excluded: { enabled: true },
      };

      selectiveNotDeepExtend(["excluded"], a, b);

      expect(a).toStrictEqual({
        nullInTarget: { sub: { enabled: true } },
        excluded: null,
      });
      expect(a.nullInTarget).not.toBe(b.nullInTarget); // copied, not shared
    });

    it("performs selectiveNotDeepExtend() as advertized with deletion", function ({
      expect,
    }) {
      var { a, b } = getTestData();

      // Exclude all properties, nothing copied
      selectiveNotDeepExtend(Object.keys(b), a, b, true);
      testAUnchanged(expect, a);

      // Exclude nothing, everything copied and some deleted
      selectiveNotDeepExtend([], a, b, true);
      checkExtended(expect, a, b, true);

      // Exclude some
      a = initA();
      expect(a.notInTarget).toBe(undefined); // pre
      expect(a.subNotInTarget).toBe(undefined); // pre
      expect(a.deleteThis).toBe(true); // pre
      expect(a.subDeleteThis).not.toBe(undefined); // pre
      expect(a.sub.deleteThis).toBe(true); // pre
      expect(a.subDeleteThis.enabled).toBe(true); // pre
      selectiveNotDeepExtend(["notInTarget", "subNotInTarget"], a, b, true);
      expect(a.deleteThis).toBe(undefined); // should be deleted
      expect(a.sub.deleteThis).not.toBe(undefined); // not deleted! Original logic, could be a bug
      expect(a.subDeleteThis).toBe(undefined); // should be deleted
      // Spot check: following should be same as allowDeletion === false
      expect(a.notInTarget).toBe(undefined); // not copied
      expect(a.subNotInTarget).toBe(undefined); // not copied
      expect(a.sub.notInTarget).toBe(true); // copied!
    });

    /**
     * NOTE: parameter `protoExtend` not tested here!
     */
    it("performs deepExtend() as advertized", function ({ expect }) {
      var { a, b } = getTestData();

      expect(deepExtend(a, b)).toBe(a);
      checkExtended(expect, a, b, true);
    });

    /**
     * NOTE: parameter `protoExtend` not tested here!
     */
    it("performs deepExtend() as advertized with delete", function ({
      expect,
    }) {
      var { a, b } = getTestData();

      // Copy null objects
      expect(a.deleteThis).toBe(true); // pre
      expect(a.subDeleteThis).not.toBe(undefined); // pre
      expect(a.subDeleteThis.enabled).toBe(true); // pre
      deepExtend(a, b, false, true);
      checkExtended(expect, a, b, true); // Normal copy should be good
      expect(a.deleteThis).toBe(undefined); // should be deleted
      expect(a.subDeleteThis).toBe(undefined); // should be deleted
      expect(a.sub.deleteThis).not.toBe(undefined); // not deleted!!! Original logic, could be a bug
    });
  }); // extend routines

  //
  // The important thing with mergeOptions() is that 'enabled' is always set in target option.
  //
  describe("mergeOptions", function () {
    it("handles good input without global options", function ({ expect }) {
      var options = {
        someValue: "silly value",
        aBoolOption: false,
        anObject: {
          answer: 42,
        },
        anotherObject: {
          enabled: false,
        },
        merge: null,
      };

      // Case with empty target
      var mergeTarget = {};

      mergeOptions(mergeTarget, options, "someValue");
      expect(mergeTarget.someValue).toBe(
        undefined,
        "Non-object option should not be copied",
      );
      expect(mergeTarget.anObject).toBe(undefined);

      mergeOptions(mergeTarget, options, "aBoolOption");
      expect(mergeTarget.aBoolOption).not.toBe(
        undefined,
        "option aBoolOption should now be an object",
      );
      expect(mergeTarget.aBoolOption.enabled).toBe(
        false,
        "enabled value option aBoolOption should have been copied into object",
      );

      mergeOptions(mergeTarget, options, "anObject");
      expect(mergeTarget.anObject).not.toBe(
        undefined,
        "Option object is not copied",
      );
      expect(mergeTarget.anObject.answer).toBe(42);
      expect(mergeTarget.anObject.enabled).toBe(true);

      mergeOptions(mergeTarget, options, "anotherObject");
      expect(mergeTarget.anotherObject.enabled).toBe(
        false,
        "enabled value from options must have priority",
      );

      mergeOptions(mergeTarget, options, "merge");
      expect(mergeTarget.merge).toBe(
        undefined,
        "Explicit null option should not be copied, there is no global option for it",
      );

      // Case with non-empty target
      mergeTarget = {
        someValue: false,
        aBoolOption: true,
        anObject: {
          answer: 49,
        },
        anotherObject: {
          enabled: true,
        },
        merge: "hello",
      };

      mergeOptions(mergeTarget, options, "someValue");
      expect(mergeTarget.someValue).toBe(
        false,
        "Non-object option should not be copied",
      );
      expect(mergeTarget.anObject.answer).toBe(
        49,
        "Sibling option should not be changed",
      );

      mergeOptions(mergeTarget, options, "aBoolOption");
      expect(mergeTarget.aBoolOption).not.toBe(
        true,
        "option enabled should have been overwritten",
      );
      expect(mergeTarget.aBoolOption.enabled).toBe(
        false,
        "enabled value option aBoolOption should have been copied into object",
      );

      mergeOptions(mergeTarget, options, "anObject");
      expect(mergeTarget.anObject.answer).toBe(42);
      expect(mergeTarget.anObject.enabled).toBe(true);

      mergeOptions(mergeTarget, options, "anotherObject");
      expect(mergeTarget.anotherObject).not.toBe(
        undefined,
        "Option object is not copied",
      );
      expect(mergeTarget.anotherObject.enabled).toBe(
        false,
        "enabled value from options must have priority",
      );

      mergeOptions(mergeTarget, options, "merge");
      expect(mergeTarget.merge).toBe(
        "hello",
        "Explicit null-option should not be copied, already present in target",
      );
    });

    it("gracefully handles bad input", function ({ expect }) {
      var mergeTarget = {};
      var options = {
        merge: null,
      };

      var errMsg = "Non-object parameters should not be accepted";
      expect(() => mergeOptions(null, options, "anything"), errMsg).toThrow(
        Error,
      );
      expect(
        () => mergeOptions(undefined, options, "anything"),
        errMsg,
      ).toThrow(Error);
      expect(() => mergeOptions(42, options, "anything"), errMsg).toThrow(
        Error,
      );
      expect(() => mergeOptions(mergeTarget, null, "anything"), errMsg).toThrow(
        Error,
      );
      expect(
        () => mergeOptions(mergeTarget, undefined, "anything"),
        errMsg,
      ).toThrow(Error);
      expect(() => mergeOptions(mergeTarget, 42, "anything"), errMsg).toThrow(
        Error,
      );
      expect(() => mergeOptions(mergeTarget, options, null), errMsg).toThrow(
        Error,
      );
      expect(
        () => mergeOptions(mergeTarget, options, undefined),
        errMsg,
      ).toThrow(Error);
      expect(
        () => mergeOptions(mergeTarget, options, "anything", null),
        errMsg,
      ).toThrow(Error);
      expect(
        () => mergeOptions(mergeTarget, options, "anything", "not an object"),
        errMsg,
      ).toThrow(Error);

      mergeOptions(mergeTarget, options, "iDontExist");
      expect(mergeTarget.iDontExist).toBe(undefined);
    });

    it("handles good input with global options", function ({ expect }) {
      var mergeTarget = {};
      var options = {
        merge: null,
        missingEnabled: {
          answer: 42,
        },
        alsoMissingEnabled: {
          // has no enabled in globals
          answer: 42,
        },
      };

      var globalOptions = {
        merge: {
          enabled: false,
        },
        missingEnabled: {
          enabled: false,
        },
      };

      mergeOptions(mergeTarget, options, "merge", globalOptions);
      expect(mergeTarget.merge.enabled).toBe(
        false,
        "null-option should create an empty target object",
      );

      mergeOptions(mergeTarget, options, "missingEnabled", globalOptions);
      expect(mergeTarget.missingEnabled.enabled).toBe(false);

      mergeOptions(mergeTarget, options, "alsoMissingEnabled", globalOptions);
      expect(mergeTarget.alsoMissingEnabled.enabled).toBe(true);
    });
  }); // mergeOptions

  describe("recursiveDOMDelete", function () {
    it("removes children", function ({ expect }) {
      var root = document.createElement("div");
      // Create children for root
      var parent = document.createElement("div");
      var parentSibiling = document.createElement("div");
      // Attach parents to root
      root.appendChild(parent);
      root.appendChild(parentSibiling);
      // Create children for the respective parents
      var child = document.createElement("div");
      var childSibling = document.createElement("div");
      // Attach children to parents
      parent.appendChild(child);
      parentSibiling.appendChild(childSibling);

      recursiveDOMDelete(root);
      expect(root.children.length).toBe(0);
      expect(parent.children.length).toBe(0);
      expect(parentSibiling.children.length).toBe(0);
      expect(child.children.length).toBe(0);
      expect(childSibling.children.length).toBe(0);
    });
  });

  describe("isDate", function () {
    it("identifies a Date", function ({ expect }) {
      expect(isDate(new Date())).toBe(true);
    });

    it("identifies an ASPDate as String", function ({ expect }) {
      expect(isDate("Date(1198908717056)")).toBe(true);
    });

    it("identifies a date string", function ({ expect }) {
      expect(isDate("1995-01-01")).toBe(true);
    });

    it("identifies a date string", function ({ expect }) {
      expect(isDate("")).toBe(false);
    });

    it("identifies non-dates", function ({ expect }) {
      expect(isDate(null)).toBe(false);
      expect(isDate(undefined)).toBe(false);
      expect(isDate([1, 2, 3])).toBe(false);
      expect(isDate({ a: 42 })).toBe(false);
      expect(isDate(42)).toBe(false);
      expect(isDate("meow")).toBe(false);
    });
  });

  describe("getType", function () {
    it("of object null is null", function ({ expect }) {
      expect(getType(null)).toBe("null");
    });

    it("of object Boolean is Boolean", function ({ expect }) {
      function Tester() {}
      Tester.prototype = Object.create(Boolean.prototype);
      expect(getType(new Tester("true"))).toBe("Boolean");
    });

    it("of object Number is Number", function ({ expect }) {
      function Tester() {}
      Tester.prototype = Object.create(Number.prototype);
      expect(getType(new Tester(1))).toBe("Number");
    });

    it("of object String is String", function ({ expect }) {
      function Tester() {}
      Tester.prototype = Object.create(String.prototype);
      expect(getType(new Tester("stringy!"))).toBe("String");
    });

    it("of object Array is Array", function ({ expect }) {
      expect(getType([])).toBe("Array");
    });

    it("of object Date is Date", function ({ expect }) {
      expect(getType(new Date())).toBe("Date");
    });

    it("of object any other type is Object", function ({ expect }) {
      expect(getType({})).toBe("Object");
    });

    it("of number is Number", function ({ expect }) {
      expect(getType(1)).toBe("Number");
    });

    it("of boolean is Boolean", function ({ expect }) {
      expect(getType(true)).toBe("Boolean");
    });

    it("of string is String", function ({ expect }) {
      expect(getType("string")).toBe("String");
    });

    it("of undefined is undefined", function ({ expect }) {
      expect(getType()).toBe("undefined");
    });
  });

  describe("easingFunctions", function () {
    it("take a number and output a number", function ({ expect }) {
      for (var key in easingFunctions) {
        if (Object.prototype.hasOwnProperty.call(easingFunctions, key)) {
          expect(typeof easingFunctions[key](1)).toBe("number");
          expect(typeof easingFunctions[key](0.2)).toBe("number");
        }
      }
    });
  });

  describe("getScrollBarWidth", function () {
    it("returns 0 when there is no content", function ({ expect }) {
      expect(getScrollBarWidth()).toBe(0);
    });
  });

  describe("equalArray", function () {
    it("arrays of different lengths are not equal", function ({ expect }) {
      expect(equalArray([1, 2, 3], [1, 2])).toBe(false);
    });

    it("arrays with different content are not equal", function ({ expect }) {
      expect(equalArray([1, 2, 3], [3, 2, 1])).toBe(false);
    });

    it("same content arrays are equal", function ({ expect }) {
      expect(equalArray([1, 2, 3], [1, 2, 3])).toBe(true);
    });

    it("empty arrays are equal", function ({ expect }) {
      expect(equalArray([], [])).toBe(true);
    });

    it("the same array is equal", function ({ expect }) {
      var arr = [1, 2, 3];
      expect(equalArray(arr, arr)).toBe(true);
    });
  });

  describe("asBoolean", function () {
    it("resolves value from a function", function ({ expect }) {
      expect(
        option.asBoolean(function () {
          return true;
        }, false),
      ).toBe(true);
    });

    it("returns default value for null", function ({ expect }) {
      expect(option.asBoolean(null, true)).toBe(true);
    });

    it("returns true for other types", function ({ expect }) {
      expect(option.asBoolean("should be true", false)).toBe(true);
    });

    it("returns null for undefined", function ({ expect }) {
      expect(option.asBoolean()).toBe(null);
    });
  });

  describe("asNumber", function () {
    it("resolves value from a function", function ({ expect }) {
      expect(
        option.asNumber(function () {
          return 777;
        }, 13),
      ).toBe(777);
    });

    it("returns default value for null", function ({ expect }) {
      expect(option.asNumber(null, 13)).toBe(13);
    });

    it("returns number for other types", function ({ expect }) {
      expect(option.asNumber("777", 13)).toBe(777);
    });

    it("returns default for NaN", function ({ expect }) {
      expect(option.asNumber(NaN, 13)).toBe(13);
    });

    it("returns null for undefined", function ({ expect }) {
      expect(option.asNumber()).toBe(null);
    });
  });

  describe("asString", function () {
    it("resolves value from a function", function ({ expect }) {
      expect(
        option.asString(function () {
          return "entered";
        }, "default"),
      ).toBe("entered");
    });

    it("returns default value for null", function ({ expect }) {
      expect(option.asString(null, "default")).toBe("default");
    });

    it("returns string for other types", function ({ expect }) {
      expect(option.asString(777, "default")).toBe("777");
    });

    it("returns default for undefined", function ({ expect }) {
      expect(option.asString(undefined, "default")).toBe("default");
    });

    it("returns null for undefined", function ({ expect }) {
      expect(option.asString()).toBe(null);
    });
  });

  describe("asSize", function () {
    it("resolves value from a function", function ({ expect }) {
      expect(
        option.asSize(function () {
          return "100px";
        }, "50px"),
      ).toBe("100px");
    });

    it("returns default value for null", function ({ expect }) {
      expect(option.asSize(null, "50px")).toBe("50px");
    });

    it("returns string with px for other number", function ({ expect }) {
      expect(option.asSize(100, "50px")).toBe("100px");
    });

    it("returns default for undefined", function ({ expect }) {
      expect(option.asSize(undefined, "50px")).toBe("50px");
    });

    it("returns null for undefined", function ({ expect }) {
      expect(option.asSize()).toBe(null);
    });
  });

  describe("asElement", function () {
    let value, defaultValue;

    beforeAll(function () {
      value = document.createElement("div");
      defaultValue = document.createElement("div");
    });

    it("resolves value from a function", function ({ expect }) {
      expect(
        option.asElement(function () {
          return value;
        }, defaultValue),
      ).toBe(value);
    });

    it("returns Element", function ({ expect }) {
      expect(option.asElement(value, defaultValue)).toBe(value);
    });

    it("returns default value for null", function ({ expect }) {
      expect(option.asElement(null, defaultValue)).toBe(defaultValue);
    });

    it("returns null for undefined", function ({ expect }) {
      expect(option.asElement()).toBe(null);
    });
  });

  describe("binarySearchValue", function () {
    it("Finds center target on odd sized array", function ({ expect }) {
      expect(
        binarySearchValue(
          [
            { id: "a", val: 0 },
            { id: "b", val: 1 },
            { id: "c", val: 2 },
          ],
          1,
          "val",
        ),
      ).toBe(1);
    });

    it("Finds target on odd sized array", function ({ expect }) {
      expect(
        binarySearchValue(
          [
            { id: "a", val: 0 },
            { id: "b", val: 1 },
            { id: "c", val: 2 },
          ],
          2,
          "val",
        ),
      ).toBe(2);
    });

    it("Cannot find target", function ({ expect }) {
      expect(
        binarySearchValue(
          [
            { id: "a", val: 0 },
            { id: "b", val: 1 },
            { id: "c", val: 2 },
          ],
          7,
          "val",
        ),
      ).toBe(-1);
    });
  });
});
