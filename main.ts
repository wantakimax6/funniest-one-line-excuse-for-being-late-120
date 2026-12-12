// The Funniest One-Line Excuse for Being Late
//
// One dry, specific, surprising excuse: the barista misspelled the
// narrator's name so badly on the cup that the narrator stayed behind
// to legally become that person. The humour turns on escalation — a
// small everyday annoyance (a wrong name on a coffee cup) answered
// with an absurdly bureaucratic commitment (a legal name change) —
// and on how human it feels: anyone who has stared at a mangled
// name on a cup knows the exact moment of disbelief this exaggerates.
//
// This program writes exactly that line to /output/entry.txt (or to
// $MAKEFUN_OUTPUT_DIR/entry.txt when the grader sets it). Node
// standard library only; run it from any working directory:
//
//   node main.ts

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LINE =
  "The barista spelled my name so wrong I stayed to legally become that person.";

// The sealed gate accepts UTF-8 text of 1 to 120 characters, not only
// whitespace, on a single line. Validate the same rules here so a bad
// line fails loudly at build time instead of silently at grading time.
function validateLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  // Count Unicode code points, not UTF-16 code units: the gate counts
  // characters, and an emoji or an em dash is one character, not two.
  const length = Array.from(line).length;
  if (length < 1 || length > 120) {
    throw new Error(`entry must be 1 to 120 characters, got ${length}`);
  }
  // A single line means no line breaks anywhere, including the Unicode
  // line and paragraph separators.
  if (/[\n\r\u2028\u2029]/.test(line)) {
    throw new Error("entry must be a single line");
  }
  // Trailing whitespace is invisible in the output file but still counts
  // toward the 120-character limit, so reject it rather than trimming
  // silently and changing what the author wrote.
  if (line !== line.trimEnd()) {
    throw new Error("entry must not end with whitespace");
  }
  // Leading whitespace is just as invisible and just as costly against
  // the character limit, and it would make the judged line start with
  // a blank the author never intended.
  if (line !== line.trimStart()) {
    throw new Error("entry must not start with whitespace");
  }
  // Control characters (tabs, escape sequences, NULs) are not printable
  // text: the gate reads UTF-8 text, and a stray control byte could be
  // stripped or mangled between the file and the judge, changing the
  // line that actually gets read.
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry must not contain control characters");
  }
}

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    return fromEnv;
  }
  return "/output";
}

try {
  validateLine(LINE);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}

const dir = outputDir();
mkdirSync(dir, { recursive: true });
const outPath = join(dir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");
// Pin the output mode to 0644 regardless of the umask the grader runs
// with, so the scorer can always read entry.txt back.
chmodSync(outPath, 0o644);

// Read the file back and confirm what landed on disk is byte-identical
// to the validated line: a truncated or mangled write must fail loudly
// here instead of reaching the grader as a wrong entry.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  fail(
    `entry.txt on disk does not match the validated line ` +
      `(wrote ${Array.from(LINE).length} chars, ` +
      `read back ${Array.from(written).length} chars)`,
  );
}

console.log(`wrote ${Array.from(LINE).length} characters to ${outPath}`);
