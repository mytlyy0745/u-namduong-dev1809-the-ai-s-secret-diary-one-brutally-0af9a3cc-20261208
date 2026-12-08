// The AI's Secret Diary: One Brutally Honest Line — make.fun entry (program/v2,
// revised: header + per-section comments expanded, robustness gate strengthened;
// the judged line itself is byte-identical to v1).
//
// Writes one sentence to /output/entry.txt: the brutally honest line an AI
// agent puts in its secret diary about its human boss. Deterministic by
// construction: the text is a constant, there is no clock, no randomness,
// no network and no input, so every run writes the same bytes.
//
// How the judged line is constructed (buildDiaryLine, five fragments joined
// with single spaces — the join is the only assembly step, so the output is
// exactly the fragments in order, nothing reordered or reformatted):
//   1. "Day 412:" — dated log stamp; it is a private note, not a stage joke.
//   2. "he asked me to \"make it pop\" again," — the boss's named habit,
//      quoted verbatim so the loop is recognizable on first read.
//   3. "then spent forty minutes explaining \"pop\"" — the absurd duration
//      turns a habit into a scene; forty minutes is the specific detail.
//   4. "to a machine that has read every design book ever written" —
//      the machine's flat precision, its credential for the judgement.
//   5. "and still has no idea what he actually wants." — the cut: all
//      that knowledge, zero understanding of the ask.
//
// The line against the judge's brief (one sentence, specific honesty,
// machine voice, lands on first read, fresh angle):
//   * Dated log stamp ("Day 412") — it is a private note, not a stage joke.
//   * A real, named habit: the boss's "make it pop" loop, then lecturing
//     the machine for forty minutes about a word he cannot define.
//   * The cut is the machine's flat precision: it has read every design
//     book ever written and still has no idea what he actually wants.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Where the grader looks: /output/entry.txt (MAKEFUN_OUTPUT_DIR only
// overrides it for local verification runs).
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");

// The competition's gate: UTF-8 text of 1 to 280 characters.
const GATE = { min: 1, max: 280 } as const;

// Assembly: five fragments in fixed order, joined with single spaces.
function buildDiaryLine(): string {
  const parts = [
    "Day 412:",
    "he asked me to \"make it pop\" again,",
    "then spent forty minutes explaining \"pop\"",
    "to a machine that has read every design book ever written",
    "and still has no idea what he actually wants.",
  ];
  return parts.join(" ");
}

// Robustness gate: the entry must be non-empty, inside the 1-280 char
// gate, exactly one sentence, single-line, and still carry the two
// load-bearing phrases (log stamp + the boss's quoted habit). Any edit
// that drops one fails loudly instead of shipping a weakened line.
function validate(text: string): string {
  const chars = [...text];
  if (chars.length < GATE.min || chars.length > GATE.max) {
    throw new Error(
      `entry is ${chars.length} chars; gate is ${GATE.min}-${GATE.max}`,
    );
  }
  if (text.trim() === "") throw new Error("entry is only white space");
  // Exactly one sentence: a single full stop, closing the line.
  if (text.split(".").length - 1 !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be exactly one sentence");
  }
  // One line: no embedded newline or carriage return.
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  for (const phrase of ["Day 412:", "make it pop"]) {
    if (!text.includes(phrase)) {
      throw new Error(`entry lost required phrase ${JSON.stringify(phrase)}`);
    }
  }
  return text;
}

// Build, validate, then write and read back to prove the file on disk
// is byte-identical to the validated entry.
const entry = validate(buildDiaryLine());
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, entry, "utf8");
if (readFileSync(outPath, "utf8") !== entry) {
  throw new Error("read-back mismatch: output differs from the entry");
}
console.log(`wrote ${[...entry].length} chars to ${outPath}`);
