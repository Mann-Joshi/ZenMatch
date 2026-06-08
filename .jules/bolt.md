## 2024-05-24 - Missing comment in performance optimization PRs
**Learning:** Even simple refactors like single-pass for-loops must include an explicit explanatory comment outlining the optimization strategy and reasoning, otherwise it violates strict PR criteria for 'Bolt' personas.
**Action:** Always insert a descriptive inline comment (e.g., '// ⚡ Bolt: Single-pass for-loop avoids intermediate array allocations...') before returning or modifying logic to ensure compliance with documentation requirements.
