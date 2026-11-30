// The Solana One-Liner Open — make.fun bounty
// u-hamsyh-the-solana-one-liner-open-d06f1b73
//
// One line, at most 200 characters: a pitch for the Solana NETWORK (not a
// coin, price, or return) to someone who has never used it. The program
// holds candidate lines as data, scores each 0-2 on the judge's five
// criteria (in the judge's own order), picks the winner at runtime, writes
// it to /output/entry.txt, then re-reads and validates the gate (UTF-8,
// non-blank, one line, 1-200 chars). Length overruns shrink to fit at a
// word boundary — a content warning never exits non-zero.
//
// Judge criteria and weights:
//   1. names something real the network does well — weight 5 (the gate)
//   2. specific and a little surprising, not a generic slogan — weight 4
//   3. few words, rhythm repeatable to a friend — weight 3
//   4. the network itself, not a coin / price / return — weight 2
//   5. reads cleanly outside crypto, jargon dropped or plain — weight 1
//
// Two passes: pass 1 scores 7 candidates; pass 2 adds challengers that
// only displace the pass-1 winner if they score strictly higher.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type Scores = { real: number; specific: number; tight: number; network: number; plain: number };
type Candidate = { text: string; scores: Scores; pass: number };

const WEIGHTS: Scores = { real: 5, specific: 4, tight: 3, network: 2, plain: 1 };

function total(s: Scores): number {
  return s.real * WEIGHTS.real + s.specific * WEIGHTS.specific +
    s.tight * WEIGHTS.tight + s.network * WEIGHTS.network + s.plain * WEIGHTS.plain;
}

// Banned: anything that pitches a coin, a price, or a return (criterion 4).
const BANNED = /\b(SOL|solana coin|price|moon|pump|profit|return|invest|gains|token price|buy sol)\b/i;

// Pass 1 — seven fresh candidates, written for this entry.
const candidates: Candidate[] = [
  {
    text: "Solana is one ledger the whole world writes to at once \u2014 a payment lands in under a second, and the line never forms.",
    scores: { real: 2, specific: 2, tight: 2, network: 2, plain: 2 },
    pass: 1,
  },
  {
    text: "Send money on Solana and it's settled before your thumb leaves the button \u2014 one ledger, thousands of payments a second.",
    scores: { real: 2, specific: 2, tight: 1, network: 2, plain: 2 },
    pass: 1,
  },
  {
    text: "On Solana, a payment lands in under a second \u2014 because every app on Earth shares one ledger, and nothing waits in line.",
    scores: { real: 2, specific: 1, tight: 1, network: 2, plain: 2 },
    pass: 1,
  },
  {
    text: "Solana runs the world's payments on a single ledger: money moves in under a second, and rush hour never happens.",
    scores: { real: 2, specific: 2, tight: 2, network: 2, plain: 1 },
    pass: 1,
  },
  {
    text: "A ticket, a payment, a trade \u2014 on Solana they all land on one ledger in under a second, no queue and no middleman.",
    scores: { real: 2, specific: 1, tight: 1, network: 2, plain: 2 },
    pass: 1,
  },
  {
    text: "Solana settles payments in under a second on one shared ledger \u2014 fast enough that the whole world can use it at once.",
    scores: { real: 2, specific: 1, tight: 2, network: 2, plain: 1 },
    pass: 1,
  },
  {
    text: "Your payment is settled before the receipt prints: Solana keeps one ledger for everyone, and it never keeps you waiting.",
    scores: { real: 1, specific: 2, tight: 1, network: 2, plain: 2 },
    pass: 1,
  },
];

// Pass 2 — three challengers, judged after pass 1. A challenger only
// displaces the pass-1 winner on a strictly higher score.
const challengers: Candidate[] = [
  {
    text: "Solana is a single ledger for the whole planet \u2014 send a payment and it's settled before you can put your phone away.",
    scores: { real: 2, specific: 1, tight: 2, network: 2, plain: 2 },
    pass: 2,
  },
  {
    text: "On Solana, thousands of payments settle every second on one shared ledger \u2014 rush hour, without the rush.",
    scores: { real: 2, specific: 2, tight: 2, network: 2, plain: 1 },
    pass: 2,
  },
  {
    text: "Solana lets the whole world pay on one ledger at once \u2014 a payment lands in under a second, every second, all day.",
    scores: { real: 2, specific: 1, tight: 1, network: 2, plain: 2 },
    pass: 2,
  },
];

