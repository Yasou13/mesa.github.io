## Core 0.11.0

MESA Core 0.11.0 is an MVP release. Production certification is pending. The [published benchmark results](benchmark/) cover earlier releases.

## Follow a result back to its source

Core retains original uploads by revision and deduplicates identical files. Authorized readers can download a retained original. Citation ranges include PDF pages, spreadsheet sheets or rows when available. CSV uploads preserve headers with row groups, and PDF uploads report empty pages and flag files without extractable text. See the [HTTP endpoints](docs/core/endpoints/) and [configuration guide](docs/core/configuration/).

## Choose an MCP profile

The default `read` profile lets clients list datasets and documents, inspect revisions, and open cited passages. Choose `write` to store or correct memory. The `admin` profile adds operations including purge and rollback. Generated client configurations use separate scoped credentials stored in `MESA_HOME`. See the [MCP guide](docs/mcp/) for profiles and client setup.

## Uploads, retries, and model limits

The sync and async SDKs rewind uploaded files before retrying. A saturated processing queue returns `Retry-After`. Model-backed operations report provider errors and return retry guidance when available. `MESA_ANSWER_MAX_TOKENS` sets the server's output limit for answers and summaries. Its default is 1024, with an accepted range of 256–8192.

## Upgrade from an earlier release

Stop the running server and back up the MESA home and storage. Install `mesa-memory==0.11.0` and start the server to apply the storage migration. Existing revisions without retained originals remain readable as text. Run `mesa mcp config <client> --profile <profile>` again to replace the old client configuration. See the [upgrade guide](docs/core/migration/) and [release history](docs/core/release-notes/).
