## 2026-07-06 - Consolidating Array Operations
**Learning:** Chained array operations like `.map().filter()` or `.filter().filter().map()` incur significant memory allocation overhead by creating intermediate arrays.
**Action:** When working with large arrays in hot paths (like rendering loops or store updates), consolidate these operations into a single-pass `for` loop to avoid intermediate allocations.
