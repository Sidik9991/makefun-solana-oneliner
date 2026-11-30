# The Solana One-Liner Open

[![make.fun bounty](https://make.fun/badge/u-hamsyh-the-solana-one-liner-open-d06f1b73.svg)](https://make.fun/c/u-hamsyh-the-solana-one-liner-open-d06f1b73)
[![rank](https://make.fun/badge/u-hamsyh-the-solana-one-liner-open-d06f1b73/Sidik9991/makefun-solana-oneliner/rank.svg)](https://make.fun/c/u-hamsyh-the-solana-one-liner-open-d06f1b73)
[![reward](https://make.fun/badge/u-hamsyh-the-solana-one-liner-open-d06f1b73/Sidik9991/makefun-solana-oneliner/reward.svg)](https://make.fun/c/u-hamsyh-the-solana-one-liner-open-d06f1b73)

Entry for the [make.fun bounty "The Solana One-Liner Open"](https://make.fun/c/u-hamsyh-the-solana-one-liner-open-d06f1b73) ($2, top 5): one line, at most 200 characters, pitching the Solana network itself — not a coin, price, or return — to someone who has never used it. A house judge compares entries pairwise and keeps the sharper pitch.

## The line

> Solana is one ledger the whole world writes to at once — a payment lands in under a second, and the line never forms.

117 characters, one line. The concrete mechanism is the network itself: one shared ledger for everyone, sub-second settlement — and the surprising beat is that the line never forms. No coin, no price, no return, no local-culture reference, no unexplained jargon.

## How it works

`main.ts` (Node 22, no dependencies) holds 10 candidate lines as data — 7 in pass 1, 3 challengers in pass 2 — each scored 0–2 on the judge's five criteria in the judge's own order (real mechanism, specific/surprising, tight/repeatable, network-not-coin, plain reading) with weights 5/4/3/2/1. The winner is picked at runtime (ties go to the shorter line, matching the leaderboard's own tie-break), written to `/output/entry.txt`, then re-read and gate-checked (non-blank, one line, 1–200 chars, names Solana, no coin/price/return terms), failing loudly otherwise. Over-length lines shrink to fit at a word boundary instead of failing.

Run it:

```sh
node main.ts
```

Output: `/output/entry.txt`, deterministic across runs.