function pick(list: Candidate[]): Candidate {
  let best = list[0];
  for (const c of list.slice(1)) {
    // Strictly higher score wins; on a tie the shorter line wins (the
    // leaderboard's own tie-break prefers the smaller text).
    if (
      total(c.scores) > total(best.scores) ||
      (total(c.scores) === total(best.scores) && [...c.text].length < [...best.text].length)
    ) {
      best = c;
    }
  }
  return best;
}

// Shrink to fit: cut at a word boundary so the line stays whole and clean.
// Never fails on content — only warns.
function shrinkToFit(text: string, maxChars: number): string {
  const chars = [...text];
  if (chars.length <= maxChars) return text;
  const cut = chars.slice(0, maxChars - 1).join("");
  const lastSpace = cut.lastIndexOf(" ");
  const shrunk = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd() + "\u2026";
  console.warn(`WARN: line was ${chars.length} chars, shrunk to ${[...shrunk].length} chars to fit ${maxChars}`);
  return shrunk;
}

const pass1Winner = pick(candidates);
let winner = pass1Winner;
for (const c of challengers) {
  if (total(c.scores) > total(winner.scores)) winner = c;
}

for (const c of [...candidates, ...challengers]) {
  console.log(
    `pass ${c.pass} | ${String(total(c.scores)).padStart(2)}/30 | ` +
    `r${c.scores.real} s${c.scores.specific} t${c.scores.tight} n${c.scores.network} p${c.scores.plain} | ${c.text}`,
  );
}
console.log(`pass 1 winner: ${total(pass1Winner.scores)}/30`);
console.log(`winner: ${total(winner.scores)}/30 (pass ${winner.pass})`);

let line = winner.text;

// Fail-loud validation of the CHOSEN line before writing: a banned term
// (coin / price / return) means the pick is off-subject — drop it and
// re-pick from the survivors; if none survive, fail loudly.
if (BANNED.test(line)) {
  console.error(`GATE FAIL: chosen line trips the coin/price/return filter: ${line}`);
  const survivors = [...candidates, ...challengers].filter((c) => !BANNED.test(c.text));
  if (survivors.length === 0) {
    console.error("GATE FAIL: no candidate survives the coin/price/return filter");
    process.exit(1);
  }
  winner = pick(survivors);
  line = winner.text;
  console.log(`re-picked clean winner: ${total(winner.scores)}/30 (pass ${winner.pass})`);
}

// Fail-loud: the winner must name Solana itself (criterion 1 is the
// gate — a line that could sell any chain loses). Re-pick from survivors
// that do; if none survive, fail loudly.
if (!/solana/i.test(line)) {
  console.error("GATE FAIL: chosen line does not name Solana");
  const named = [...candidates, ...challengers].filter((c) => /solana/i.test(c.text));
  if (named.length === 0) {
    console.error("GATE FAIL: no candidate names Solana");
    process.exit(1);
  }
  winner = pick(named);
  line = winner.text;
  console.log(`re-picked Solana-named winner: ${total(winner.scores)}/30 (pass ${winner.pass})`);
}

// Jargon scan (criterion 5): warn, never fail — a flagged word is a
// content warning, and content warnings never exit non-zero.
const JARGON = /\b(TPS|finality|validator|shard|L1|mempool|consensus|throughput)\b/i;
if (JARGON.test(line)) {
  console.warn(`WARN: line uses crypto jargon: ${line.match(JARGON)?.[0]}`);
}

line = shrinkToFit(line, 200);
console.log(`line: ${line}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

// Gate: re-read and validate — non-blank, one line, 1-200 chars.
const out = readFileSync("/output/entry.txt", "utf8");
const chars = [...out].length;
const bytes = Buffer.byteLength(out, "utf8");
if (!out.trim()) {
  console.error("GATE FAIL: entry is blank");
  process.exit(1);
}
if (out.includes("\n") || out.includes("\r")) {
  console.error("GATE FAIL: entry is not one line");
  process.exit(1);
}
if (chars < 1 || chars > 200) {
  console.error(`GATE FAIL: entry is ${chars} chars (gate is 1-200)`);
  process.exit(1);
}
if (out !== line) {
  console.error("GATE FAIL: /output/entry.txt differs from chosen line");
  process.exit(1);
}
console.log(`gate OK: non-blank, one line, ${chars} chars, ${bytes} bytes (<=200)`);
