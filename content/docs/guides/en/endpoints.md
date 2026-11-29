## Overview

Generated from the OpenAPI document published with Core v0.10.0 (commit 8e8de69). Example bodies are built from the schema to show the shape of a request; they are not recorded server responses.

Every endpoint except `/health/init` accepts an `X-API-Key` header. Chat also accepts a Bearer token. What a V4 call may touch is limited by the roles granted to that key; see [Security & Scope](docs/core/security/).

[Download the OpenAPI JSON](https://github.com/Yasou13/MESA/blob/8e8de69e556d7b902f23fab0e16727d750f456ef/docs/reference/openapi.json)

## V4 · memory, catalog and sessions

### POST /v4/catalog/workspaces

**Create Workspace** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4WorkspaceRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `tenant_name` | string \| null | no |  |
| `workspace_name` | string \| null | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /v4/catalog/workspaces

**List Workspaces** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `tenant_id` | query | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/catalog/datasets

**Create Dataset** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4DatasetRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_id": "docs-dataset"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `dataset_id` | string | yes |  |
| `tenant_name` | string \| null | no |  |
| `workspace_name` | string \| null | no |  |
| `dataset_name` | string \| null | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /v4/catalog/datasets

**List Datasets** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `tenant_id` | query | string | yes |
| `workspace_id` | query | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/catalog/documents

**Create Document** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4DocumentRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_id": "docs-dataset",
  "document_id": "archive-hours",
  "title": "Archive opening hours"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `dataset_id` | string | yes |  |
| `document_id` | string | yes |  |
| `title` | string | yes |  |
| `external_ref` | string \| null | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /v4/catalog/documents

**List Documents** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `tenant_id` | query | string | yes |
| `workspace_id` | query | string | yes |
| `dataset_id` | query | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/catalog/revisions

**Create Revision** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4RevisionRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_id": "docs-dataset",
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "revision_number": 1,
  "content_sha256": "string"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `dataset_id` | string | yes |  |
| `document_id` | string | yes |  |
| `revision_id` | string | yes |  |
| `revision_number` | integer | yes |  |
| `content_sha256` | string | yes |  |
| `supersedes_revision_id` | string \| null | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /v4/catalog/revisions

**List Revisions** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `tenant_id` | query | string | yes |
| `workspace_id` | query | string | yes |
| `dataset_id` | query | string | yes |
| `document_id` | query | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/catalog/source-chunks

**Create Source Chunk** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4SourceChunkRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_id": "docs-dataset",
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "chunk_id": "chunk-1",
  "title": "Archive opening hours",
  "content": "The archive opens at nine on weekdays.",
  "source_ref": "demo://archive-hours"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `dataset_id` | string | yes |  |
| `document_id` | string | yes |  |
| `revision_id` | string | yes |  |
| `chunk_id` | string | yes |  |
| `title` | string | yes |  |
| `content` | string | yes |  |
| `source_ref` | string | yes |  |
| `revision_number` | integer | no |  |
| `chunk_ordinal` | integer | no |  |
| `finalize_revision` | boolean | no |  |
| `external_ref` | string \| null | no |  |
| `supersedes_revision_id` | string \| null | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### DELETE /v4/catalog/documents/{document_id}

**Purge Document** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `document_id` | path | string | yes |
| `tenant_id` | query | string | yes |
| `workspace_id` | query | string | yes |
| `dataset_id` | query | string | yes |

**Responses**

- `202` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/sessions/start

**Start Session** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4SessionStartRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_ids": [
    "string"
  ],
  "agent_id": "docs-agent"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `dataset_ids` | array<string> | yes |  |
| `agent_id` | string | yes |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /v4/capability

**Get Capability** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response · `V4CapabilityResponse`

*Example*

