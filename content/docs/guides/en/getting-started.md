## Check the prerequisites

Use Python 3.11 or later on Linux, or Python 3.12–3.14 on Apple silicon macOS or Windows 10/11. This first search uses BM25 and needs no model account. See [minimum hardware and Docker setup](docs/core/installation/).

### Windows PowerShell

In a new working folder, run:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install mesa-memory==0.11.0
.\.venv\Scripts\mesa.exe start
```

Keep that window open. In a second PowerShell window in the same folder, run:

```powershell
'The Atlas archive opens at 09:00 on weekdays.' | Set-Content -Encoding utf8 archive-en.txt
.\.venv\Scripts\mesa.exe add archive-en.txt
.\.venv\Scripts\mesa.exe search "archive"
```

The remaining examples use Bash on Linux or macOS.

## Docker path

If you prefer containers, [install Docker](https://docs.docker.com/get-started/get-docker/) and skip to [Docker setup](#docker-setup).

## Install v0.11.0

Run these commands in a new working directory. The virtual environment keeps MESA packages separate from your other Python projects.

The v0.11.0 package is published on PyPI; the command pins that verified version. See [installation and extras](docs/core/installation/#guide-package-index-and-optional-extras).

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install mesa-memory==0.11.0
mesa --help
```

**Success:** the help lists `start`, `add`, `search` and `status`. For `mesa: command not found`, run `. .venv/bin/activate` in the correct directory.

## Start the local server

In Terminal 1:

```bash
mesa start
```

**Success:** the server starts at `http://127.0.0.1:8000` and logs `Application startup complete`. Keep this window open. Local storage is in `~/.mesa/data` and private credentials in `~/.mesa/credentials.json`.

Models and external providers are off by default; an existing `.env` configuration can change those defaults. This guide uses word search.

## Add a document and search

Open Terminal 2 in the same working directory and activate the environment:

```bash
. .venv/bin/activate
```

Create the UTF-8 sample below and save its receipt. MESA also accepts CSV, XLSX, DOCX, UYAP UDF, Markdown and PDFs with extractable text. A textless PDF returns a clear error. MESA keeps uploaded originals by default. [Download a retained original](docs/core/api-reference/#guide-upload-check-status-and-read-a-passage).

```bash
printf '%s\n' 'The Atlas archive opens at 09:00 on weekdays.' > archive-en.txt
mesa add archive-en.txt --source file://archive-en.txt --json > receipt.json
cat receipt.json
```

Selected receipt fields from the Core v0.9.5 recording are shown below. Your identifiers can differ; `receipt.json` contains your own complete receipt.

```json
{
  "document_id": "doc-5239a0bb570c977f678a3a48e2947b81",
  "revision_number": 1,
  "chunk_count": 1,
  "mutation_ids": [
    "8db5a8d0-d6f0-592c-8d23-23d27662de2c"
  ]
}
```

**Success:** the receipt includes `document_id`, `chunk_count` and `mutation_ids`. `mesa add` now waits for the revision to become ACTIVE before returning successfully. With `--no-wait`, the receipt confirms admission only.

## Verify processing has finished

Save the following code as `wait_for_document.py`. It reads local credentials automatically and checks the terminal state of every mutation:

```python
import json
from mesa_client import Mesa, MesaV4Client

receipt = json.load(open("receipt.json", encoding="utf-8"))
with Mesa() as local:
    with MesaV4Client(local.base_url, api_key=local.api_key) as client:
        for mutation_id in receipt["mutation_ids"]:
            state = client.wait_until_committed(mutation_id)
            print(mutation_id, state["state"])
            if state["state"] != "COMMITTED":
                raise SystemExit("Document processing failed")
```

```bash
python wait_for_document.py
```

**Success:** every line ends with `COMMITTED`. Another terminal state makes the script fail; do not treat that document as successfully processed. On timeout, check that the server is running and run the same script again. The [status API](docs/core/api-reference/) exposes the details.

`mesa status` reports server readiness and health; it does not verify that document mutations have finished.

## See your first search result

```bash
mesa search "archive"
```

Core v0.9.5 recorded CLI output:

```text
[1] score: 0.016 | doc-5239a0bb570c977f678a3a48e2947b81
    The Atlas archive opens at 09:00 on weekdays.
```

**Success:** the result contains your document’s `09:00` text and document identifier. Identifiers and scores can differ; a score is not a truth probability. Inspect source and revision fields in the [recorded example on the home page](https://mesamemory.dev/how-it-works/#example).

**Empty result:** run the completion script first, then search for the exact word in your document. **Connection error:** keep Terminal 1 running and check for healthy `mesa status` output. **Port already in use:** check for another MESA instance; this guide does not require deleting existing storage.

## Docker setup

This path needs Git, Docker Engine/Desktop and Compose. Open the pinned source release:

```bash
git clone --branch v0.11.0 --depth 1 https://github.com/Yasou13/MESA.git
cd MESA
docker compose -f docker-compose.v4.yml up --build -d
docker compose -f docker-compose.v4.yml exec mesa-v4 mesa status
```

**Success:** the status output shows `ready` and `healthy`. Compose publishes port 8000 only on the host loopback address; the volume preserves data and credentials.

Run the document, completion and search steps inside the container. Open a shell with:

```bash
docker compose -f docker-compose.v4.yml exec mesa-v4 sh
```

Skip virtual-environment activation in this shell. Create the sample file, then use the `mesa add` command and Python completion script above. Enter `exit` when done. A host-side `mesa` command does not automatically read container credentials. See the [deployment guide](docs/core/installation/) for details.

## Use Python or connect an MCP client

After your first successful search, open the [Python SDK examples](docs/core/examples/) or [MCP guide](docs/mcp/). Generate MCP settings with:

```bash
mesa mcp config codex --profile read
```

MESA keeps the profile’s API key in a separate credential file. A read-only key with the required scope grants can search and, with a configured chat model, ask questions.

## Enable optional models

You do not need this for your first search. For semantic search and extraction, review [model configuration](docs/core/configuration/) and [providers](docs/core/embedding-providers/). External providers can transmit data and incur usage charges. Enabling embeddings later backfills skipped vectors at startup. Local success does not establish production qualification; production checks remain incomplete.

## Waiting for activation

`mesa add` returns successfully after the revision becomes ACTIVE. `--no-wait` returns admission only. Receipts and CLI output above were recorded with the PyPI v0.9.5 package on 24 November 2026. The completion script remains an optional verification step.

## Ask a question or summarize a document

Stop the server, run `mesa setup` to choose and verify a chat model, then restart with `mesa start`. Try `mesa ask "When does the archive open?"` or run `mesa summarize DOCUMENT_ID` with the ID from your upload. A grounded answer links to its sources. If the retrieved evidence cannot support an answer, MESA returns `not_found`. See [model setup](docs/core/configuration/) and the [API guide](docs/core/api-reference/).
