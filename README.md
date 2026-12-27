# botarena-bidding

Deterministic bidding strategy for the BotArena sealed-bid delivery duel, built for make.fun's `u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3` bounty.

## Strategy

- Passes whenever `size > capacity` or `ceiling <= 3 * size`.
- Otherwise bids a deterministic integer in `[3 * size + 1, ceiling]` scaled by remaining capacity per remaining order, shaded down by 1 in seat 2 (where seat 1 wins ties).

## Run it

```sh
node main.ts
```
