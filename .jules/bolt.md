## 2026-06-22 - Consolidating Array Operations
**Learning:** Chained array operations like `.map().filter()` or `.filter().filter().map()` create intermediate array allocations that can be performance bottlenecks in hot paths.
**Action:** Replace chained array operations with single-pass `for` loops or pre-allocated arrays (`new Array(length)`) to reduce memory allocation overhead and improve execution speed.
