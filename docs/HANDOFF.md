# Runaway Rails · orchestrator handoff

Open this repository as its own project in T3 Code. Select Astra 6.3 in a fresh thread and paste the prompt below.

```text
Orchestrate Runaway Rails in Kodade/runaway-rails. Work only in this checkout.
Read AGENTS.md, README.md, docs/PLAN.md and the current GitHub issues.
Verify the branch and run scripts/accept.sh before editing. Install dependencies with npm ci first.
Start with the first unfinished milestone. At handoff it is M1, Passing siding.

Route two opposing trains past one another. Lock occupied points until the last car clears. Allow a failed dispatch to restart.

Test two trains entering a junction on the same tick, a tail across a switch and a paused route change. Compare equivalent routes under different frame rates.

Own integration and final verification. Keep independent worker changes in separate worktrees if delegating. Extend automated checks and play the result. Document controls, repeatable test steps, evidence and any unverified behavior. Review the full diff and include the test plan in the milestone PR. Follow the owner's merge workflow. Leave releases and deployments for explicit approval.
```

[Open issues](https://github.com/Kodade/runaway-rails/issues) · [Build plan](PLAN.md) · [Acceptance script](../scripts/accept.sh)
