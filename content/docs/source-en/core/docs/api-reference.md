# API reference

V4 provides tenant- and dataset-scoped routes for document ingestion, search
and agent memory. The optional chat adapter serves grounded answers and
summaries. Package version 0.10.0 is subject to the release gates.

Versioned memory, health and metrics calls require `X-API-Key`. `/health/init`, OpenAPI, Swagger and ReDoc are public surfaces and need a network/reverse-proxy policy. The V4 key is
generated with `mesa-v4-admin issue-key`; only a salted scrypt hash is stored.
The running server publishes request and response schemas at `/openapi.json`.

## V4 capability

`GET /v4/capability` returns `api_version`, `features`, `capabilities` and
`limits`. `features` contains the capability names whose values are true.
The response depends on the configured and operational runtime; a sample
response must not be used as a fixed feature promise.

| Capability | Meaning |
|---|---|
| `canonical_ledger`, `projection_outbox`, `idempotent_ingestion` | Durable canonical work and projection contracts |
| `vector_retrieval` | Operational embedding generation, not merely configured identity |
| `lexical_retrieval`, `assertion_relational_lane` | SQLite lexical and assertion retrieval |
| `graph_projection`, `graph_neighbor_retrieval` | Always `false`; kept for client compatibility after the graph store was removed |
| `validity_interval_filtering` | Validity filtering, not bitemporal semantics |
| `durable_rebuild` | Enabled by `MESA_V4_REBUILD_ENABLED`; still offline and full-root |
| `associative_ppr`, `bitemporal_query`, `human_review` | Not advertised as implemented Core capabilities |

