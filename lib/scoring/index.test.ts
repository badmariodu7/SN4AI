import { describe, it, expect } from "vitest";
import {
  scoreQcmSingle,
  scoreCodeComplete,
  scoreQuestion,
} from "./index";

describe("scoreQcmSingle", () => {
  it("returns 1 when selected matches correct", () => {
    const r = scoreQcmSingle({ selected: "a" }, { selected: "a" });
    expect(r.isCorrect).toBe(true);
    expect(r.scoreAwarded).toBe(1);
  });

  it("returns 0 when selected does not match", () => {
    const r = scoreQcmSingle({ selected: "a" }, { selected: "b" });
    expect(r.isCorrect).toBe(false);
    expect(r.scoreAwarded).toBe(0);
  });

  it("returns 0 when answer is empty", () => {
    const r = scoreQcmSingle({ selected: "a" }, null);
    expect(r.isCorrect).toBe(false);
    expect(r.scoreAwarded).toBe(0);
  });

  it("caps at 0 when penalty applied for wrong answer", () => {
    const r = scoreQcmSingle(
      { selected: "a" },
      { selected: "b" },
      { penaltyWrong: 0.25 }
    );
    expect(r.isCorrect).toBe(false);
    expect(r.scoreAwarded).toBe(0);
  });
});

describe("scoreCodeComplete", () => {
  it("returns 1 when all blanks match", () => {
    const r = scoreCodeComplete(
      { blanks: ["seq", "mean"] },
      { blanks: ["seq", "mean"] }
    );
    expect(r.isCorrect).toBe(true);
    expect(r.scoreAwarded).toBe(1);
  });

  it("returns partial score when some blanks match", () => {
    const r = scoreCodeComplete(
      { blanks: ["seq", "mean"] },
      { blanks: ["seq", "median"] }
    );
    expect(r.isCorrect).toBe(false);
    expect(r.scoreAwarded).toBe(0.5);
  });

  it("is case-insensitive", () => {
    const r = scoreCodeComplete(
      { blanks: ["Seq"] },
      { blanks: ["seq"] }
    );
    expect(r.scoreAwarded).toBe(1);
  });

  it("returns 0 when no blanks given", () => {
    const r = scoreCodeComplete({ blanks: ["seq"] }, null);
    expect(r.scoreAwarded).toBe(0);
  });
});

describe("scoreQuestion", () => {
  it("dispatches qcm_single", () => {
    const r = scoreQuestion(
      "qcm_single",
      { selected: "b" },
      { selected: "b" }
    );
    expect(r.isCorrect).toBe(true);
    expect(r.scoreAwarded).toBe(1);
  });

  it("dispatches code_complete", () => {
    const r = scoreQuestion(
      "code_complete",
      { blanks: ["seq"] },
      { blanks: ["seq"] }
    );
    expect(r.isCorrect).toBe(true);
    expect(r.scoreAwarded).toBe(1);
  });

  it("returns 0 for unknown type", () => {
    const r = scoreQuestion("unknown", {}, {});
    expect(r.isCorrect).toBe(false);
    expect(r.scoreAwarded).toBe(0);
  });
});
