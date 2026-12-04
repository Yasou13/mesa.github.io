## Tenant is the authorization boundary

Authenticated keys bind a principal; tenant/workspace/dataset OWNER, WRITER and READER roles inherit downward. Agent IDs describe context, not credentials. Sessions freeze dataset membership. Purge and rollback need explicit dataset permissions in addition to roles. Scope is checked before retrieval ranking.

## Deployment responsibilities remain

Core does not encrypt SQLite or LanceDB data at rest. Protect volumes, OS permissions, backups and networks. Versioned memory, health and metrics need an API key, but readiness, OpenAPI, Swagger and Redoc have public boundaries. Provide TLS and access policy at the deployment edge.

## Evidence is untrusted input

Source-linked context is not independently verified truth. `UNTRUSTED_MEMORY_EVIDENCE` must remain data in downstream prompts and tools. Avoid logging content, credentials, model output or claim tokens. Model consensus does not guarantee legal correctness or eliminate hallucinations.

<a id="v095-operation"></a>

## Purge and local credentials

Purge erases the document’s owned source and extracted text while retaining audit IDs and hashes. Retained originals are removed when their last revision reference is purged. Shared assertion/entity text remains while another document owns it. Protect local credentials and generated MCP configuration.

## Request rate limits

With `MESA_RATE_LIMIT_ENABLED=true`, each authenticated principal is limited to 60 requests per minute and 10,000 per day by default on `/v4/*`, `/v1/chat/completions` and `/control/*`. Set `MESA_RATE_LIMIT_PER_MINUTE` and `MESA_DAILY_REQUEST_LIMIT` to change the limits. Local `mesa start` defaults to off and the self-hosted Docker profile defaults to on. Daily counts persist in SQLite. An over-limit request returns HTTP 429 with `Retry-After`.
