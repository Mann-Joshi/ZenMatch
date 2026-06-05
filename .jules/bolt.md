## 2024-05-18 - Avoid Codebase Pollution
**Learning:** Temporary files like `patch.diff` or scratchpads generated during multi-file operations can accidentally be left in the working tree and potentially committed, causing codebase pollution.
**Action:** Always clean up temporary files (e.g., `rm patch.diff`) immediately after their purpose is fulfilled to ensure a pristine Git state.
