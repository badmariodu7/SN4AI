/**
 * R sandbox: WebR (client-side WASM) or Docker (server-side).
 * R_SANDBOX_TYPE env: 'webr' | 'docker'
 * For MVP we do not execute student code in sandbox from server; scoring uses stored correctAnswer.
 * This module provides the interface for future WebR/Docker execution.
 */

export type SandboxType = "webr" | "docker";

export function getSandboxType(): SandboxType {
  const t = process.env.R_SANDBOX_TYPE?.toLowerCase();
  if (t === "docker") return "docker";
  return "webr";
}

/**
 * Run R code in sandbox (Docker only from server). WebR runs in browser.
 * Returns stdout, stderr, and exit code. For MVP this is not used for scoring.
 */
export async function runRCodeServer(
  _code: string,
  _timeoutMs?: number
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const type = getSandboxType();
  if (type === "webr") {
    return {
      stdout: "",
      stderr: "WebR runs in browser only. No server-side execution.",
      exitCode: 1,
    };
  }
  // Docker: would call container with code, no network/FS. Stub for MVP.
  return {
    stdout: "",
    stderr: "Docker sandbox not implemented in MVP. Use WebR in client.",
    exitCode: 1,
  };
}
