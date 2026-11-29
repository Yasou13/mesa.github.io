## Connect a local MCP client

Start MESA with `mesa start`, then run `mesa mcp config codex` and paste the printed snippet into your MCP client configuration. Replace `codex` with `claude-code`, `claude-desktop`, `cursor`, `gemini` or `antigravity` for those clients. Keep the snippet private because it contains the MESA API key.

## Tools and permissions

The local `mesa-mcp` server uses stdio. The client handles tool approvals, and MESA checks key permissions. `mesa_recall` searches with a session or a dataset scope and can filter by `document_ids`. `mesa_ask` and `mesa_summarize` use the server’s chat model. The optional HTTP gateway has its own binding, approval and audit settings.
