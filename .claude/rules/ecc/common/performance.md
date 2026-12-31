# Performance Optimization

## Context Window Management

Avoid last 20% of context window for:
- Large-scale refactoring
- Feature implementation spanning multiple files
- Debugging complex interactions

Lower context sensitivity tasks:
- Single-file edits
- Independent utility creation
- Documentation updates
- Simple bug fixes

## Reasoning Depth

Current models decide how much to think for each task. Set the depth with `/effort`; a fixed `MAX_THINKING_TOKENS` budget is ignored on models that always use adaptive reasoning, and several of them don't allow thinking to be turned off. Ctrl+O shows the thinking output.

## Build Troubleshooting

If build fails:
1. Analyze error messages
2. Fix incrementally
3. Verify after each fix
