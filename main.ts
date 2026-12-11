import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The excuse: the exact thing that differed is the mock — locally every
// request was answered by a test double hardcoded to succeed, so the code
// never met a refusal until real users arrived.
const ENTRY =
  "It works on my machine — I tested it at 3 a.m. against a mock API that always says yes; production, rudely, has opinions and real users.";

// It Works on My Machine: One Line Excuse — judge brief:
// A single line, at most 200 characters: the excuse that comes right after
// "it works on my machine" when it fails in production, in a demo, or on
// anyone else's machine. Lines are compared two at a time; the judge picks
// the line that is funnier, more specific and more relatable. A specific
// confession beats a generic one: name the exact thing that differed.
//
// Self-check gate: the entry must be 1-200 chars, a single non-blank line.
const MIN_CHARS = 1;
const MAX_CHARS = 200;
function validateEntry(entry: string): number {
  const chars = [...entry];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(
      `entry is ${chars.length} characters, must be ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (entry.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  return chars.length;
}

const charCount = validateEntry(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = `${outDir}/entry.txt`;
writeFileSync(outPath, ENTRY, "utf8");

// Read-back verification: the file must be byte-for-byte identical,
// compared as raw bytes so no encoding normalisation can hide a change.
function verifyReadBack(path: string, expected: string): void {
  const readBack = readFileSync(path);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (!readBack.equals(expectedBytes)) {
    throw new Error("read-back mismatch: entry.txt does not match ENTRY");
  }
}

verifyReadBack(outPath, ENTRY);
console.log(
  `wrote ${charCount} characters to ${outPath} (verified byte-for-byte)`,
);