Rebuild limits are `rebuild_kind=projection`, `rebuild_scope=storage_root`, and
`requires_offline_runner=true`. Custom embedding providers are non-operational until a
successful embedding call. Configured backend failure is surfaced explicitly;
see [retrieval behavior](docs/core/retrieval-and-graph/) and [troubleshooting](docs/core/operations/#troubleshooting).

## V4 administrative rebuild operations

This surface is only for a control-plane `ADMIN` principal and accepts no
physical path or canonical content:

| Method | Path | Success | Purpose |
|---|---|---|---|
| `POST` | `/v4/operations/rebuild` | `202` | Submits a storage-root operation with a mandatory `Idempotency-Key` |
| `GET` | `/v4/operations/{operation_id}` | `200` | Returns content-free state/progress |
| `POST` | `/v4/operations/{operation_id}/cancel` | `200` | Cancels only a `PENDING`/`RETRYABLE_FAILED` operation |
| `POST` | `/v4/operations/{operation_id}/retry` | `202` | Returns a safe `RETRYABLE_FAILED` checkpoint to pending |
| `POST` | `/v4/rebuild` | `202` | Deprecated storage-root alias |

With the flag off, submit/retry returns `501`; an unsupported scoped alias returns `409`;
an invalid state returns `409`. Unauthorized status/cancel/retry returns `404` so the
operation's existence is not leaked. The state flow is
`PENDING → CLAIMED → RUNNING → VERIFYING → READY_TO_CUTOVER → COMPLETED`;
side states are `RETRYABLE_FAILED`, `FINAL_FAILED` and `CANCELLED`. While an
operation is active or retryable, mutation admission returns `503 maintenance_pending`.
The offline operating procedure is in
[`v4-rebuild-runbook.md`](docs/core/rebuild-runbook/).

## V4 catalog

| Method | Path | Required permission | Purpose |
|---|---|---|---|
| `POST` | `/v4/catalog/workspaces` | Tenant `OWNER` | Creates a tenant/workspace |
| `GET` | `/v4/catalog/workspaces` | `READER` in the visible scope | Lists workspaces |
| `POST` | `/v4/catalog/datasets` | Dataset/workspace `OWNER` | Creates a dataset |
| `GET` | `/v4/catalog/datasets` | `READER` in the visible scope | Lists datasets |
| `POST` | `/v4/catalog/documents` | Dataset `WRITER` | Creates a document |
| `GET` | `/v4/catalog/documents` | Dataset `READER` | Lists documents |
| `POST` | `/v4/catalog/revisions` | Dataset `WRITER` | Creates an immutable revision |
| `GET` | `/v4/catalog/revisions` | Dataset `READER` | Lists revisions |
| `POST` | `/v4/catalog/source-chunks` | Dataset `WRITER` | Creates an exact source chunk |
| `DELETE` | `/v4/catalog/documents/{document_id}` | Dataset `OWNER` + `PURGE` | Starts a source-owned purge |

Document purge erases source and extracted text while retaining identifiers and hashes; shared text remains while another document still owns it.

Catalog IDs are tenant-scoped public IDs; physical storage keys are not public
aliases. Revision/chunk identity, finalization and the distinction between
`declared_content_hash`, `manifest_hash` and chunk `content_hash` are defined in
[concepts and ingestion](docs/core/concepts-and-ingestion/).

## V4 sessions and agent memory

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/v4/sessions/start` | Starts a server-generated session whose dataset scope cannot change |
| `POST` | `/v4/memory/insert` | Admits exact source and creates a mutation and pipeline run |
| `POST` | `/v4/memory/search` | Ranks authorized passages with BM25 and configured vector or assertion lanes |
| `GET` | `/v4/mutations/{mutation_id}` | Returns state, pipeline, artifact and projection status |
| `POST` | `/v4/mutations/{mutation_id}/replay` | Re-queues authorized DLQ/retry work |
| `POST` | `/v4/mutations/{mutation_id}/rollback` | Starts a source-owned rollback |
| `GET` | `/v4/sessions/{session_id}/context` | Returns session context and mutation provenance |
| `POST` | `/v4/sessions/{session_id}/end` | Requests durable finalization and closes the session |

Insert derives tenant/workspace/agent from the authorized session and returns
`202` with `mutation_id`, `candidate_id`, `pipeline_run_id` and `raw_log_id`.
This is admission; poll status and require `COMMITTED` before assuming success.
`wait_until_committed()` also returns failed terminal states.

For multiple chunks use distinct IDs/ordinals, `finalize_revision=false` until
the last insert, then `true`. Retry the exact payload with the same body
`idempotency_key`. Revision lifecycle, rejection/replay and rollback semantics
are defined in [concepts and ingestion](docs/core/concepts-and-ingestion/).

The HTTP insert contract accepts optional typed `legal_identity`: `law_id` and
`article_id` are required within that object; `statute_code`, `version_id`,
`paragraph_id` and `clause_id` are optional. Identity must resolve consistently
through the bounded legal aliases. Caller metadata cannot supply trusted
`_mesa_*` fields. The producer remains responsible for source truth.

Search includes `degraded_sources`: `vector` when embeddings are off or any scoped committed record has an incomplete VECTOR lane. Otherwise it is empty.

Search and context accept `jurisdiction`, `valid_at`, `valid_from` and
`valid_to`. Context uses query parameters and defaults to `token_budget=2048`,
`retrieval_mode=single` and `expand=none`. The context route uses the adaptive
planner when extraction is enabled and retrieval needs reformulation.
[Retrieval and context packing](docs/core/retrieval-and-graph/)

## LLM answers and summaries

Ingestion, search and context work with the chat model unset. Authorized calls
to ask, summarize or chat return HTTP `409` with `detail: "no LLM configured"`
when the server has no chat model. Run `mesa setup` or configure the server's
OpenAI-compatible adapter to enable these routes. [Configuration](docs/core/configuration/#local-model-setup)

### Ask with citations

Send `POST /v4/ask` with a `question` and either an authorized `session_id`
or `tenant_id`, `workspace_id` and `dataset_ids`. Sessionless calls use the
dataset read grant and the actor's `SESSION_CREATE` permission. You can supply
`agent_id` in the sessionless request. Optional filters include `document_ids`,
`jurisdiction`, `valid_at`, `valid_from` and `valid_to`. Date values use ISO 8601
with a time zone offset. `limit` sets the number of passages, from 1 to 50
with a default of 8.

The response includes `answer`, `citations`, `not_found`, `not_found_reason`,
`usage`, `latency_ms`, `model` and `degraded_sources`. MESA treats the retrieved
text as untrusted data in the model prompt and only accepts citations from the
supplied context. An abstention returns `not_found: true` with an empty answer
and citations. Usage and latency describe answer generation. Citations carry
a document ID, revision ID and revision number,
character span and available validity bounds or PDF/XLSX location. Reopen the
original passage through the document text endpoint using `revision_id`,
`span.start` and `span.end`. [Document text API](#document-text-get-v4documentsdocument_idtext)

Both ask and session context accept `expand=none` (default), `neighbors` or
`article`. Expansion supplies the adjacent chunks or, when available, the
legal article after ranking. The original passage span remains the citation
target. `retrieval_mode=single` is the default. `adaptive` can make one planner
call on weak retrieval and run up to two additional scoped searches. Search
at `/v4/memory/search` uses single-query retrieval. [Retrieval details](docs/core/retrieval-and-graph/)

Use `Mesa.ask`, `MesaV4Client.ask`, `AsyncMesaV4Client.ask`, `mesa ask`, or
`mesa_ask` over MCP. [Runnable example](docs/core/getting-started/#set-up-a-model-and-ask-a-question)

### Summarize a document

Send `POST /v4/documents/{document_id}/summary` with `tenant_id`,
`workspace_id` and `dataset_id`. Use `revision_id` to select a specific
revision. The active revision is the default. The request needs read access
to the dataset. MESA prompts the model to name relevant articles, sections or
pages in the summary text.

MESA makes one call when the text fits the configured token budget. For
longer text, it summarizes up to eight ordered parts and combines them in
one final call. A document that needs more than eight parts returns HTTP
`422` with `detail: "document too long to summarize"`. The response includes
the selected revision, `summary`, `parts`, `llm_calls`, token `usage`,
`latency_ms` and `model`.

Use `Mesa.summarize`, `MesaV4Client.summarize_document`,
`AsyncMesaV4Client.summarize_document`, `mesa summarize`, or `mesa_summarize`
over MCP. [Runnable example](docs/core/getting-started/#summarize-a-document)

### OpenAI-compatible chat

Send `POST /v1/chat/completions` with the MESA API key as a Bearer token or
in `X-API-Key`. Set `model` to `mesa` for the server's default scope or
`mesa:<tenant>/<workspace>/<dataset>` for one named dataset. MESA answers the
last user message that contains text through the same authorized ask path.
Optional MESA fields are `document_ids`, `valid_at`, `limit`, `expand` and
`retrieval_mode`.

The response includes an assistant message with a numbered source list,
top-level `mesa_citations` and `mesa_not_found`, and token `usage`. With
`stream: true`, the server sends one SSE chunk containing the assembled answer
and the same metadata, followed by `[DONE]`.
[Runnable example](docs/core/getting-started/#use-the-chat-endpoint)

## V4 Python SDK

For document ingestion and search without a session (recommended for apps and
document loaders; requires dataset `WRITER` to ingest and `READER` to search):

```python
from mesa_client import MesaV4Client

with MesaV4Client("http://127.0.0.1:8000", api_key=credential) as client:
    ingested = client.add_document(
        tenant_id="tenant-a",
        workspace_id="workspace-a",
        dataset_id="dataset-a",
        document_id="doc-a",
        title="Neutral source example",
        source_ref="demo://source-a",
        content="Exact source text",
    )
    client.wait_until_revision_active(
        tenant_id="tenant-a",
        workspace_id="workspace-a",
        dataset_id="dataset-a",
        document_id="doc-a",
        revision_id=ingested["revision_id"],
        mutation_ids=ingested["mutation_ids"],
    )
    result = client.search(
        tenant_id="tenant-a",
        workspace_id="workspace-a",
        dataset_ids=["dataset-a"],
        document_ids=[ingested["document_id"]],
        query="Exact source",
    )
```

For a local file, use `add_file(path, …)` with the same metadata and scope
arguments in place of `add_document(content=…)`. Both `MesaV4Client` and
`AsyncMesaV4Client` expose `add_file`, `get_document`, and
`get_document_text`. When a search result cites a span, pass its
`revision_id`, `span["start"]`, and `span["end"]` to
`get_document_text` to fetch the cited passage.

For agent memory sessions (`/v4/memory/insert`, context, and session end), start
a server-owned session first. The example uses an authorized `credential`, an
existing `tenant-a/workspace-a/dataset-a` catalog and `SESSION_CREATE` for
`agent-a`. It also works with models off. [Getting started](docs/core/getting-started/)

```python
from mesa_client import MesaV4Client

with MesaV4Client("http://127.0.0.1:8000", api_key=credential) as client:
    session = client.start_session(
        tenant_id="tenant-a",
        workspace_id="workspace-a",
        dataset_ids=["dataset-a"],
        agent_id="agent-a",
    )
    accepted = client.insert(
        session_id=session["session_id"],
        dataset_id="dataset-a",
        document_id="doc-a",
        revision_id="rev-1",
        chunk_id="chunk-1",
        title="Neutral source example",
        source_ref="demo://source-a",
        content="Exact source text",
    )
    terminal = client.wait_until_committed(accepted["mutation_id"])
    if terminal["state"] != "COMMITTED":
        raise RuntimeError(terminal["state"])
    result = client.search(session_id=session["session_id"], query="Exact source")
    for hit in result["results"]:
        print(hit["assertion_id"])
        for source in hit.get("provenance", []):
            print(source["source_ref"], source["dataset_id"], source["chunk_id"])
    context = client.get_context(session_id=session["session_id"], query="Exact source")
    print(context["context"])
    client.end_session(session_id=session["session_id"])
```

`accepted` is durable admission, not finished retrieval. `client.status(mutation_id)`
exposes `state`, `failure_class`, `rejection_reason`, `pipeline_run`, `artifacts`
and `projections`. Wait for `COMMITTED`; `REJECTED`, `DEAD_LETTER`, `BLOCKED` and
`ROLLED_BACK` are terminal outcomes too. A wait timeout raises `MesaNetworkError`
and leaves the mutation running. Recheck status; for an uncertain insert retry
the same payload with an explicit, unchanged `idempotency_key`.

`results=[]` on a successful search means no matching visible evidence. Provider,
storage and authorization failures raise errors instead. Each hit's
`assertion_id` identifies a canonical claim; `provenance` links it to the source
and dataset/chunk. A score ranks evidence; it is not a truth probability.
Context returns packed text in `context` and structured evidence in
`canonical_memories`; `mutations` contains bounded ID/state receipts without raw evidence spans. Finish retrieval before `end_session`; closing the HTTP
client alone does not end the server session.

For async code use `async with AsyncMesaV4Client(...) as client` and `await` each
of these methods, including polling and `end_session`. Do not run the blocking
`MesaV4Client` inside an event loop. Async clients also support `await client.aclose()`;
sync clients support `client.close()`.

For a multi-chunk revision, use `finalize_revision=False` on the first calls and the
default `True` on the last call. The `search` and `get_context` methods
support all three of `valid_at`, `valid_from` and `valid_to`.

Besides capability, catalog, session, insert, search, status, wait, replay,
rollback, purge, context and end operations, `MesaV4Client` and `AsyncMesaV4Client`
offer the control-plane methods `submit_rebuild`, `operation_status`,
`cancel_operation` and `retry_operation`. The dataset-bound MCP surface offers no
mutating global rebuild tool.

### OpenAI-format retrieval tools

`mesa_client.get_openai_tools()` returns a copy of the definitions in
`MESA_OPENAI_TOOLS`. Pass them to your application's model as its `tools`.
The functions are `search`, `read_text` and `list_documents`.

Call `execute_tool_call(client, tool_call)` for a model's tool call and pass
the returned JSON-compatible result back to your application. A `Mesa`
client supplies its configured scope. With `MesaV4Client` or
`aexecute_tool_call` and `AsyncMesaV4Client`, explicitly pass `tenant_id`,
`workspace_id` and `dataset_id`. The configured MESA API key and its read
permissions govern all three tools. The MESA runtime can serve them without
a chat model. [Runnable example](docs/core/getting-started/#give-your-application-llm-retrieval-tools)

## V4 authorization

The route layer resolves this context on the server:

```text
principal → tenant → workspace → dataset → agent → session
```

The `OWNER`, `WRITER` and `READER` roles inherit downward. Purge and
rollback additionally need the dataset `PURGE` or `ROLLBACK` permission. An agent is a
persona/compute context; on its own it is not a security boundary.
Rollback and replay are historical management operations; the originating session may
be closed. Even so, principal/session ownership, the match between the mutation's and
the session's tenant/workspace/dataset/agent scope, the dataset role and the explicit
`ROLLBACK` permission are verified on every call.

Provision keys, roles and explicit dataset permissions using the
[operations runbook](docs/core/operations/#credential-bootstrap); the
[CLI reference](docs/core/api-reference/#cli) identifies admin entry points. RBAC uses its
own schema version in the policy database, independently of Alembic migrations
for canonical storage. Lost grants from an old database cannot be inferred or
recreated automatically.

The architecture guide covers internal DAO ownership and vector projections.
[Architecture](docs/core/architecture/)

## Health and metrics

- `/health`: `status`, `version` (package version), `maintenance`, `rebuild_state` summary with an API key
- `/health/init`: public readiness; `200 {"status":"ready"}` when ready, otherwise `503`
- `/metrics`: Prometheus counters and gauges with an API key

`/health` can return HTTP 200 even when degraded or in maintenance; do not treat the
HTTP code alone as success — check the `status` field. Detailed queue,
projection and rebuild counters are read from `/metrics`.

V4 metrics cover projection backlog/DLQ/stuck leases, cleanup backlog/BLOCKED,
ownerless registry, shared artifacts and rebuild state/duration/progress,
parity-missing, staging bytes and rollback counts. Alert rules are in
`docs/prometheus_alerts.yml`.

## Request and SDK details

`title` is required for V4 HTTP insert and the sync/async SDK insert. `title` is 1..512,
`content` 1..32768 characters, `source_ref` 1..2048, `evidence_span` at most 4096 and
`idempotency_key` at most 128 characters. The dataset must belong to the session.
HTTP and the sync/async SDK `insert` support the optional `legal_identity` parameter.
Use the running OpenAPI for differences between public/source ID validators.

Search requests can run **without a session** by passing `tenant_id`,
`workspace_id`, `dataset_ids` (1..64 dataset IDs), and `query` (optional
`agent_id` defaults to `local-agent`, matching CLI-ingested data); access is
authorized via dataset `READER` role plus the principal's `SESSION_CREATE`
permission for that `agent_id`, the same agent check as `/v4/sessions/start`.
Session-based search continues to work by
passing `session_id` (with optional `dataset_ids` subset). Mixing `session_id`
with disagreeing explicit scope fields returns HTTP 422. Optional
`document_ids` (1..64 caller document IDs) restricts every search lane to those
documents before ranking; unknown document IDs match nothing. `query` is 1..4096
characters, `limit` defaults to 10 (1..50), and `graph_mode` is accepted as a
compatibility no-op. ISO timestamp strings must include a timezone offset, and
`valid_from > valid_to` is rejected. Response carries `session_id` (`null` when
sessionless), `dataset_ids`, `results`, optional `scope_audit`, and
`vector_lane`. Result provenance does not establish source truth.

The sync and async SDK clients default to a 10-second timeout and 3 retries on
safe network failures. HTTP errors raise `MesaAPIError`, network errors
`MesaNetworkError`, and schema errors `MesaValidationError`. Consult the
OpenAPI schema and contract tests for endpoint-specific status codes. Queue saturation, rebuild maintenance, and rate limiting return `Retry-After`.
Per-minute (`MESA_RATE_LIMIT_PER_MINUTE`, default `60`) and daily
(`MESA_DAILY_REQUEST_LIMIT`, default `10000`) request limits are enforced on
`/v4/*`, `/v1/chat/completions`, and `/control/*` when
`MESA_RATE_LIMIT_ENABLED=true` (off by default for localhost `mesa start`; on
by default in `docker-compose.v4.yml`).

### Whole documents: `POST /v4/documents`

A direct HTTP client must create the workspace and dataset through the catalog
routes before its first sessionless call: `POST /v4/catalog/workspaces`, then
`POST /v4/catalog/datasets`. Until they exist, sessionless ingest, upload and
search return HTTP 404 for the unknown workspace or dataset. The SDK's `Mesa`
client does this on first use, and a `409` from either route means the scope
already exists.

Sessionless form (recommended for document loaders and apps): send `tenant_id`,
`workspace_id`, `dataset_id`, `document_id`, `title`, `source_ref`, `content`,
optional `agent_id` (defaults to `local-agent`), and optional `metadata`. Access
requires the dataset `WRITER` role and `SESSION_CREATE` for that `agent_id`
(HTTP 403 otherwise). Session-based form continues to work by
sending `session_id` instead of `tenant_id`/`workspace_id` (the session requires
WRITE access to the dataset). Mixing `session_id` with disagreeing explicit
scope fields returns HTTP 422. The runtime must own the combined consumer, just
as for `/v4/memory/insert`.
The server splits content into consecutive slices of at most 512 cl100k tokens,
preferring blank lines, then sentence ends, then hard cuts. Joining the slices
reproduces the input exactly, including whitespace.

HTTP 202 returns `document_id`, `revision_id`, `revision_number`, `chunk_count`,
`mutation_ids` and `duplicate`. It means admission; poll each mutation until
`COMMITTED` before relying on the new revision in search. A changed document
gets the next revision number and supersedes the active revision when all its
chunks commit. Repeating the same document and content returns its existing IDs
with `duplicate: true` for an ACTIVE revision, using its stored chunk count and
mutation IDs without rechunking. Retrying an interrupted PENDING upload resumes
its missing chunks with the plan matching admitted text; an ambiguous prefix matching two plans returns HTTP 409 without appending. Existing ACTIVE revisions are unchanged. Other matching revisions return 409 `content equals revision
<n> (<status>); restoring an earlier revision is not supported in v0.9`.

Revision IDs are `rev-` plus the first 32 hex characters of
`sha256(document_id + "\n" + sha256(content))`, with the inner hash represented
as lowercase hex and strings encoded as UTF-8. Chunk IDs append `-c` and a
zero-based five-digit ordinal. Per-chunk idempotency keys are these chunk IDs.

Errors: 409 `document is purged`; 413 for content over 5,000,000 UTF-8 bytes;
422 for empty or whitespace-only content. Secrets and metadata use the same
validation and errors as `/v4/memory/insert`. Queue and maintenance failures
use the existing admission errors below. See [Versioned documents](#versioned-documents)
for validity dates and out-of-order history rules.

### Upload a file with `POST /v4/documents/upload`

Send `multipart/form-data` with one `file` and the same scope, document ID,
title, and source fields as `POST /v4/documents`. Pass `metadata` as a
JSON-encoded object. You can also pass `valid_from` and `valid_to` as
individual form fields. Sessionless uploads require dataset `WRITER` access and
`SESSION_CREATE` for the `agent_id`.
The response is the same HTTP 202 admission receipt as for text documents.

Supported extensions are `.pdf`, `.docx`, `.udf`, `.xlsx`, `.txt`, and
`.md`. PDF uses the existing text layer. DOCX preserves paragraph and table
order. XLSX uses the first populated row of each sheet as headers and
renders subsequent cells as `Header: value` lines using stored cell values.
TXT and Markdown use UTF-8. The file limit is 50 MB and the extracted text
limit is 5,000,000 UTF-8 bytes. Exceeding either limit returns HTTP 413.
Unsupported, encrypted, malformed, and textless files return HTTP 422.

### Document status: `GET /v4/documents/{document_id}`

Returns document metadata (`document_id`, `tenant_id`, `dataset_id`, `title`,
`status`, `created_at`) and every revision with its `status`, validity dates
(`valid_from`, `valid_to`), chunk counts by state (`total_chunks`,
`chunks_by_state`), high-level `stage` (one of `admitted`, `processing`,
`indexed`, `active`, `failed`, `superseded`), and, when failed,
`error: {"code": ..., "message": ...}` carrying a plain-English message mapped
from the failure class (never stack traces or internal IDs). Pass query
parameters `tenant_id`, `workspace_id`, and `dataset_id`. Requires dataset
`READER` role. To delete/purge a document, use
`DELETE /v4/catalog/documents/{document_id}` (see [V4 catalog](#v4-catalog)).

### Document text: `GET /v4/documents/{document_id}/text`

Returns a revision's full text (default: `ACTIVE`) or a character slice
(`start` / `end`), rebuilt from `source_chunks` in ordinal order. Pass query
parameters `tenant_id`, `workspace_id`, `dataset_id`, optional `revision_id`
(including historical `SUPERSEDED` revisions), and optional `start` / `end`
non-negative character offsets (`start <= end`). Requires dataset `READER`
role. Purged documents return HTTP 409; unknown documents or revisions return
HTTP 404. To delete/purge a document, use
`DELETE /v4/catalog/documents/{document_id}` (see [V4 catalog](#v4-catalog)).

Each search result and context source item carries stable citation fields:
`document_id`, `revision_id`, `revision_number`, `chunk_id`, and
`span` (`{"start": int, "end": int}` character offsets inside the revision's
full text so `text[span.start:span.end]` reproduces the passage). Chunks
written through `/v4/memory/insert` carry `span` `0..len(chunk)`. PDF citations
include a 1-based `page` number. XLSX citations include `sheet` and the
inclusive 1-based `row_start` and `row_end` from the original workbook.

### Versioned documents

Documents that change over time (such as amended laws or policies) can carry
optional validity bounds in `metadata`:

- **Sending dates**: pass `metadata.valid_from` (and optional `metadata.valid_to`)
  on `POST /v4/documents` (or via SDK/MCP ingest) as ISO-8601 timestamps with a
  timezone offset (for example `"2024-01-01T00:00:00Z"` or
  `"2024-01-01T03:00:00+03:00"`). Date-only strings, naive timestamps, and
  `valid_from >= valid_to` are rejected with HTTP 422 before any chunk is
  written. Accepted timestamps are stored normalized to UTC.
- **Half-open intervals (`[valid_from, valid_to)`)**: a revision is valid at
  `valid_at` when `valid_from <= valid_at < valid_to` (empty `valid_from` means
  since always; empty `valid_to` means still in force). On an exact amendment
  instant `valid_at == T`, only the new revision starting at `T` matches. Range
  filters (`valid_from`, `valid_to`) use the same open-end overlap rule.
  Searches without a date return `ACTIVE` revisions only.
- **Revisions in any order**: when a document's revisions carry `valid_from`,
  validity order rather than upload order determines history:
  - A revision with a later `valid_from` supersedes the `ACTIVE` revision when
    all chunks commit and sets the predecessor's `valid_to` to the new
    `valid_from`.
  - A revision with an earlier `valid_from` is stored as history: its
    `supersedes_revision_id` stays `null` so the `ACTIVE` head does not move.
    When all chunks commit, it becomes `SUPERSEDED` with `valid_to` equal to the
    next revision's `valid_from`, and the preceding revision (if any) moves its
    `valid_to` to the new `valid_from`. History chunks never enter the undated
    persistent BM25 index; their vectors are eligible only for dated searches.
  - Uploading a new revision with a `valid_from` equal to an existing revision
    returns HTTP 409. Uploading an undated revision to a document that already
    has a dated revision returns HTTP 422. Undated documents behave as before.
- **Point-in-time search example**:

```json
{
  "session_id": "sess_012345",
  "dataset_ids": ["legislation"],
  "query": "TCK m. 1 gecikme faizi",
  "valid_at": "2023-06-01T00:00:00Z",
  "limit": 5
}
```

- **Result fields**: every search result (HTTP `/v4/memory/search`, SDK, and MCP
  `mesa_recall`) and every context source entry (`canonical_memories` on
  `GET /v4/sessions/{session_id}/context`) includes additive `revision_number`,
  `valid_from`, and `valid_to` fields (`""` when unset).

### Actionable errors

Catch `MesaAPIError` to inspect `status_code`, `error` and `detail`. HTTP bodies
also include `retryable`; the SDK does not automatically retry HTTP failures.
Rejected request values and internal route paths are omitted from validation
errors. For example, a non-string search query returns HTTP 422:

```json
{"error":"VALIDATION_ERROR","detail":"body.query: Input should be a valid string","status_code":422,"retryable":false}
```

| Response | Next step |
|---|---|
| 401 `UNAUTHORIZED` | Supply the issued MESA key, not the provider key |
| 403 `ACCESS_DENIED` | Check tenant/dataset roles, agent grant and session scope |
| 404 `NOT_FOUND` | Check the ID and credential scope; hidden objects may also return 404 |
| 409 `SESSION_INACTIVE` | Start an authorized active session before new writes |
| 409 `IDEMPOTENCY_CONFLICT` | Reuse the original payload with that key, or use a new key for new content |
| 422 `VALIDATION_ERROR` | Correct the named field/format; timestamps need a timezone |
| 503 `BACKEND_UNAVAILABLE`, detail `canonical_processing_unavailable` | Run one combined owner; non-combined profiles cannot ingest V4 |
| 503, detail `vector_backend_unavailable` | Check provider credentials, embedding identity and backend readiness |
| 503, detail `queue_over_capacity` / `maintenance_pending` | Respect `Retry-After` when present and wait for capacity/maintenance |

Failed background processing is reported by mutation status even when the insert
returned 202. Inspect its failure/projection fields; an admission response or an
empty early search does not establish successful processing. Startup
configuration errors appear in the server terminal before readiness; see
[configuration](docs/core/configuration/#environment-file-and-first-startup).

The list catalog calls offer no explicitly documented pagination guarantee here;
inspect the response/schema. A runnable example, including the first catalog/ACL and
credential prerequisites, is in [Getting started](docs/core/getting-started/).

Canonical V4 insertion requires the combined processing consumer. With models off, records have a SKIPPED VECTOR lane and remain searchable through BM25. Enabling embeddings later backfills skipped lanes without hiding committed records.

The [OpenAPI snapshot](https://github.com/Yasou13/MESA/blob/531209bc45805b478264f6dfa8a9e40a94e345cb/docs/reference/openapi.json) is a generated reference.
Use the running app's `/openapi.json` and route/schema source for the exact
checkout; do not infer snapshot freshness from this page. Generating a schema
without server startup does not exercise authentication or runtime behavior.

<a id="cli"></a>

<a id="cli-commands"></a>

## CLI commands

The entry points are declared in `pyproject.toml`. Run `.venv/bin/<command>
--help` after the locked install. These commands do not have a universal
`--version`; read package metadata with:

```bash
.venv/bin/python -c "from importlib.metadata import version; print(version('mesa-memory'))"
```

| Command | Scope |
|---|---|
| `mesa-v4-admin` | Offline credentials and ACL provisioning; defaults to `MESA_STORAGE_ROOT/rbac_policy.db` |
| `mesa-recovery` | Trusted-root checksummed backup, validate and new-root restore |
| `mesa-v4-rebuild` | Offline full-root projection rebuild/adoption; never an online worker |
| `mesa-mcp` | Direct V4 stdio server; client tool approval and API key grants, no local control-plane database |
| `mesa-mcp-gateway` | Optional advanced HTTP/Streamable HTTP control gateway (policies, approvals, audit) |
| `mesa` | Local CLI (`start`, `setup`, `add`, `search`, `ask`, `summarize`, `delete`, `status`, `mcp-config`, `mcp config <client>`, `operations`) |

### Admin bootstrap

```bash
.venv/bin/mesa-v4-admin --help
.venv/bin/mesa-v4-admin grant-role --principal docs-principal --tenant docs-tenant --role OWNER
.venv/bin/mesa-v4-admin grant-agent --principal docs-principal --agent docs-agent --permission SESSION_CREATE
```

Use these only against the intended stopped/new policy database. `issue-key`
prints the credential once; `rotate-key --key-id` revokes/replaces it.
`grant-control` assigns `ADMIN`. `grant-dataset-permission` explicitly assigns
`PURGE`/`ROLLBACK`; role inheritance alone does not give those operations.
Dataset role grants require both `--workspace` and `--dataset`. Corresponding
`revoke-role`/`revoke-dataset-permission` remove authorization.

### Recovery, rebuild and MCP

Use [operations](docs/core/operations/) and [rebuild](docs/core/rebuild-runbook/) for safety,
trusted paths, locking, status, retry/lease, exit codes and retained generations.
Never use arbitrary raw-store cleanup as a CLI substitute.
[MCP](docs/core/mcp/) describes binding credentials, encryption and local
operator approval. `mesa operations approve/reject` acts on durable operation
IDs with server-side ADMIN authority; it does not bypass gateway policy.

`python -m mesa_memory.runtime_entrypoint` selects the explicit runtime profile;
there is no `mesa serve` command. `mesa-benchmark` belongs to the separate
benchmark project and is not installed by this Core package.


<a id="mcp-control-api"></a>

## MCP control API

A server-side control API manages MCP clients, connections, credential summaries and
approvals. The sources are in `mesa_api/routers/control/router.py`,
`mesa_mcp/gateway/` and `mesa_storage/control/`.

### Permissions and access

The API prefix is `/control/mcp`. Every call requires an active authenticated principal
with the server-side `ADMIN` role. Loopback access does not grant this automatically.
Credential summaries contain no plaintext token. Gateway transport/binding credentials
are a separate authority boundary. Use an authenticated reverse proxy for remote access.

### Available routes

| Method | Path under `/control/mcp` | Purpose |
|---|---|---|
| POST/GET | `/clients` | Create/list clients |
| GET | `/clients/{client_id}` | Client detail |
| PUT | `/clients/{client_id}/enabled` | Enable/disable (`enabled` query) |
| GET | `/clients/{client_id}/bindings` | Project/dataset bindings |
| GET | `/connections` | Active connections |
| GET/POST | `/settings` | Settings; POST takes `key` and `value` query fields |
| GET/POST | `/policies` | Policy rules |
| GET | `/managed-clients` | Codex/Antigravity safe binding/credential summary |
| POST | `/credentials/{credential_id}/revoke` | Revoke a credential |
| GET | `/activity`, `/activity/{call_id}` | Bounded activity list/detail |
| GET | `/approvals`, `/approvals/pending` | Approval list |
| POST | `/approvals/{approval_id}/decide` | Authorized decision |
| GET | `/overview` | Aggregate status |

The live OpenAPI is the final source for parameters and schemas. This API offers no web
interface; the removed dashboard and showcase applications do not need to be started.

### Gateway and approval lifecycle

Codex connects directly to the HTTP MCP gateway; Antigravity connects through the
binding-scoped stdio bridge. The gateway stores policy, credentials, approvals and durable
operation state. A default write approval returns pending with an operation ID; it does not
keep a long stdio call open. `mesa operations approve/reject` records a decision only for a
valid pending operation, an active client/binding and an ADMIN principal. The gateway's normal
consumer runs the approved work. The same idempotency key returns the same operation.

The CLI uses the public operation ID. The control API path
`POST /control/mcp/approvals/{approval_id}/decide` uses the approval ID instead;
the two identifiers are not interchangeable. When legacy middleware returns only an
approval ID, decide through the control API.

Credential install, doctor, rotate, disable/uninstall, protected XDG files and
operator CLI examples are in the [MCP guide](docs/core/mcp/).

### Evidence boundary

An activity record can show that a context response was delivered; it does not prove
that the model actually used that information or that the answer is correct. Human
approval is not the same as the Core V4 `human_review` legal capability flag.

## v0.9.1 SDK and CLI additions

`mesa add` waits for ACTIVE by default (`--no-wait` returns admission); `Mesa.add(text, source=..., wait=True)` explicitly waits because its tagged SDK default is `wait=False`. Terminal chunk errors include mutation ID, state and error class; `RETRY_PENDING` remains pending. Delete with `mesa delete --source <ref>` or `Mesa.delete(source=...)`; document IDs remain supported. Optional `[ml]` BGE reranking adds `rerank_score` without replacing fusion fields. V4 HTTP routes and request shapes remain compatible.
