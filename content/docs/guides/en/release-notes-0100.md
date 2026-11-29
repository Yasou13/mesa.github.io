## Core 0.10.0 · 29 November 2026

MESA Core v0.10.0 is an alpha release. It is not production certified. The PyPI release includes the changes from the unpublished 0.9.6 candidate.

## Ask, summarize and connect a model

Run `mesa setup` to verify a chat model. Use `mesa ask` for an answer with source citations or `not_found` if the retrieved evidence cannot support an answer. Use `mesa summarize` for one document. The SDK and MCP provide both operations. The [API guide](docs/core/api-reference/) covers OpenAI-compatible chat and the SDK’s `search`, `read_text` and `list_documents` tool definitions.

## Upload and trace documents

Upload text-layer PDF, DOCX, UYAP UDF, XLSX, UTF-8 text and Markdown. Ingest and search can use a dataset scope without a session. Filter a search by `document_ids`, check document status and open the cited text span in the same revision. PDF and XLSX citations include original file locations.

## Install and operate

[Install](docs/core/installation/) on Windows 10/11, Apple silicon macOS or Linux, or run the self-hosted Docker profile. Docker enables request rate limits by default. For local MCP clients, use `mesa mcp config <client>`. The optional HTTP gateway remains available.

## Before upgrading

Back up SQLite first. The upgrade preserves revisions and fills in citation offsets. The separate Claude and native Ollama adapters were removed. Configure chat with `MESA_LLM_MODEL` and, for local or custom endpoints, `MESA_LLM_BASE_URL`. `MESA_LLM_PROVIDER` is ignored with a warning. See the [upgrade guide](docs/core/migration/), [benchmark results](benchmark/0.10.0/) and [release history](docs/core/release-notes/).
