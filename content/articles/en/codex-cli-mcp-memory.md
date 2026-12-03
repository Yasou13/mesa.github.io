---
id: "codex-cli-mcp-memory"
slug: "codex-cli-mcp-memory"
type: "guide"
language: "en"
title: "How do you set up MCP memory for Codex CLI?"
subtitle: ""
summary: "Keep project rules in their instruction file and use MESA Core MCP to save and recall selected notes."
shortAnswer: "Start MESA Core 0.11.0 and run mesa mcp config codex --profile write to let the client save and recall notes."
category: "Coding Agents"
tags: ["codex-cli", "agent-memory", "mcp"]
author: "MESA contributors"
publishedAt: "2026-11-23"
updatedAt: "2026-12-04"
readingMinutes: 6
status: "published"
indexable: true
seoTitle: "How to Set Up MCP Memory for Codex CLI — MESA"
seoDescription: "Connect Codex CLI to MESA Core 0.11.0 and verify that the write profile can save and retrieve an MCP note."
---

## 1. Separate instructions from history

Use `AGENTS.md` for rules the agent should follow on every task. Use MCP to store selected decisions and recall them in a later session.

| Need | Use |
| --- | --- |
| Rules for every task | AGENTS.md |
| Earlier decisions | Notes saved through MESA Core MCP |
| Session transcripts | [MESA Lore](/docs/lore/mcp-tools/) |

## 2. Install MESA Core

```bash pip install mesa-memory==0.11.0 mesa start ```

Install the pinned package in a virtual environment. Keep the server running and generate the MCP settings in a second terminal using the same environment.

> [!WARNING]
> **Local server**
> Keep the MESA server running while you generate client settings.

## 3. Choose the write profile

In a second terminal with the same virtual environment, run `mesa mcp config codex --profile write`.

## 4. Verify the connection

Paste the output into the `config.toml` used by that Codex session. MESA stores the write profile’s scoped key in `$MESA_HOME/mcp-write.json`, separately from the generated settings. The same profile can recall notes. Use [the read profile](/docs/mcp/) for clients that only retrieve evidence.

```text
codex mcp list
```

Check for `mesa` in `codex mcp list`, then open a new Codex session.

## 5. Test memory in a new session

1. Start a new session using the write profile above.
2. Call `mesa_remember` with `content` set to “The archive opens at nine on weekdays.”
3. Pass the returned mutation ID to `mesa_get_mutation_status` and check for `COMMITTED`.
4. In a later session, call `mesa_recall` with “archive” and verify the cited passage with `mesa_read_text`.

> [!NOTE]
> **Source text**
> The revision and character span identify the text behind a match.

## What if Codex does not use memory?

| What you see | Fix |
| --- | --- |
| `mesa_remember` is missing | Regenerate the Core settings with `--profile write` and restart the client. |
| The client cannot connect to Core | Check that `mesa start` is still running in the first terminal. |
| Search cannot find the note | Check the mutation status and search after it reaches `COMMITTED`. |

For searchable session transcripts, see the [MESA Lore guide](/docs/lore/mcp-tools/).

## Codex memory questions

**Which profile saves notes?**
: Use the `write` profile in this example. The default `read` profile can search saved notes.

**Where do the tools appear?**
: Add the generated MESA settings to the local MCP configuration that your session uses.

**Where is the API key stored?**
: The key for the write profile lives in `$MESA_HOME/mcp-write.json`.

**Where can I search past sessions?**
: Use [MESA Lore](/docs/lore/mcp-tools/) to search transcripts.

## Sources

1. [Codex · Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
2. [Codex · Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
3. [Codex · Hooks](https://learn.chatgpt.com/docs/hooks)
4. [MESA Lore on GitHub](https://github.com/Yasou13/MESA_Lore)
5. [MESA Core v0.11.0 · MCP](https://github.com/Yasou13/MESA/blob/947ad5349df9225ec2ca21cd41157ce04270ce86/README_MCP.md)

