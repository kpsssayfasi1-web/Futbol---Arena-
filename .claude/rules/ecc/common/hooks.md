# Hooks System

## Hook Types

- **PreToolUse**: Before tool execution (validation, parameter modification)
- **PostToolUse**: After tool execution (auto-format, checks)
- **Stop**: When Claude finishes responding, at the end of each turn (`SessionEnd` fires when the session closes)

## Auto-Accept Permissions

Use with caution:
- Enable for trusted, well-defined plans
- Disable for exploratory work
- Never use dangerously-skip-permissions flag
- Pre-approve specific tools with `permissions.allow` rules in `.claude/settings.json` instead
