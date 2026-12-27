// Five More Minutes, I Swear — the snooze negotiation, 27 Dec 2026.
// Revision pass: modelled as a tiny bargaining table where each offer is
// a row, and the final line is whatever survives the table.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 160;

interface Offer {
  readonly spoken: string;
  readonly glue: string;
}

// The order is the comedy: the lie opens, the snooze terms follow, and the
// wildly disproportionate promise closes the deal nobody honours.
const table: readonly Offer[] = [
  { spoken: "Five more minutes, I swear", glue: " — " },
  { spoken: "snooze once and I'll actually get up, make coffee", glue: ", " },
  { spoken: "and never blame you for my life choices again", glue: "." },
];

function settle(offers: readonly Offer[]): string {
  return offers.map((offer) => offer.spoken + offer.glue).join("");
}

function guard(line: string): void {
  const problems: string[] = [];
  if (line.length === 0) problems.push("empty");
  if (line.length > MAX_CHARS) problems.push(`${line.length} chars over ${MAX_CHARS}`);
  if (/[\r\n]/.test(line)) problems.push("more than one line");
  if (line.startsWith(" ") || line.endsWith(" ")) problems.push("padded");
  if (line.split("  ").length > 1) problems.push("double space");
  // One sentence only: a single full stop, and it must be the last char.
  const stops = line.split(".").length - 1;
  if (stops !== 1 || !line.endsWith(".")) problems.push("not one sentence");
  // The bargain needs all three beats: lie, snooze, promise.
  for (const beat of ["Five more minutes", "snooze once", "life choices again"]) {
    if (!line.includes(beat)) problems.push(`missing beat: ${beat}`);
  }
  if (problems.length > 0) throw new Error(`alarm entry rejected: ${problems.join(", ")}`);
}

const negotiated = settle(table);
guard(negotiated);

const target = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(target, { recursive: true });
writeFileSync(join(target, "entry.txt"), negotiated, "utf8");
