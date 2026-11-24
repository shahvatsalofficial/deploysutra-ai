# How it works

## The whole system on one page

@@diagram:pipeline@@

Everything left of the report is deterministic code over files you supply. Nothing is executed, fetched or sent anywhere.

## Layers
@@html:layers@@

| Module | Responsibility |
|---|---|
| `util.mjs` | SHA-256, canonical JSON, `seal`/`verify`, safe bounded file reads |
| `yaml.mjs` | Strict YAML subset with exact line maps and multi-document streams |
| `manifest.mjs` | Ingestion, JSON line maps, semantic diff with redaction |
| `rules.mjs` | 19 rules, profiles, per-resource checks |
| `blast.mjs` | Dependency edges from the manifests you supplied |
| `assess.mjs` | Snapshot comparison, gate, rollback model, plan summary |
| `corpus.mjs` | 50 labelled rule cases |
| `audit.mjs` | The independent self-audit |

## Step by step

1. **Read safely.** One regular file, under 1 MiB, no symlinks, at most 200 documents. A file that breaks a rule is refused, not trimmed.
2. **Parse strictly.** A small YAML subset with exact line numbers. Anything unsupported (anchors, templates, block scalars...) is an error naming the line, never silently skipped.
3. **Match resources.** By group, kind, namespace and name. Extras are *added* or *removed*.
4. **Diff the whole object.** Containers are matched by name, so reordering is not a change. Sensitive values become `[redacted]`.
5. **Check rules twice.** Over BEFORE and AFTER, so each finding is **new** or **persistent**.
6. **Map the blast radius.** Edges only from what you supplied; everything else is `UNKNOWN`.
7. **Compute the gate.** Next section.
8. **Seal and render.** A SHA-256 seal over canonical JSON, then HTML, Markdown and JSON.

## How the gate decides

@@diagram:gate@@

@@html:gates@@

The profile decides which severities block:

@@html:profiles@@

## BlastMap: what is connected

@@html:blastmap@@

## Rollback Ledger

@@html:ledger@@

## The self-audit

@@diagram:audit@@

`deploysutra audit` measures the tool against itself and writes MD, HTML and JSON. It plants canary secrets and searches every output for them, feeds hostile YAML and seeded mutations to the parser, checks determinism and tamper detection, and verifies that no input can reach any gate other than `BLOCKED` or `HUMAN_REVIEW_REQUIRED`.

## Design decisions

| Decision | Why | Trade-off |
|---|---|---|
| Zero dependencies, hand-written YAML subset | No supply-chain surface; fails loudly | Not full YAML; render Helm/Kustomize first |
| Two-state gate | Static checks cannot prove safety | People may want a green light |
| Persistent findings block too | Old HIGH risk is still risk | Noisy for legacy manifests: use the `development` profile or fix them |
| Desired state only, no cluster | No credentials, reproducible | Cannot see live drift |
| Unkeyed SHA-256 seal | Works offline, no keys | Tamper evidence, not authenticity |
| Audit kept out of the core index | Core has no subprocess API | One extra import path |

## Extending it
New rules get an ID, severity, remediation and a corpus case. Skills may only name real commands and real rule IDs (a test enforces it). Future adapters (OPA, Helm rendering, live read-only collectors) must be separate, opt-in and sandboxed.
