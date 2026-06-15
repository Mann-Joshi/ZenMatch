## 2024-05-14 - Optimize `computeFreeTiles` Array Allocations and Blocker Pass

**Learning:** Combining multiple small directional spatial checks (e.g. `hasTopBlocker`, `hasSideBlocker`) into a single unified pass with an early exit avoids creating multiple small arrays for grid queries. Additionally, switching from `Map<string, Tile[]>` to `Record<string, Tile[]>` yields faster key lookups in tight loops over string-based ids in this architecture. Eliminating `Array.prototype.map()` and `Array.prototype.filter()` from the main compute tick drastically lowers overhead since it's frequently invoked during both hint generation and state updates.

**Action:** Whenever iterating across the game board's heavily partitioned `TileBuckets`, use unified array loops checking conditions comprehensively instead of chaining separate grid queries. For tile indexing by string keys, favor `Record` objects over `Map`.
