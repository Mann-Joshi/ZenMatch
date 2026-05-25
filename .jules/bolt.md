## 2024-05-26 - Pre-allocated Arrays in Core Logic Hot Paths
**Learning:** In heavily executed spatial/game logic functions like `computeFreeTiles`, using `Array.prototype.map()` causes significant memory allocation overhead and GC pressure. Additionally, using spread operators `...` on buckets in loops can cause stack overflow and iteration overhead.
**Action:** Replace `.map()` and `.filter()` chains with standard `for` loops using pre-allocated arrays (`new Array(length)`), and avoid spread operators when copying buckets to significantly reduce memory churn in hot paths.
