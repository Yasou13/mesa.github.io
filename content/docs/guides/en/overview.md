## What Core owns

MESA Core stores durable, scoped memory with source evidence. SQLite owns canonical records and the BM25 indexes; LanceDB holds the optional vector projection. Applications use the evidence to write answers.

## Start locally

Follow the [local quickstart](docs/core/getting-started/) with `mesa-memory==0.10.0`. Use `mesa start`, `mesa add` and `mesa search` for BM25 search. Use `mesa setup` to add a chat model for answers and summaries.

## Release baseline

These guides follow [Core v0.10.0](https://github.com/Yasou13/MESA/tree/v0.10.0). Search uses BM25 with prefix matching and optional vectors and reranking. It applies Turkish legal rules by default. Versioned documents support point-in-time search with `valid_at`. See the [release notes](docs/core/release-notes-0.10.0/) for file uploads, grounded answers and the other changes. Production certification is still pending.
