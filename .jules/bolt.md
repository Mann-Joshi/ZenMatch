
## $(date +%Y-%m-%d) - Unified grid traversal in computeFreeTiles avoids intermediate array allocations
**Learning:** `Array.prototype.push(...bucket)` operations within nested loops, like in `getNearbyTiles` during freeness evaluation, significantly inflate GC pressure and memory allocations when invoked repeatedly for large arrays.
**Action:** Instead of fetching buckets into intermediate candidate arrays to pass to high-level array methods (like `.some()`), unify overlapping multi-directional collision checks into a single-pass grid traversal that directly loops over buckets. When done along with replacing `.map()` with pre-allocated arrays, it significantly improves iteration speed for hot paths like board evaluation.
