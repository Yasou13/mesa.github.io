## Install the released package

MESA runs natively on Windows 10/11 and Apple silicon macOS with Python 3.12–3.14, and on Linux with Python 3.11 or later. See [PowerShell and Bash instructions](docs/core/getting-started/).

```bash
pip install mesa-memory==0.11.0
mesa start
```

The CLI creates local storage, credentials and the default workspace and dataset. BM25 search works with models off.

## Run on your own server with Docker

On a Linux server with Docker Engine and Compose v2, start the pinned profile:

```bash
git clone --branch v0.11.0 --depth 1 https://github.com/Yasou13/MESA.git
cd MESA
docker compose -f docker-compose.v4.yml up -d --build
docker compose -f docker-compose.v4.yml ps
```

The container runs as a non-root user with a read-only root filesystem, binds to host loopback, and keeps data in the `mesa-v4-data` volume. It prints the bootstrap API key once on first start. Store the key privately. This profile enables rate limits by default. See the [tagged Docker guide](https://github.com/Yasou13/MESA/blob/v0.11.0/docs/self-hosted-docker.md) for health checks, backups and upgrades.

## Minimum hardware

For up to 100,000 chunks, allow 2 vCPU and 4 GB RAM with models off, 6 GB RAM with an external 1,024-dimensional embedding server, or 8 GB RAM (16 GB recommended) with local BGE-M3 in the MESA process. The Docker guide lists 5, 10 or 15 GB of free SSD space for those three modes.

## Package index and optional extras

After an offline backup, upgrade the published package:

```bash
pip install --upgrade mesa-memory==0.11.0
```

Use `[ml]` for in-process embeddings or BGE reranking:

```bash
pip install "mesa-memory[ml]==0.11.0"
```

Run [`mesa setup`](docs/core/configuration/) to configure and check models. Production certification is still pending.
