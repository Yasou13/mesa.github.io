## Choose an embedding model

Run `mesa setup` to choose and verify embeddings and chat separately. With `[ml]` installed, `mesa setup --embedding local` downloads BAAI/bge-m3 if missing and checks that it can load offline. The local default uses 1,024 dimensions and normalized vectors. An external OpenAI-compatible embedding endpoint is also supported.

## Keep the embedding identity consistent

Changing the embedding model, revision, dimension or normalization requires a rebuild when existing vectors use another identity. Read [model configuration](docs/core/configuration/) before changing a populated store.

Chat uses `MESA_LLM_MODEL` and, for a local or custom OpenAI-compatible endpoint, `MESA_LLM_BASE_URL`. Ollama can serve chat through its `/v1` endpoint. Cloud endpoints require external providers to be enabled and may need an API key.
