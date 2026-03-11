import { describe, it, expect } from "vitest";
import { shuffle } from "./session-engine";

describe("shuffle", () => {
  it("returns array of same length", () => {
    const arr = [1, 2, 3, 4, 5];
    const out = shuffle(arr);
    expect(out).toHaveLength(arr.length);
    expect(out.sort()).toEqual([1, 2, 3, 4, 5].sort());
  });

  it("with seed is deterministic", () => {
    const arr = [1, 2, 3];
    const a = shuffle([...arr], 42);
    const b = shuffle([...arr], 42);
    expect(a).toEqual(b);
  });
});
