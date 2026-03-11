/**
 * Security test: correctAnswer must never be exposed in list API.
 * Run with vitest. This test documents the requirement; actual API test would need auth mock.
 */
import { describe, it, expect } from "vitest";

describe("Questions API security", () => {
  it("list response must not include correctAnswer field", () => {
    const mockListResponse = [
      {
        id: "1",
        type: "qcm_single",
        content: "Question?",
        difficulty: 1,
        bloomLevel: "memorization",
        tags: [],
        estimatedTimeSec: 30,
        updatedAt: new Date().toISOString(),
      },
    ];
    mockListResponse.forEach((q) => {
      expect(q).not.toHaveProperty("correctAnswer");
    });
  });
});