```json
{
  "api_version": "v4",
  "features": [
    "string"
  ],
  "capabilities": {
    "canonical_ledger": true,
    "projection_outbox": true,
    "idempotent_ingestion": true,
    "vector_retrieval": true,
    "lexical_retrieval": true,
    "assertion_relational_lane": true
  },
  "validation": {
    "mode": 0,
    "policy": "deterministic_only",
    "llm_validation_enabled": false,
    "validator_count": 0
  },
  "limits": {
    "rebuild_kind": "projection",
    "rebuild_scope": "storage_root",
    "requires_offline_runner": true
  }
}
```

### POST /v4/operations/rebuild

**Create Rebuild Operation** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `Idempotency-Key` | header | string | yes |

**Responses**

- `202` Successful Response · `V4OperationResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "operation_id": "<operation_id>",
  "operation_kind": "projection_rebuild",
  "scope": "storage_root",
  "state": "string",
  "attempt": 0,
  "progress": {
    "completed": 0,
    "total": 0
  }
}
```

### GET /v4/operations/{operation_id}

**Get Rebuild Operation** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `operation_id` | path | string | yes |

**Responses**

- `200` Successful Response · `V4OperationResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "operation_id": "<operation_id>",
  "operation_kind": "projection_rebuild",
  "scope": "storage_root",
  "state": "string",
  "attempt": 0,
  "progress": {
    "completed": 0,
    "total": 0
  }
}
```

### POST /v4/operations/{operation_id}/cancel

**Cancel Rebuild Operation** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `operation_id` | path | string | yes |

**Responses**

- `200` Successful Response · `V4OperationResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "operation_id": "<operation_id>",
  "operation_kind": "projection_rebuild",
  "scope": "storage_root",
  "state": "string",
  "attempt": 0,
  "progress": {
    "completed": 0,
    "total": 0
  }
}
```

### POST /v4/operations/{operation_id}/retry

**Retry Rebuild Operation** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `operation_id` | path | string | yes |

**Responses**

- `202` Successful Response · `V4OperationResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "operation_id": "<operation_id>",
  "operation_kind": "projection_rebuild",
  "scope": "storage_root",
  "state": "string",
  "attempt": 0,
  "progress": {
    "completed": 0,
    "total": 0
  }
}
```

### POST /v4/rebuild

**Rebuild Index** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `tenant_id` | query | string \| null | no |
| `workspace_id` | query | string \| null | no |
| `dataset_id` | query | string \| null | no |
| `Idempotency-Key` | header | string | yes |

**Responses**

- `202` Successful Response · `V4OperationResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "operation_id": "<operation_id>",
  "operation_kind": "projection_rebuild",
  "scope": "storage_root",
  "state": "string",
  "attempt": 0,
  "progress": {
    "completed": 0,
    "total": 0
  }
}
```

### POST /v4/memory/insert

