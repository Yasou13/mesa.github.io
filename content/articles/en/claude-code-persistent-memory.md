---
id: "claude-code-persistent-memory"
slug: "claude-code-persistent-memory"
type: "guide"
language: "en"
title: "How do you add persistent memory to Claude Code?"
subtitle: ""
summary: "Keep project rules in their instruction file and use MESA Core MCP to save and recall selected notes."
shortAnswer: "Start MESA Core 0.11.0 and run mesa mcp config claude-code --profile write to let the client save and recall notes."
category: "Coding Agents"
tags: ["claude-code", "agent-memory", "mcp"]
author: "MESA contributors"
publishedAt: "2026-11-23"
updatedAt: "2026-12-04"
readingMinutes: 7
status: "published"
indexable: true
seoTitle: "How to Add Persistent Memory to Claude Code — MESA"
seoDescription: "Keep project rules in their instruction file and use MESA Core MCP to save and recall selected notes."
---

## 1. Choose the right memory layer

Each Claude Code session starts with a fresh context window. Project instructions, auto memory and explicit notes can each carry useful information forward.

| Layer | Keep here | Do not keep here |
| --- | --- | --- |
| CLAUDE.md | Build commands, conventions and project rules | Long logs or temporary task notes |
| Auto memory | Preferences and corrections Claude learns | Rules your whole team must follow |
| MESA Core | Selected notes and decisions you save through MCP | A transcript archive |

## 2. Put stable rules in CLAUDE.md

Create `CLAUDE.md` in the project root and keep it short. Write what you would otherwise repeat in each session. Anthropic’s documentation suggests keeping each CLAUDE.md under 200 lines.

```text
# Project rules
- Run npm test before finishing a change.
- Use TypeScript for new files.
- API handlers live in src/api/.
```

Open a new project session and check that Claude Code follows the project rules.

## 3. Check auto memory

Claude Code’s built-in auto memory can carry preferences forward. Use it for short, reusable guidance.

> [!NOTE]
> **Keep it useful**
> Correct or remove notes that are outdated. A short, accurate memory is easier for the agent to follow.

## 4. Connect MESA Core with the write profile

Install the pinned package in a virtual environment. Keep the server running and generate the MCP settings in a second terminal using the same environment.

```bash pip install mesa-memory==0.11.0 mesa start ```

Generate the settings in the second terminal.

```text
mesa mcp config claude-code --profile write
```

Paste the output into the project’s `.mcp.json`. MESA stores the write profile’s scoped key in `$MESA_HOME/mcp-write.json`, separately from the generated settings. The same profile can recall notes. Use [the read profile](/docs/mcp/) for clients that only retrieve evidence.

> [!WARNING]
> **Write access**
> The write profile can store and correct notes in its authorized dataset.

## 5. Test it in a new session

1. Start a new session using the write profile above.
2. Call `mesa_remember` with `content` set to “The archive opens at nine on weekdays.”
3. Pass the returned mutation ID to `mesa_get_mutation_status` and check for `COMMITTED`.
4. In a later session, call `mesa_recall` with “archive” and verify the cited passage with `mesa_read_text`.

For searchable session transcripts, see the [MESA Lore guide](/docs/lore/mcp-tools/).

> [!NOTE]
> **Source text**
> The revision and character span identify the text behind a match.

## What if memory does not work?

| What you see | Fix |
| --- | --- |
| `mesa_remember` is missing | Regenerate the Core settings with `--profile write` and restart the client. |
| The client cannot connect to Core | Check that `mesa start` is still running in the first terminal. |
| Search cannot find the note | Check the mutation status and search after it reaches `COMMITTED`. |

For searchable session transcripts, see the [MESA Lore guide](/docs/lore/mcp-tools/).

## Claude Code memory questions

**Which profile saves notes?**
: Use the `write` profile in this example. The default `read` profile can search saved notes.

**Where do the tools appear?**
: Add the generated MESA settings to the local MCP configuration that your session uses.

**Where is the API key stored?**
: The key for the write profile lives in `$MESA_HOME/mcp-write.json`.

**Where can I search past sessions?**
: Use [MESA Lore](/docs/lore/mcp-tools/) to search transcripts.

## Sources

1. [Claude Code Docs · How Claude remembers your project](https://code.claude.com/docs/en/memory)
2. [MESA Lore on GitHub](https://github.com/Yasou13/MESA_Lore)
3. [MESA Core v0.11.0 · MCP](https://github.com/Yasou13/MESA/blob/947ad5349df9225ec2ca21cd41157ce04270ce86/README_MCP.md)

