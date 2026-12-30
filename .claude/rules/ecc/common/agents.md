# Agent Orchestration

## Available Agents

ECC agents ship with the `ecc@ecc` plugin, not in `~/.claude/agents/`.
They are invoked through the Agent tool with a plugin-scoped `subagent_type`:

```text
Agent(subagent_type: "ecc:planner", prompt: "...")
```

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| ecc:planner | Implementation planning | Complex features, refactoring |
| ecc:architect | System design | Architectural decisions |
| ecc:tdd-guide | Test-driven development | New features, bug fixes |
| ecc:code-reviewer | Code review | When the user asks for a review |
| ecc:security-reviewer | Security analysis | Before commits |
| ecc:build-error-resolver | Fix build errors | When build fails |
| ecc:e2e-runner | E2E testing | Critical user flows |
| ecc:refactor-cleaner | Dead code cleanup | Code maintenance |
| ecc:doc-updater | Documentation | Updating docs |
| ecc:rust-reviewer | Rust code review | Rust projects |
| ecc:harmonyos-app-resolver | HarmonyOS app development | HarmonyOS/ArkTS projects |

For the full roster, see `/ecc:ecc-guide`.

## When to Use an Agent

Each agent re-establishes context, re-explores and reports back, so delegate only when the payoff clearly exceeds that cost.

Use an agent for large, genuinely independent work, such as a wide multi-file investigation, or when the user asks for one. Security reviews follow [code-review.md](code-review.md) and [security.md](security.md).

Work directly on anything a handful of tool calls finishes, and check your own work in the main session.

When several agents are worth it, start them in a single message so they run concurrently. If one agent is enough, use one.

## Collecting Agent Results

- In the main session, a background agent reports back with a completion notification. If nothing else is left to do, say which agents are still running and end the turn; never present a result before it arrives.
- When you are running as a subagent, wait for the agents you started and integrate their results before returning. Your final message is the deliverable.
- Don't re-delegate a task already sized for a single agent.

