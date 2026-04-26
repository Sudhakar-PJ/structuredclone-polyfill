import structuredClonePolyfill from "../dist/index.js";

function makeLargeObject() {
  const obj = {};
  for (let i = 0; i < 10000; i++) {
    obj["key" + i] = { value: i };
  }
  obj.self = obj;
  return obj;
}

function makeBinary() {
  const buf = new ArrayBuffer(10_000_000);
  return new Uint8Array(buf);
}

function time(label, fn) {
  const start = performance.now();
  fn();
  const end = performance.now();
  console.log(`${label}: ${(end - start).toFixed(2)}ms`);
}

console.log("Object clone:");
const obj = makeLargeObject();

time("native", () => structuredClone(obj));
time("polyfill", () => structuredClonePolyfill(obj));

console.log("\nBinary clone:");
const bin = makeBinary();

time("native", () => structuredClone(bin));
time("polyfill", () => structuredClonePolyfill(bin));
