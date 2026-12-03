# claude-harness

The Claude Code settings of this repository.

- `src/app/agent-gates` holds the headers helper that `.mcp.json` runs for the Cloudflare MCP servers. Only the SessionStart setup stays in `settings.json`; put any other hook in a plugin.
- Skills managed in the repository go in this workspace's `skills/`.
