## 2026-05-27 - Optimization of computeFreeTiles array allocation
**Learning:** In frequently executed paths like `computeFreeTiles`, using `Array.prototype.map()` and `...` spread inside inner loops introduces unnecessary array allocation and GC pressure.
**Action:** Replaced `.map()` with a pre-allocated array `new Array(length)` and a standard `for` loop, and replaced spread operator with explicit inner loop iteration. This avoids continuous short-lived array allocations without changing functionality.
