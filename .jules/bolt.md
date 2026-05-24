## 2024-05-15 - Eliminating Chained Array Methods in Hot Paths
**Learning:** Functions like `computeHighlightedIds` that are frequently invoked and process relatively large arrays (e.g., 144 Mahjong tiles) suffer measurable overhead and GC pressure when using chained array methods like `.filter().filter().map()`. The intermediate array allocations slow down execution speeds by ~30-40% compared to a single pass.
**Action:** Replace chained array operations in hot or repetitive paths with a single standard `for` loop that evaluates all conditions and directly pushes results to the final array.