**Insert Memory** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4MemoryInsertRequest`

```json
{
  "session_id": "<session_id>",
  "dataset_id": "docs-dataset",
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "chunk_id": "chunk-1",
  "title": "Archive opening hours",
  "source_ref": "demo://archive-hours",
  "content": "The archive opens at nine on weekdays."
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `session_id` | string | yes |  |
| `dataset_id` | string | yes |  |
| `document_id` | string | yes |  |
| `revision_id` | string | yes |  |
| `chunk_id` | string | yes |  |
| `title` | string | yes |  |
| `source_ref` | string | yes |  |
| `content` | string | yes |  |
| `evidence_span` | string | no |  |
| `revision_number` | integer | no |  |
| `chunk_ordinal` | integer | no |  |
| `finalize_revision` | boolean | no |  |
| `supersedes_revision_id` | string \| null | no |  |
| `metadata` | object | no |  |
| `legal_identity` | V4LegalIdentityRequest \| null | no |  |
| `idempotency_key` | string \| null | no |  |

**Responses**

- `202` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/documents

**Ingest Document** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4DocumentIngestRequest`

```json
{
  "dataset_id": "docs-dataset",
  "document_id": "archive-hours",
  "title": "Archive opening hours",
  "source_ref": "demo://archive-hours",
  "content": "The archive opens at nine on weekdays.",
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `session_id` | string \| null | no |  |
| `tenant_id` | string \| null | no |  |
| `workspace_id` | string \| null | no |  |
| `agent_id` | string \| null | no |  |
| `dataset_id` | string | yes |  |
| `document_id` | string | yes |  |
| `title` | string | yes |  |
| `source_ref` | string | yes |  |
| `content` | string | yes |  |
| `metadata` | object | no |  |

**Responses**

- `202` Successful Response · `V4DocumentIngestResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "revision_number": 1,
  "chunk_count": 1,
  "mutation_ids": [
    "string"
  ],
  "duplicate": true
}
```

### POST /v4/documents/upload

**Upload Document** · Requires `X-API-Key`.

**Request body** · `multipart/form-data` · `object`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `session_id` | string \| null | no |  |
| `tenant_id` | string \| null | no |  |
| `workspace_id` | string \| null | no |  |
| `agent_id` | string \| null | no |  |
| `dataset_id` | string | yes |  |
| `document_id` | string | yes |  |
| `title` | string | yes |  |
| `source_ref` | string | yes |  |
| `metadata` | string \| null | no | JSON object encoded as a string |
| `valid_from` | string \| null | no |  |
| `valid_to` | string \| null | no |  |
| `file` | string | yes |  |

**Responses**

- `202` Successful Response · `V4DocumentIngestResponse`
- `413` File or extracted text exceeds its size limit
- `422` Invalid fields or unsupported document

*Example*

```json
{
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "revision_number": 1,
  "chunk_count": 1,
  "mutation_ids": [
    "string"
  ],
  "duplicate": true
}
```

### GET /v4/documents/{document_id}

**Get Document Status** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `document_id` | path | string | yes |
| `tenant_id` | query | string | yes |
| `workspace_id` | query | string | yes |
| `dataset_id` | query | string | yes |

**Responses**

- `200` Successful Response · `V4DocumentStatusResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "document_id": "archive-hours",
  "tenant_id": "docs-tenant",
  "dataset_id": "docs-dataset",
  "title": "Archive opening hours",
  "status": "string",
  "external_ref": "string"
}
```

### GET /v4/documents/{document_id}/text

**Get Document Text** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `document_id` | path | string | yes |
| `tenant_id` | query | string | yes |
| `workspace_id` | query | string | yes |
| `dataset_id` | query | string | yes |
| `revision_id` | query | string \| null | no |
| `start` | query | integer \| null | no |
| `end` | query | integer \| null | no |

**Responses**

- `200` Successful Response · `V4DocumentTextResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "revision_number": 1,
  "status": "string",
  "total_length": 0,
  "start": 0
}
```

### POST /v4/documents/{document_id}/summary

**Summarize Document** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `document_id` | path | string | yes |

**Request body** · `application/json` · `V4DocumentSummaryRequest`

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_id": "docs-dataset"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tenant_id` | string | yes |  |
| `workspace_id` | string | yes |  |
| `dataset_id` | string | yes |  |
| `revision_id` | string \| null | no |  |

**Responses**

- `200` Successful Response · `V4DocumentSummaryResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "document_id": "archive-hours",
  "revision_id": "revision-1",
  "revision_number": 1,
  "status": "string",
  "summary": "string",
  "parts": 1
}
```

### POST /v4/memory/search

**Search Memory** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4SearchRequest`

```json
{
  "query": "When does the archive open?",
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_ids": [
    "docs-dataset"
  ]
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `session_id` | string \| null | no |  |
| `tenant_id` | string \| null | no |  |
| `workspace_id` | string \| null | no |  |
| `agent_id` | string \| null | no |  |
| `dataset_ids` | array<string> \| null | no |  |
| `document_ids` | array<string> \| null | no |  |
| `query` | string | yes |  |
| `limit` | integer | no |  |
| `jurisdiction` | string \| null | no |  |
| `valid_at` | string \| null | no |  |
| `valid_from` | string \| null | no |  |
| `valid_to` | string \| null | no |  |
| `graph_mode` | enabled · disabled | no | Accepted for older clients. Core 0.9.5 has no graph search, so the value has no effect. |

**Responses**

- `200` Successful Response · `V4SearchResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "session_id": "<session_id>",
  "dataset_ids": [
    "string"
  ],
  "results": [
    {
      "document_id": "archive-hours",
      "revision_id": "revision-1",
      "revision_number": 1,
      "chunk_id": "chunk-1",
      "span": {},
      "page": 1
    }
  ],
  "degraded_sources": [],
  "scope_audit": {
    "contract_version": "string",
    "enforcement_stage": "string",
    "requested_scope": {},
    "requested_scope_identity": "string",
    "query_identity": "string",
    "evaluated_candidate_count": 0
  },
  "vector_lane": {
    "contract_version": "string",
    "status": "string",
    "representation_version": "string",
    "embedding_space_id": "string",
    "registry_artifact_count": 0,
    "compatible_registry_artifact_count": 0
  }
}
```

### POST /v4/ask

**Ask Memory** · Requires `X-API-Key`.

**Request body** · `application/json` · `V4AskRequest`

```json
{
  "question": "When does the archive open?",
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_ids": [
    "docs-dataset"
  ]
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `question` | string | yes |  |
| `session_id` | string \| null | no |  |
| `tenant_id` | string \| null | no |  |
| `workspace_id` | string \| null | no |  |
| `agent_id` | string \| null | no |  |
| `dataset_ids` | array<string> \| null | no |  |
| `document_ids` | array<string> \| null | no |  |
| `jurisdiction` | string \| null | no |  |
| `valid_at` | string \| null | no |  |
| `valid_from` | string \| null | no |  |
| `valid_to` | string \| null | no |  |
| `limit` | integer | no |  |
| `expand` | none · neighbors · article | no |  |
| `retrieval_mode` | single · adaptive | no |  |

**Responses**

- `200` Successful Response · `V4AskResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "answer": "string",
  "citations": [
    {
      "source_number": 1,
      "document_id": "archive-hours",
      "revision_id": "revision-1",
      "revision_number": 1,
      "chunk_id": "chunk-1",
      "span": {}
    }
  ],
  "not_found": true,
  "not_found_reason": "string",
  "usage": {
    "prompt_tokens": 0,
    "completion_tokens": 0,
    "total_tokens": 0
  },
  "latency_ms": 0.5
}
```

### GET /v4/mutations/{mutation_id}

**Mutation Status** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `mutation_id` | path | string | yes |

**Responses**

- `200` Successful Response · `V4MutationStatusResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "mutation_id": "<mutation_id>",
  "candidate_id": "string",
  "state": "string",
  "failure_class": "string",
  "rejection_reason": "string",
  "tier3_audit": {}
}
```

### POST /v4/mutations/{mutation_id}/rollback

**Rollback Mutation** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `mutation_id` | path | string | yes |

**Responses**

- `202` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /v4/mutations/{mutation_id}/replay

**Replay Mutation** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `mutation_id` | path | string | yes |

**Responses**

- `202` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /v4/sessions/{session_id}/context

**Get Context** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `session_id` | path | string | yes |
| `query` | query | string | no |
| `token_budget` | query | integer | no |
| `jurisdiction` | query | string \| null | no |
| `valid_at` | query | string \| null | no |
| `valid_from` | query | string \| null | no |
| `valid_to` | query | string \| null | no |
| `retrieval_mode` | query | single · adaptive | no |
| `expand` | query | none · neighbors · article | no |

**Responses**

- `200` Successful Response · `V4ContextResponse`
- `422` Validation Error · `HTTPValidationError`

*Example*

```json
{
  "tenant_id": "docs-tenant",
  "workspace_id": "docs-workspace",
  "dataset_ids": [
    "string"
  ],
  "agent_id": "docs-agent",
  "session_id": "<session_id>",
  "context": "string"
}
```

### POST /v4/sessions/{session_id}/end

**End Session** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `session_id` | path | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

## OpenAI-compatible chat

### POST /v1/chat/completions

**Chat Completions** · Requires a Bearer token or `X-API-Key`.

**Request body** · `application/json` · `OpenAIChatCompletionsRequest`

```json
{
  "messages": [
    {
      "role": "user",
      "content": "When does the archive open?"
    }
  ],
  "model": "mesa"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | string | no |  |
| `messages` | array<OpenAIChatMessage> | yes |  |
| `stream` | boolean | no |  |
| `document_ids` | array<string> \| null | no |  |
| `valid_at` | string \| null | no |  |
| `limit` | integer | no |  |
| `expand` | none · neighbors · article | no |  |
| `retrieval_mode` | single · adaptive | no |  |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

## Health and metrics

### GET /health/init

**Health Init** · No API key required.

**Responses**

- `200` Successful Response

### GET /health

**Health** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response

### GET /metrics

**Metrics** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response

## MCP control plane

### GET /control/mcp/clients

**List Clients** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response

### POST /control/mcp/clients

**Create Client** · Requires `X-API-Key`.

**Request body** · `application/json` · `ClientCreateReq`

```json
{
  "client_id": "string",
  "display_name": "string",
  "client_type": "string",
  "principal_id": "string"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `client_id` | string | yes |  |
| `display_name` | string | yes |  |
| `client_type` | string | yes |  |
| `principal_id` | string | yes |  |
| `metadata` | object | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/clients/{client_id}

**Get Client** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `client_id` | path | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/connections

**List Connections** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `client_id` | query | string \| null | no |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/settings

**Get Settings** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response

### POST /control/mcp/settings

**Update Setting** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `key` | query | string | yes |
| `value` | query | object | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /control/mcp/policies

**Create Policy** · Requires `X-API-Key`.

**Request body** · `application/json` · `PolicyCreateReq`

```json
{
  "rule_id": "string",
  "scope_type": "string",
  "operation": "string",
  "effect": "string",
  "created_by": "string"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `rule_id` | string | yes |  |
| `scope_type` | string | yes |  |
| `operation` | string | yes |  |
| `effect` | string | yes |  |
| `created_by` | string | yes |  |
| `scope_id` | string \| null | no |  |
| `priority` | integer | no |  |
| `conditions` | object | no |  |

**Responses**

- `201` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/policies

**List Policies** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `operation` | query | string \| null | no |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### PUT /control/mcp/clients/{client_id}/enabled

**Toggle Client Enabled** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `client_id` | path | string | yes |
| `enabled` | query | boolean | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/clients/{client_id}/bindings

**List Bindings** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `client_id` | path | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/managed-clients

**List Managed Clients** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response

### POST /control/mcp/credentials/{credential_id}/revoke

**Revoke Managed Credential** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `credential_id` | path | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/activity

**List Activity** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `limit` | query | integer | no |
| `offset` | query | integer | no |
| `client_id` | query | string \| null | no |
| `status` | query | string \| null | no |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/activity/{call_id}

**Get Activity Call** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `call_id` | path | string | yes |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/approvals

**List Approvals** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `status` | query | string \| null | no |
| `limit` | query | integer | no |
| `offset` | query | integer | no |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/approvals/pending

**List Pending Approvals Endpoint** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `client_id` | query | string \| null | no |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### POST /control/mcp/approvals/{approval_id}/decide

**Decide Approval Endpoint** · Requires `X-API-Key`.

**Parameters**

| Name | In | Type | Required |
| --- | --- | --- | --- |
| `approval_id` | path | string | yes |

**Request body** · `application/json` · `DecideApprovalReq`

```json
{
  "status": "string"
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `status` | string | yes |  |
| `reason` | string \| null | no |  |

**Responses**

- `200` Successful Response
- `422` Validation Error · `HTTPValidationError`

### GET /control/mcp/overview

**Get Overview** · Requires `X-API-Key`.

**Responses**

- `200` Successful Response
