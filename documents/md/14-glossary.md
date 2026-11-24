# Glossary

| Term | Meaning |
|---|---|
| Blast radius | What else could be affected by a change. Here: questions plus edges derived only from supplied manifests |
| BlastMap | The dependency graph (nodes, edges, certainty) built from the manifests |
| Corpus | Labelled test inputs with expected rule IDs; here, 50 author-written cases |
| Desired state | What files say should exist. Not what is running |
| Drift | Difference between desired and live state. Not detected by this tool |
| Evidence state | `VERIFIED_STATIC`, `DECLARED_NOT_VERIFIED`, `NOT_TESTED`, `NOT_RUN`, `FAILED`... |
| Gate | The review outcome: `BLOCKED` or `HUMAN_REVIEW_REQUIRED`. Never an approval |
| HUMAN_REVIEW_REQUIRED | No blocker under the chosen profile; a person must decide |
| Identity (resource) | `apiGroup/kind/namespace/name` |
| lineConfidence | `exact`, `parent` or `unknown` source-line certainty |
| MCP | Model Context Protocol, used by IDE agents to call tools |
| New vs persistent | Finding absent vs present in BEFORE |
| Profile | `development`, `staging`, `production`: which severities block |
| Redaction | Replacing a sensitive value with `[redacted]` before it is stored |
| Rollback Ledger | The five rollback prerequisites and their (never verified) states |
| Seal | Unkeyed SHA-256 over canonical JSON. Tamper evidence, not a signature |
| Skill | A portable `SKILL.md` instruction file for an AI coding assistant |
| Specialist agent | A role file describing a narrow review task; instructions, not a separate model |
| Static analysis | Examining files without running anything |
| Truncated | A plan larger than the summarised window; flagged, not hidden |
| UNKNOWN | A dependency or fact that the supplied files do not establish |
