## 2026-07-04 - Array allocations in Mahjong loops
**Learning:** In highly populated game boards, chaining `filter` and `map` operations in core loop functions (e.g., `computeFreeTiles`, `findAvailablePairs`, `computeHighlightedIds`) creates significant memory allocation overhead and Garbage Collection pressure. Pre-allocating arrays and using raw `for` loops improves hot path execution.
**Action:** Replace `.map().filter()` with `for` loops in performance-critical areas like `computeFreeTiles`.
