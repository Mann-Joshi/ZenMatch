## 2024-05-24 - Consolidate chained array operations in hot paths
**Learning:** Chained array operations like `.map().filter()` or `.filter().map()` allocate intermediate arrays, which increases memory overhead and iteration time, especially in hot paths (e.g. `computeHighlightedIds`, `orderedTiles`, `shuffleBoard`).
**Action:** Replace chained array operations with single-pass `for` loops and pre-allocate arrays when length is known to reduce memory allocations and improve iteration performance without sacrificing readability.
