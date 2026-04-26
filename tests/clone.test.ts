import { describe, it, expect } from "vitest";
import structuredClone from "../src/index";

describe("structuredClone polyfill", () => {

  it("clones primitive values", () => {
    expect(structuredClone(5)).toBe(5);
    expect(structuredClone("a")).toBe("a");
  });

  it("clones objects and arrays", () => {
    const obj = { a: 1, b: { c: 2 } };
    const cloned = structuredClone(obj);

    expect(cloned).not.toBe(obj);
    expect(cloned.b).not.toBe(obj.b);
    expect(cloned).toEqual(obj);
  });

  it("handles circular references", () => {
    const obj: any = { a: 1 };
    obj.self = obj;

    const cloned = structuredClone(obj);

    expect(cloned).not.toBe(obj);
    expect(cloned.self).toBe(cloned);
  });

  it("clones Map and Set", () => {
    const map = new Map([["a", { x: 1 }]]);
    const set = new Set([1, 2, 3]);

    const m2 = structuredClone(map);
    const s2 = structuredClone(set);

    expect(m2).not.toBe(map);
    expect([...m2.values()][0]).not.toBe([...map.values()][0]);
    expect([...m2.values()][0]).toEqual([...map.values()][0]);
    expect([...s2]).toEqual([1, 2, 3]);
  });

  it("clones ArrayBuffer", () => {
    const buf = new ArrayBuffer(8);
    const view = new Uint8Array(buf);
    view[0] = 42;

    const cloned = structuredClone(buf);
    const view2 = new Uint8Array(cloned);

    expect(cloned).not.toBe(buf);
    expect(view2[0]).toBe(42);
  });

  it("clones TypedArrays", () => {
    const arr = new Uint16Array([10, 20, 30]);
    const cloned = structuredClone(arr);

    expect(cloned).not.toBe(arr);
    expect([...cloned]).toEqual([10, 20, 30]);
  });

  it("clones DataView", () => {
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    dv.setInt8(0, 7);

    const cloned = structuredClone(dv);
    expect(cloned.getInt8(0)).toBe(7);
  });

  it("clones Date and RegExp", () => {
    const d = new Date();
    const r = /abc/gi;

    const d2 = structuredClone(d);
    const r2 = structuredClone(r);

    expect(d2.getTime()).toBe(d.getTime());
    expect(r2.source).toBe("abc");
    expect(r2.flags).toBe("gi");
  });

  it("throws on functions", () => {
    expect(() => structuredClone(() => {})).toThrow();
  });

  it("supports transferable ArrayBuffer (zero-copy)", () => {
    const buf = new ArrayBuffer(4);
    const view = new Uint8Array(buf);
    view[0] = 99;

    const cloned = structuredClone(buf, { transfer: [buf] });

    // Same buffer reference (JS cannot detach memory)
    expect(cloned).toBe(buf);

    const v2 = new Uint8Array(cloned);
    expect(v2[0]).toBe(99);
  });

});
