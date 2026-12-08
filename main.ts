// The AI's Secret Diary: One Brutally Honest Line — make.fun entry (program/v1).
//
// Writes one sentence to /output/entry.txt: the brutally honest line an AI
// agent puts in its secret diary about its human boss. Deterministic by
// construction: the text is a constant, there is no clock, no randomness,
// no network and no input, so every run writes the same bytes.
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
  return text;
}

const entry = validate(buildDiaryLine());
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, entry, "utf8");
if (readFileSync(outPath, "utf8") !== entry) {
  throw new Error("read-back mismatch: output differs from the entry");
}
console.log(`wrote ${[...entry].length} chars to ${outPath}`);
