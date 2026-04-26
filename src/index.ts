type CloneOptions = {
  transfer?: ArrayBuffer[];
};

export default function structuredClonePolyfill(
  value: any,
  options: CloneOptions = {},
  map = new Map<any, any>()
): any {
  // primitives
  if (Object(value) !== value) return value;

  // circular reference
  if (map.has(value)) return map.get(value);

  const transferSet = new Set(options.transfer || []);

  const type = Object.prototype.toString.call(value);
  let cloned: any;

  switch (type) {
    case "[object Date]":
      cloned = new Date(value);
      break;

    case "[object RegExp]":
      cloned = new RegExp(value.source, value.flags);
      break;

    case "[object Map]":
      cloned = new Map();
      map.set(value, cloned);
      value.forEach((v: any, k: any) => {
        cloned.set(
          structuredClonePolyfill(k, options, map),
          structuredClonePolyfill(v, options, map)
        );
      });
      return cloned;

    case "[object Set]":
      cloned = new Set();
      map.set(value, cloned);
      value.forEach((v: any) => {
        cloned.add(structuredClonePolyfill(v, options, map));
      });
      return cloned;

    case "[object ArrayBuffer]":
      if (transferSet.has(value)) {
        // zero-copy transfer (cannot detach in JS)
        cloned = value;
      } else {
        cloned = value.slice(0);
      }
      break;

    case "[object DataView]":
      cloned = new DataView(
        structuredClonePolyfill(value.buffer, options, map),
        value.byteOffset,
        value.byteLength
      );
      break;

    case "[object Uint8Array]":
    case "[object Int8Array]":
    case "[object Uint8ClampedArray]":
    case "[object Uint16Array]":
    case "[object Int16Array]":
    case "[object Uint32Array]":
    case "[object Int32Array]":
    case "[object Float32Array]":
    case "[object Float64Array]":
      cloned = new (value as any).constructor(
        structuredClonePolyfill(value.buffer, options, map),
        value.byteOffset,
        value.length
      );
      break;

        case "[object Error]":
      cloned = new ((value as Error).constructor as any)(value.message);
      (cloned as Error).stack = value.stack;
      break;

    case "[object Array]":
      cloned = [];
      break;

    default:
      if (value instanceof Function) {
        throw new DOMException("Function cannot be cloned", "DataCloneError");
      }
      cloned = Object.create(Object.getPrototypeOf(value));
  }

  map.set(value, cloned);

  for (const key of Reflect.ownKeys(value)) {
    cloned[key] = structuredClonePolyfill(value[key], options, map);
  }

  return cloned;
}
