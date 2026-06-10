## 2024-06-25 - Unified blocker checks for computeFreeTiles
**Learning:** Mahjong board tiles often check top, left, and right blockers independently by recalculating near tiles. Iterating all directions simultaneously and doing an early return reduces overhead dramatically.
**Action:** When performing spatial calculations with overlaps, unify multi-directional sweeps and early-return immediately when blocked, avoiding redundant loops and allocations.
