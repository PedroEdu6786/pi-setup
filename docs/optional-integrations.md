# Optional integrations

You can restore and open Pi without configuring MCP servers. Set them up separately if a workflow needs access to an external service.

1. **Prepare a local config.** The Pi config directory is `${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}`. If it already contains `mcp.json`, merge only the entries you need. Otherwise, copy [`mcp.example.json`](../mcp.example.json) to `mcp.json` in that directory.
2. **Configure only the services you use.** Work server URLs in the template are placeholders. Get the real URLs from approved work configuration. Supply `IX_MCP_TOKEN` from your secret manager, not from Git. For Slack, supply your OAuth client ID and inject `SLACK_MCP_CLIENT_SECRET`. Set `enabled` to `true` only after configuring each disabled server you want to use.
3. **Verify in Pi.** Open `/mcp` to check connections and sign in where required. For [CodeGraph](https://github.com/colbymchenry/codegraph), make sure the `codegraph` executable is on your `PATH`; the snapshot’s original setup used `@colbymchenry/codegraph`.

Keep only placeholders in the tracked template. Do not copy your live MCP config into this repository.
