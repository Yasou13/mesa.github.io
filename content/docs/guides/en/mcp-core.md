## Connect a local MCP client

Start MESA with `mesa start`, then run `mesa mcp config <client> --profile <profile>` and paste the settings into your client. Use `codex` or `claude-code`, with `read` (the default), `write`, or `admin`. The command stores one scoped key per profile in `$MESA_HOME/mcp-<profile>.json` and prints settings without an API key. Use `--profile write` to store or correct memory.

## Tools and permissions

| Profile | Base tools |
| --- | --- |
| `read` · 9 | `mesa_health`, `mesa_list_datasets`, `mesa_list_documents`, `mesa_get_document`, `mesa_recall`, `mesa_read_text`, `mesa_read_passages`, `mesa_get_context`, `mesa_get_mutation_status` |
| `write` · 11 | All read tools plus `mesa_remember`, `mesa_improve` |
| `admin` · 15 | All write tools plus `mesa_forget`, `mesa_rollback`, `mesa_replay`, `mesa_create_dataset` |

The server hides `mesa_ask` and `mesa_summarize` when no language model is configured for the authorized scope. With a model, both are available in all profiles. Key permissions apply to every call. Purge and rollback are subject to client tool approval and, by default, a separate MESA confirmation through MCP elicitation. A client that cannot display that confirmation gets a refusal. `MESA_MCP_CONFIRM_DESTRUCTIVE=false` skips the server prompt and leaves client tool approval in effect. The optional HTTP gateway uses its own bindings and operator approvals.

See the [integration page](docs/mcp/) for the two connection paths.
