## 2026-06-14 - Consolidating chained array operations in Zustand stores
**Learning:** Chained array operations like `.filter().filter().map()` in hot paths (like `computeHighlightedIds` during selection updates) cause unnecessary intermediate array allocations, increasing garbage collection pressure and potentially causing micro-stutters during gameplay.
**Action:** Replace chained array iterations with a single `for` loop in performance-critical state computations to reduce memory overhead and improve iteration speed.
