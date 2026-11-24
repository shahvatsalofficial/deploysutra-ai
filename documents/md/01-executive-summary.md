# What is DeploySutra AI?

DeploySutra AI answers one question before every release: **"What exactly changed, how risky is it, and can we get back if it goes wrong?"** It reads files you already have, works fully offline, and never deploys anything.

> Trace the Change. Prove the Risk. Deploy by Human Decision.

## The 60-second picture

@@diagram:pipeline@@

You give it two versions of your Kubernetes manifests (or an exported OpenTofu/Terraform plan). It lists every change with the exact source line, flags risky patterns with stable rule IDs, shows what else is connected, checks rollback evidence, and writes a report as **HTML, Markdown and JSON**. Then it stops and hands the decision to a person.

## The problem it solves
Release reviews depend on people reading YAML diffs late in the day. The risky lines hide in the noise: a Service quietly turning into a public load balancer, a container becoming privileged, a password pasted into an env var, replicas dropping to zero, a rollback plan nobody ever tested. Tools that "approve" releases create false confidence. Tools that need cluster credentials are hard to adopt and hard to trust.

DeploySutra takes the opposite stance: **no credentials, no network, no approval**. It makes the review faster and sharper, and keeps a human accountable for the decision.

## Three things it will never do
@@html:gates@@

- It never deploys, applies, destroys or rolls back. No such command exists, and the self-audit checks for it.
- It never says "ready". Static checks cannot prove safety, so the only honest answers are *blocked* and *a human decides*.
- It never copies secrets into a report. Env values, Secret data and plan state are redacted or discarded.

## What you get

| You provide | You get |
|---|---|
| Two manifest files (single or multi-document YAML/JSON) | Source-linked diff, 19 policy rules, BlastMap, gate with reasons |
| A rollback evidence JSON (optional) | Five prerequisites, each `MISSING` or `DECLARED_NOT_VERIFIED` |
| An exported OpenTofu/Terraform plan | Action counts per resource type, replacement and destructive detection |
| Nothing | `audit`: an independent, measured self-check of the tool, as MD + HTML + JSON |

## Proof, not promises (version {{VERSION}})

@@bars@@

Every number above comes from a recorded run you can reproduce. The corpus is written by the author, nobody independent has reviewed the code, and the report always lists what was **not** run. See [Assurance and evidence](15-assurance-and-evidence.html).

## Who it is for
| Role | What they use it for |
|---|---|
| DevOps / platform engineer | See exactly what a change alters before opening the pull request |
| Release manager | A defensible, reproducible gate input with reasons |
| SRE | Rollback prerequisites made explicit, not assumed |
| Security reviewer | Exposure, privilege, secrets and RBAC changes with line evidence |
| CI maintainer | A fail-closed check that needs no credentials |
| AI-assistant user | Skills and a read-only MCP server so the assistant can run the same checks |

## What it is not
Not a deployment tool, not an admission controller (use OPA, Kyverno or Gatekeeper for that), not an image scanner, not a compliance certificate, and not proof of live state. A desired-state diff is **not** drift.

## Where to go next
- New here? [Quick start](02-quick-start.html), five minutes.
- Want to see it work? [Real-world scenarios](03-real-world-scenarios.html), with real output.
- Need the details? [How it works](05-how-it-works.html) and [Rules and evidence](06-rules-and-evidence.html).
