/**
 * Injects iteration guards into JavaScript code to prevent infinite while/for loops
 * from freezing the browser tab in kid-created programs.
 */
export function injectLoopGuard(code: string, maxIterations = 5000): string {
  if (!code || typeof code !== "string") {
    return "let __loopOps = 0;\n";
  }

  // Matches while (...) { and for (...) {
  const loopRegex = /(while\s*\([^)]*\)\s*\{|for\s*\([^)]*\)\s*\{)/g;
  const instrumented = code.replace(
    loopRegex,
    `$1 if (++__loopOps > ${maxIterations}) { throw new Error("LOOP_TIMEOUT"); } `
  );

  return `let __loopOps = 0;\n${instrumented}`;
}
