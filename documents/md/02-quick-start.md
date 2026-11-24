# Quick start (5 minutes)

You need **Node.js 20 or newer**. No account, no API key, no cluster.

## 1. Check your machine
@@term:doctor@@

`cloudAccess: NOT_USED` and `deploymentCommandsAvailable: false` are facts about the tool, not settings.

## 2. Review a risky change
Use the bundled demo files, or two of your own versions of the same manifest.

```bash
npx deploysutra-ai analyze \
  --before before.yaml --after after.yaml \
  --profile production --out report
```

Exit code **2** means the gate is `BLOCKED`. Open `report/deploy-readiness.html` in a browser.

@@term:s1@@

## 3. Read the report in this order

@@diagram:reading@@

1. **Banner**: the gate and every reason it was reached.
2. **Findings**: rule ID, severity, resource and the exact `file:line`.
3. **Changes**: what differs between the two files. Sensitive values show as `[redacted]`.
4. **Blast radius**: questions to answer and the connected resources.
5. **Rollback**: five prerequisites, never "verified" by the tool.
6. **Verification boundaries**: what was and was not checked.

## 4. Learn what a rule means
```bash
npx deploysutra-ai explain DS-K8S-012
```
@@term:explain@@

## 5. Put it in CI
```yaml
- run: npx -y deploysutra-ai analyze --before base/app.yaml --after app.yaml --profile production --out report
- if: always()
  uses: actions/upload-artifact@v4
  with: {name: deploysutra-report, path: report}
```
The step fails on exit code 2. It needs no secrets.

## 6. Prove the tool does what it claims
```bash
npx deploysutra-ai audit --out audit-out
```
Open `audit-out/audit-report.html`. Every figure in it was measured a moment ago on your machine.

## 7. Let your AI assistant use it
```bash
npx deploysutra-ai install-skills --host claude --target .
```
Or add the read-only MCP server to your client:

```json
{"mcpServers": {"deploysutra": {"command": "npx", "args": ["-y", "deploysutra-ai", "mcp", "--root", "."]}}}
```

> Reminder: `HUMAN_REVIEW_REQUIRED` is not a green light. It means "the static checks found no blocker; now a person decides".

## Next
[Real-world scenarios](03-real-world-scenarios.html) · [User guide](04-user-guide.html) · [Rules and evidence](06-rules-and-evidence.html)
