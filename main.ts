/**
 * Deterministic BotArena Bidding Strategy
 *
 * How it chooses a bid:
 * 1. Computes the bot's cost as 3 * size. If size > capacity or ceiling <= cost,
 *    no valid bid exists, so it outputs "pass".
 * 2. Otherwise, it computes a deterministic bid in [cost + 1, ceiling]:
 *    - Estimates capacity scarcity from remaining capacity vs. remaining orders.
 *    - Scales the bid between cost + 1 and ceiling based on scarcity.
 *    - Shades down by 1 point when in seat 2 (since seat 1 wins ties), clamped
 *      to [cost + 1, ceiling].
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });

const files = readdirSync(inputDir).filter((f) => f.endsWith('.in'));
if (files.length === 0) {
  throw new Error(`No .in file found in ${inputDir}`);
}

const inputFile = files[0];
const id = inputFile.slice(0, -3);
const raw = readFileSync(join(inputDir, inputFile), 'utf8').trim();
const lines = raw.split(/\r?\n/);
const n = Number.parseInt(lines[0], 10);

const out: string[] = new Array(n);

for (let i = 0; i < n; i++) {
  const parts = lines[i + 1].trim().split(/\s+/);
  const order = Number.parseInt(parts[0], 10);
  const size = Number.parseInt(parts[1], 10);
  const ceiling = Number.parseInt(parts[2], 10);
  const capacity = Number.parseInt(parts[3], 10);
  const seat = Number.parseInt(parts[4], 10);

  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    out[i] = 'pass';
    continue;
  }

  const minBid = cost + 1;
  const room = ceiling - minBid;

  // Deterministic scarcity-aware bid: bid higher when capacity is scarce
  const remainingOrders = Math.max(1, 30 - order + 1);
  const avgCapacityPerOrder = capacity / remainingOrders;
  const scarcity = avgCapacityPerOrder < 1.0 ? 0.65 : avgCapacityPerOrder < 2.0 ? 0.45 : 0.25;

  let bid = minBid + Math.floor(room * scarcity);
  if (seat === 2 && bid > minBid) {
    bid -= 1;
  }
  if (bid < minBid) bid = minBid;
  if (bid > ceiling) bid = ceiling;

  out[i] = String(bid);
}

writeFileSync(join(outputDir, `${id}.out`), out.join('\n') + '\n', 'utf8');
