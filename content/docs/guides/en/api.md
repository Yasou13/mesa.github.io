## Authenticate and bind scope

For every endpoint with request bodies, fields and response codes, see the [HTTP endpoint reference](docs/core/endpoints/).

Versioned memory, health and metrics requests require `X-API-Key`. Public `/health/init`, OpenAPI, Swagger and ReDoc need deployment network policy. Create catalog resources with an authorized principal before starting a dataset-bound session. [The SDK example](docs/core/examples/) checks terminal state explicitly.

## The implemented endpoint families

| Method | Path | Purpose |
|---|---|---|
| GET | `/v4/capability` | Operational features and rebuild limits |
| POST / GET | `/v4/catalog/workspaces` | Workspace catalog |
| POST / GET | `/v4/catalog/datasets` | Dataset catalog |
| POST / GET | `/v4/catalog/documents` | Document catalog |
| POST / GET | `/v4/catalog/revisions` | Immutable revisions |
| POST | `/v4/catalog/source-chunks` | Exact source chunks |
| POST | `/v4/sessions/start` | Freeze authorized dataset scope |
| POST | `/v4/memory/insert` | Admit a durable chunk mutation (202) |
| POST | `/v4/documents` | Ingest a whole document with lossless chunking, duplicate detection and revision tracking (202) |
| POST | `/v4/memory/search` | Scoped hybrid retrieval |
| GET | `/v4/mutations/{mutation_id}` | Observe processing state |
| POST | `/v4/mutations/{mutation_id}/replay` | Authorized retry |
| POST | `/v4/mutations/{mutation_id}/rollback` | Source-owned rollback |
| GET | `/v4/sessions/{session_id}/context` | Bounded evidence context |
| POST | `/v4/sessions/{session_id}/end` | Durable session finalization |

## Response and error contracts

202 means admission. A successful write must reach `COMMITTED`. Search exposes `rrf_score`, `legal_factor`, `raw_score`, `final_score` and contributing origins. Model-disabled combined operation accepts documents and supports BM25 search; disabled VECTOR lanes are SKIPPED. `503 canonical_processing_unavailable` means the combined consumer is unavailable. Search reports missing lanes in `degraded_sources`; expected provider failures are explicit 503 responses. Administrative rebuild is separate and disabled by default. The pinned appendix contains request schemas, remaining administrative endpoints and authorization details.

## Whole-document ingestion

`POST /v4/documents` accepts `dataset_id`, `document_id`, `title`, `source_ref`, `content` and optional `metadata`, plus either `session_id` or `tenant_id` and `workspace_id`. The response includes `revision_id`, `revision_number`, `chunk_count`, `mutation_ids` and `duplicate`. Poll every mutation for COMMITTED. Identical ACTIVE content reuses its IDs; changed content creates a revision. Text is limited to 5,000,000 UTF-8 bytes; blank text returns 422 and purged document IDs cannot be reused. `Mesa().add()` uses this endpoint.

## Upload, check status and read a passage

Use `POST /v4/documents/upload` with a multipart file, or `POST /v4/documents` with JSON text. Both return a 202 admission receipt. Use `GET /v4/documents/{document_id}` for each revision’s stage, chunk counts and any failure message. Use `GET /v4/documents/{document_id}/text` for the active revision or pass `revision_id` to read an older one. Supply `start` and `end` to reopen a search citation’s exact character span. Both GET routes take tenant, workspace and dataset IDs and require dataset read access.

For sessionless ingest and search, send tenant, workspace and dataset scope. Ingest needs dataset `WRITER`, search needs `READER`, and both need the principal’s `SESSION_CREATE` grant for the agent. On a direct HTTP client, create the catalog scope first. Search accepts 1–64 `document_ids` and filters before ranking. A search hit carries the revision, chunk and character span, plus a page for PDF or sheet and row range for XLSX.

## Ask, summarize and use OpenAI-compatible chat

Set up a chat model with [`mesa setup`](docs/core/configuration/). `POST /v4/ask` takes a question and an authorized session or dataset scope. It returns an answer with citations, or `not_found: true` if the evidence cannot support an answer. `POST /v4/documents/{document_id}/summary` summarizes the active revision by default. Pass `revision_id` to select another.

Send a MESA API key as a Bearer token or `X-API-Key` to `POST /v1/chat/completions`. Set `model` to `mesa` or `mesa:<tenant>/<workspace>/<dataset>`. The route answers the last text user message and returns numbered citations and `mesa_citations`. With `stream: true`, it sends the assembled answer in one SSE chunk followed by `[DONE]`. All three routes return HTTP 409 if no chat model is configured.

## Give your model retrieval tools

`mesa_client.get_openai_tools()` returns OpenAI-format schemas for `search`, `read_text` and `list_documents` from `MESA_OPENAI_TOOLS`. Run tool calls through `execute_tool_call` or `aexecute_tool_call`. The MESA API key and dataset permissions still govern what they can read.
