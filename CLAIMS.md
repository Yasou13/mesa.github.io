# Public claim verification

Verification date: 2026-10-01

Core HEAD was rechecked at `8af7941` before the final visual pass. That merge
adds the V4 temporal request schema in `mesa_api/v4_router.py` plus its focused
test and lockfile update; it does not change the version, storage ownership,
retrieval origins, interface boundaries, or readiness claims recorded below.

This checklist records the source used for important public website claims.
It is not a substitute for the repositories' own release or certification
authority.

| Claim | Source | Result |
|---|---|---|
| Core is version 0.7.1, V4 release candidate, production `NO-GO` | `Yasou13/MESA` `README.md`, `pyproject.toml`, `docs/architecture-v4.md` at `8af7941` | Verified |
| SQLite is canonical; LanceDB and Kùzu are derived projections | Core architecture, API reference, DAO/provider code at `7c03eff` | Verified |
| V4 retrieval can report vector, BM25, assertion, and graph origins | Core `docs/api-reference.md`, `mesa_api/v4_router.py`, DAO retrieval, and `tests/test_v4_independent_retrieval_audit.py` at `7c03eff` | Verified |
| The public fixture has `Alice knows Aurora`, all four lanes at rank 1, and expected RRF `4/61` | Core `test_real_four_lanes_fuse_once_and_repeat_deterministically` at `7c03eff` | Verified; labelled fixture, not benchmark |
| Dataset/tenant/agent/temporal/jurisdiction eligibility is applied before fusion | Core independent retrieval audit tests and V4 route/DAO code at `7c03eff` | Verified |
| V4 exposes HTTP and sync/async Python SDK surfaces | Core API reference and `mesa_client/client.py` at `7c03eff` | Verified |
| MCP exists as a V3-compatible direct stdio server and a newer V4 gateway/bridge path | Core README, `README_MCP.md`, package scripts, and MCP source at `7c03eff` | Verified |
| MESA Data is Turkish legal-data infrastructure, not a universal ingestion product | `Yasou13/MESA_Data` README/config/source at `6b5a444` | Verified |
| Resmî Gazete, Mevzuat, and AYM are enabled; Yargıtay is configured but disabled | MESA Data `config/sources.yaml` at `6b5a444` | Verified |
| MESA QA tests correctness, temporal behavior, persistence, restarts, and isolated candidate repair with no automatic merge/push | `Yasou13/MESA_QA` README/config/scenarios at `4f6c7ec` | Verified |
| Profile B certification remains blocked; no legitimate passing runtime transaction was executed | `Yasou13/MESA_E2E_Certification` independent audit at `4ec51e0` | Verified |
| MESA Law is a provenance-sensitive legal reference workflow over a versioned V4 HTTP boundary | `Yasou13/MESA_Law` contract and UI/UX verification at `e71f785` | Verified |
| Law-side gates passed but full-stack/live Core integration remains `NO-GO` | MESA Law `docs/mvp-final-verification.md` at `e71f785` | Verified |
| Public maintainer/contact identity is the `Yasou13` GitHub account and Core issue tracker | Repository ownership and public links | Verified without inferring a company or team |

## Source inconsistency handled

The short retrieval paragraph in `docs/architecture-v4.md` groups retrieval as
SQL, vector, and graph lanes. The current API reference, capability contract,
runtime route/DAO code, and independent retrieval tests expose four result
origins: `vector`, `bm25`, `assertion`, and `graph`. The website follows the
executable contract and tests, and explicitly notes this documentation
compression on the Core page instead of silently treating the older three-lane
wording as exact.

## Claims deliberately not made

- no customer, pilot, testimonial, adoption, or production-deployment claims;
- no universal latency, accuracy, uptime, security, or compliance guarantee;
- no pricing, SaaS, hosted cloud, commercial support, or enterprise plan;
- no valid current Profile B PASS;
- no claim that the historical or internal benchmark material is production
  evidence;
- no claim that MESA Law has completed live Core/full-stack integration;
- no claim that MESA Data is a general-purpose web ingestion platform.

## Beginner introduction revision — 2026-10-18

The home and how-it-works explanations were checked directly against the local
Core checkout at `d3947846615e63b48dc7a5df9f1051b29f734263` (v0.8.1).

| Explanation / diagram | Core evidence |
|---|---|
| Application → Core → source-linked evidence; application model writes the answer | `docs/architecture-v4.md` (runtime, retrieval, limitations), `docs/retrieval-and-graph.md` (context); Core retrieval does not generate answers |
| Source admission is separate from completed processing | `docs/architecture-v4.md` (canonical ingestion, pipeline and failure model) |
| SQLite authority; derived LanceDB/Kùzu views; SQL → vector → graph writes | `docs/architecture-v4.md` (pipeline, canonical entities), `README.md` |
| Four lanes and eligibility before rank contribution | `mesa_storage/dao.py::MemoryDAO.search_v4_memory`, `docs/retrieval-and-graph.md` |
| RRF combines ranks rather than truth probabilities | `mesa_storage/retrieval_scope.py::compute_rrf_lane_score`, `rrf_fuse_lanes` |
| Document/revision/chunk/evidence source chain | `docs/architecture-v4.md` (canonical ingestion, retrieval) |
| Real fixture: four rank-one lanes, deterministic replay, 4/61 | `tests/test_v4_independent_retrieval_audit.py::test_real_four_lanes_fuse_once_and_repeat_deterministically` |

The Atlas archive note is explicitly fictional and illustrative. The browser
walkthrough performs no Core query or model call. Its four stages explain the
lifecycle, rather than reproduce runtime timing or imply measured quality.
The repository fixture is separately disclosed as a contract test using mock
vectors, not a semantic benchmark. No new readiness or customer claims are made.

## Architecture diagrams and spacing revision — 2026-10-18

The detailed architecture page follows the same Core v0.8.1 `d394784` baseline.
Runtime and module boundaries, the canonical/derived-store split and ownership
recovery follow `docs/architecture-v4.md`. The write path separates HTTP 202
admission from terminal completion, and pipeline aggregate states from mutation
write states, following `docs/concepts-and-ingestion.md`. Model extraction of
0..N facts was checked in `mesa_memory/extraction/service.py`; ordered write
handling was checked in `mesa_workers/projection_worker.py`. Read-side scope,
four lanes, default single query, optional adaptive context and 2048-token
context defaults follow `docs/retrieval-and-graph.md` and the prior source map.
Diagrams represent responsibilities inside the supported combined process,
not independent storage-writing services. The simplified Atlas example remains
illustrative. No runtime capability or certification claim was added.

## Evidence change scenario — 2026-10-24

The home and how-it-works scenario now illustrates three-document dependency
retrieval, explicit revision replacement, session dataset access, and source
rollback. The Atlas project, services, team, passages and displayed responses
are fictional, scripted examples; they are not recorded Core query results or
quality measurements. Links identify immutable Core v0.8.1 `d394784` evidence:

| Displayed mechanism | Source at d394784 |
|---|---|
| Three-hop supported graph path | `tests/test_v4_independent_retrieval_audit.py::test_real_three_hop_mixed_direction_and_path_alignment` (real Kùzu graph; no semantic quality claim) |
| Matched and supporting source passages remain aligned | `tests/test_v4_independent_retrieval_audit.py::test_graph_primary_source_and_parallel_paths_remain_aligned` |
| Out-of-scope data cannot contribute to any lane or model-visible context | `tests/test_v4_independent_retrieval_audit.py::test_all_lanes_reject_shared_entity_scope_collisions_before_fusion` (real SQL/graph, mock vectors) |
| Explicitly ingested new revision supersedes prior assertions | `docs/architecture-v4.md`, artifact ownership and rollback |
| Source-owned rollback; independent knowledge survives | `docs/architecture-v4.md`, artifact ownership and rollback |

The revision example does not imply automatic truth resolution between arbitrary
conflicting documents. Access examples describe a server-bound session's data
scope, not client-side security enforcement. The operations source is visibly
excluded from the illustrated model context when access is absent; its sample
metadata is shown only to explain the fictional scene. The updated status does
not certify project readiness. MESA returns evidence, while the application's
model produces the final answer. Existing alpha/readiness notices remain.


## v0.9.0 alignment — 2026-10-28

Current website baseline: `7062fafe2cff8442eb84d1da60df164099526c8e`.
GitHub release `v0.9.0` is published (not draft or prerelease); PyPI
`mesa-memory` 0.9.0 is available and requires Python >=3.11. Checked against
the public GitHub release and PyPI JSON APIs on 28 October 2026.
Earlier entries above retain their original reviewed baselines.

- Local CLI/storage/credentials: `README.md`, `mesa_mcp/local_cli.py`.
- Local `Mesa()` connection precedence, document ingestion and evidence context:
  `mesa_client/client.py`.
- Whole-document chunk/revision/duplicate and admission contracts:
  `docs/api-reference.md`, `mesa_api/v4_router.py`, pinned OpenAPI 0.9.0.
- Models-off BM25, optional graph and skipped-lane backfill:
  `docs/configuration.md`, `docs/architecture-v4.md`.
- Direct V4 stdio uses client approvals and API grants; HTTP gateway approvals
  and audit remain separate: `README_MCP.md`, `docs/security-and-privacy.md`.
- Purge erases owned text while retaining audit IDs/hashes; another owning
  document can retain shared text: `docs/security-and-privacy.md`.
- NO-GO remains; publication supplies no new production qualification.
  Other repositories keep their previously reviewed immutable baselines.

All current Core source links were checked against this Git object.
The website SDK verification runs both the explicit V4 snippet and the local
Mesa snippet using fixture HTTP transport and released request schemas; it
checks admission, COMMITTED/REJECTED handling and local credential discovery.
It does not claim a real-provider or production-capacity run.

## v0.9.1 / Round 13–14 verification — 2026-11-01

- GitHub release API confirms published `v0.9.1`, release commit `e2f984d4ad97c01782a347e29e44808e5a16dad3`; local tag dereference matches it. The tag is annotated and unsigned under the owner’s explicit release exception; no GPG preflight PASS is claimed.
- PyPI version JSON endpoint returned HTTP 404. Website commands use the GitHub wheel; package-index install/upgrade commands remain conditional.
- Core cache, guides baseline, source links and OpenAPI snapshot pin the same commit. Imported cache updates do not replace handwritten guides or English source copies.
- Runtime RRF vector 8.0, other lanes 1.0, k=60 and zero-weight behavior: tagged `docs/configuration.md` and `mesa_memory/config.py`. Unit-weight calculator/fixture is labelled explicitly.
- Article-aware auto/plain planning, 512-token bound, retry plan preservation and ambiguous-prefix 409: tagged configuration and chunking implementation.
- Optional BGE reranker settings, lazy load, worker execution and retained fusion fields: tagged configuration/retrieval docs.
- CLI default wait is verified. The requested checklist’s SDK-default claim is contradicted by `mesa_client/client.py`: `Mesa.add(..., wait=False)`. Website examples explicitly opt in with `wait=True`. `Mesa.add` takes document text, not a filename; source deletion and terminal failures are checked against tagged client code.
- DEV matrix, split, model/hardware, CPU/GPU latency and limitations: tagged `docs/retrieval-and-graph.md#round-14-dev-benchmark` and `docs/benchmarks/round14_dev.json`. These are not test-split results or production qualification. DAO microcheck is synthetic and excludes HTTP/auth/model time.
- Home demo record and capture baseline remain v0.9.0. No new recording is claimed. Existing V4 routes and request shapes remain compatible.
- `https://mesamemory.dev/` returned HTTP 403. No claim of current live release state. Alpha / production NO-GO and independent certification blockers remain unchanged.

## Full v0.9.1 re-audit — superseding publication state, 2026-11-01

PyPI publication completed after the earlier 404 check. The version JSON now returns 200; wheel and sdist are present and not yanked. The wheel upload is `2026-11-01T16:25:12.917825Z` (19:25 Istanbul). SHA256: `84aa8f285496319a8b1392cddfac43d7d088a05e567b82317fb5e07ca2901a83`. All 149 wheel Python files match the pinned v0.9.1 tag. Current installation and copy boxes use `pip install mesa-memory==0.9.1`; upgrade uses `pip install --upgrade mesa-memory==0.9.1`. Earlier 404 observations remain historical only.

The released wheel was run in a temporary Linux environment using existing Core dependencies, models/graph disabled and a dedicated loopback port/storage root. Real EN/TR CLI ingestion, default ACTIVE waiting, revision replacement, immediate search, source deletion, SDK `wait=True` and CLI `--no-wait` passed. This is not a clean dependency installation, Docker check, real-model run or production qualification.

The full review found and fixed long source-path overflow, unreadable mobile table wrapping, absent handwritten guide search content and deferred demo initialization layout shift. SDK example verification was repaired for the receipt-file quickstart and now exercises activation, source deletion, retryable and terminal mutation states. Mutation polling (2 seconds) and revision activation polling (1 second) are distinguished. The browser check now correctly distinguishes standalone Get started from the docs workspace's intentionally hidden background, while retaining the original overflow and CLS thresholds.

## v0.9.2 alignment — 7 November 2026

Current Core baseline: `8cd2cfe1df5356e73b3bef83ae640850fd54c798` (`v0.9.2`). Earlier dated entries retain their original reviewed baselines. Official release metadata and PyPI JSON were checked live; wheel/sdist are not yanked and match official release SHA256 digests. All 150 Python files in the wheel match the release tag.

| Current claim | Source and qualification |
| --- | --- |
| Legal rules default on; model SPO extraction defaults off independently of models | Tagged `docs/configuration.md`, runtime settings and `CHANGELOG.md` |
| Legal items are versioned, chunk-offset snapshots separate from SPO and fusion scoring | Tagged `mesa_storage/dao.py`, `mesa_storage/legal_rules.py`, configuration; purge clears quotes |
| Exact legal matches reserve at most three leading results; decision identity uses first 300 characters of chunk zero | Tagged DAO exact selection and `_rerank_results`; authorization and document order retained |
| Legal rules off bypasses legal search and hides returned overlays while retaining durable data | Tagged DAO, graph provider and configuration; generic retrieval remains |
| Queue pressure waits without repeating the chunk plan; SDK uses remaining document deadline | Tagged `docs/concepts-and-ingestion.md`, router and client |
| Bounded CPU work restores health responsiveness in measured repros | Official release security notes; no faster-heavy-query or general latency claim |
| Heavy search ~11.6 s, ~5 MB readiness ~7 min; scan/Unicode stalls, UUID ties and 422 wording remain | Tagged changelog; scenario-specific development evidence |
| Python 3.13 parser CI wall-clock timing issue is outside the 0.9.2 fix | Official GitHub release known issues; intended 0.9.3 fix is not attributed to this version |
| Models-off combined runtime accepts documents with BM25; Python >=3.11 | Tagged ingestion contract, pyproject and PyPI metadata; corrected obsolete UML claims |

No new certification, current independent QA/Law runtime PASS, production readiness or universal performance guarantee is inferred. Prior v0.9.1 DEV figures are preserved as historical results. Context7 returned unrelated Mesa agent-modeling projects; this MESA release is verified from its own immutable repository sources.


## v0.9.3 alignment — 17 November 2026

Current Core source: tag `v0.9.3`, commit `531209bc45805b478264f6dfa8a9e40a94e345cb`. The GitHub tag API and its annotated tag object resolve to that commit; the local tag agrees. Live PyPI JSON on 17 November confirms wheel and sdist for `mesa-memory` 0.9.3, neither yanked. This does not claim wheel byte parity, signed-tag preflight, attestations or a release CI audit. Earlier entries remain dated historical records.

| Current claim | Source and qualification |
| --- | --- |
| Bulk-ingest full readiness 718.27 → 245.20 s, 2.93×; final checked rerun 239.35 s, 3.00× | Tagged CHANGELOG; PROGRESS P13-01/P13-02b and Opus Round 20 check. Models off, graph on, 4,999,000 bytes, 4,882 committed mutations, lossless readback. Not re-measured here. |
| Legal parser 129.861 → 52.330 ms, 2.48× | Tagged CHANGELOG, API-limit TCK/1, best-of-five local thread CPU; identical outputs/spans, blocking 200 ms CI CPU check restored. |
| Default embedding BGE-M3 / 1024, normalized; models stay off | Tagged CHANGELOG, docs/configuration.md and mesa_memory/config.py. Older stores retain explicit Magibu/768 settings or rebuild. |
| Turkish uppercase İ/I fixes; scoped FTS query variants, remaining ASCII mismatch | Tagged CHANGELOG; `yargitay` still does not match `Yargıtay`. |
| MCP provisions missing fresh-store catalog entries; invalid startup settings fail fast | Tagged CHANGELOG; one retry, original session error retained, Tier 3/extraction and dotted bootstrap-key constraints. |
| PyPI publishing waits for reusable CI | Tagged CHANGELOG. First live tag wiring and CI outcome were not audited here. |
| Rate limits not enforced; raw Kùzu graph files may contain process text fragments | Tagged 0.9.3 known issues; logical graph property checks do not imply physical file sanitization. |
| T1m is Magibu, not MiniLM | TASKS D51, PROGRESS Round 18, mesa_bench/runs/20261107T141454Z_v092_benchmark/settings-T1m-ingest.json. Only two localized labels changed; numbers and release identity preserved. |

All Core imports read committed Git objects. Existing paired-guide, SDK fixture, static and browser checks verify website consistency, not new retrieval quality or Core production readiness. No new 0.9.3 retrieval benchmark, provider run, certification or deployment is claimed. Historical 0.9.2/0.9.0 benchmarks and demo recordings retain their provenance; independent repository caches and original local files are preserved. Detailed check scope and public metadata are in `reports/website-v093-alignment/`.

## v0.9.4 alignment — 23 November 2026

Current Core source: tag `v0.9.4`, commit `e30856ec6e7ed9146bb9af992565e864f727b0b9`. PyPI wheel and sdist are present, not yanked and hash-identical to the GitHub release files. Package source files match the tag byte for byte.

| Claim | Source and limit |
| --- | --- |
| Graph defaults off; assertion fusion weight defaults to 0.0 | Tagged CHANGELOG, `.env.example`, `docs/configuration.md`, `mesa_memory/config.py`. |
| 5-character prefix BM25 and stable tie-breaks | Tagged CHANGELOG. Search order can change after upgrade. |
| V3 store, LLM consolidation and Tier 3 modes 1/2 removed | Tagged CHANGELOG and release notes; migrations `f7a8b9c0d1e2`, `f8b9c0d1e2f3` are forward-only. |
| Hit@5 50/112 to 61/112, MRR 0.3411 to 0.3955, median 361.3 to 233.9 ms | Tagged CHANGELOG; DEV store, models and reranking off. Not a held-out test result. |
| 5 MB readiness 249.99 s to 172.61 s | Tagged CHANGELOG; models-off local fixture. |
| Post-tag CI | PR CI and Release passed on the tagged commit; push CI run 45105643755 failed one 200 ms timing test in `coverage (3.13)`. |

The public benchmark remains 0.9.3 and is labelled as not describing 0.9.4. No 0.9.4 benchmark result is published.

## v0.9.5 alignment — 24–25 November 2026

Current Core source: tag `v0.9.5`, commit `c725616364f3931249bd05a62676f132b65768e1` (GitHub tag ref and local tag agree). PyPI wheel (`cee695f82f74e687a761cd4217a8b226afc482d334d79d7f1a0c4e4b4d02a271`) and sdist (`b42ea48e…aa74b5`) are present, not yanked and identical to the GitHub release `SHA256SUMS`. PR CI, push CI, external release gates and the Release workflow passed on the tagged commit. Every claim below was re-read at that tag; earlier entries stay as dated history.

| Current claim | Source and limit |
| --- | --- |
| Kùzu, graph projection worker, graph search lane and graph rebuild removed; migration `f9c0d1e2f3a4` clears graph bookkeeping rows | Tagged CHANGELOG (D79), `mesa_storage/alembic/versions/f9c0d1e2f3a4_drop_graph_projection_rows.py`. Forward-only. |
| Old `kuzu_db` files ignored, deletable by hand; `MESA_GRAPH_ENABLED`, `MESA_RRF_GRAPH_WEIGHT`, `MESA_V4_GRAPH_TIMEOUT_SECONDS` ignored with one startup warning | Tagged CHANGELOG and release notes. |
| `graph_mode` accepted but has no effect; `graph_projection` / `graph_neighbor_retrieval` always false | `mesa_api/v4_router.py` (field declared, never read: no `.graph_mode` use in the tag), `docs/api-reference.md`. |
| Search = prefix BM25, vector when an embedding model is set, legal rules on by default, assertion weight 0, optional reranker (off, depth 1–50, default 50) | `mesa_memory/config.py` defaults (`legal_rules_enabled=True`, `rrf_assertion_weight=0.0`, `rerank_enabled=False`, `rerank_depth=50`), `docs/retrieval-and-graph.md`. |
| Persistent per-dataset FTS5 BM25 index for undated dataset-wide queries; narrower or dated scopes use a temporary index | Tagged CHANGELOG (D80), `docs/retrieval-and-graph.md`. |
| Versioned documents: `metadata.valid_from`/`valid_to`, timezone required, half-open intervals, any upload order, 409/422 rules, `valid_at`, result fields `revision_number`/`valid_from`/`valid_to` | Tagged CHANGELOG (D85–D88), `docs/api-reference.md#versioned-documents`, `docs/getting-started.md#law-versions` (example reused verbatim on the law guides). |
| Mutation path SQL_APPLIED → VECTOR_APPLIED → COMMITTED | `mesa_storage/dao.py` milestone logic at the tag; drawn in the UML state/sequence views. |
| Interrupted uploads resume with the recorded chunking plan | Tagged CHANGELOG (Fixed) and `docs/configuration.md`. |
| LanceDB locked to 0.41.0 (range <0.42) | Tagged CHANGELOG, `pyproject.toml`. |
| Installs on Python 3.14 without Kùzu; CI tests 3.11–3.13 | `.github/workflows/ci.yml` matrix; PROGRESS P17-06 (clean 3.14.4 wheel install, `/health` 200, `x-api-version: 0.9.5`); re-checked on 24 November: PyPI wheel in a clean Python 3.14.4 venv resolves LanceDB 0.41.0 and no `kuzu`. |
| 100,820-chunk local scale figures (ingest 7,422.7 s; warm HTTP p50/p95 752.7/871.7 ms vs 1,222.7/1,616.2 ms; deterministic vectors 2,016.2/2,451.7 ms; vector lane 286.7/342.8 ms) | MESA `.agents/audits/R23-scale.md` (P16-08 final rerun on `a0d585f`, an ancestor of the tag) and raw `mesa_bench/runs/r23_final_sol_a0d585f/`. Conditions stated with every number: one 8 vCPU / 14 GiB host, Tier M ×20 in one dataset, 128 dev questions × 3 passes, limit 50, deterministic localhost 1,024-dim vectors. Quality at that size not measured. |
| Temporal fixture: 26/26 Hit@1 (18 dated, 8 undated) | Tagged release notes; `mesa_bench/runs/20261124T194729Z_v095_v2_release/temporal_v1/` run on the verified PyPI wheel. Smoke test only. |
| Graph removal evidence: graph off kept dev Hit@5 at 52/112; graph lane found 0/85 correct passages alone (v1 dev); citation lane Hit@1 30 → 28 (w 0.5), 20 (w 1, 2) | `.agents/audits/R21-quality.md`, `R21-technical-review.md`, PROGRESS P16-03. Dev splits only. |
| Rate limits not enforced; ASCII `yargitay` does not match `Yargıtay` | Tagged docs (`api-reference.md`) and 0.9.3 known issues not marked fixed in 0.9.5. |
| First-search example | Re-recorded on 24 November with the PyPI 0.9.5 wheel (`scripts/capture_first_search.py`, temporary home, models off): SQL + VECTOR (SKIPPED) only. |
| Document search guide outputs | Re-run on 0.9.5 on 24 November; identical IDs, scores, errors and Turkish query behaviour. |

The public benchmark page shows MESA 0.9.5 on benchmark v2 from run `20261124T194729Z_v095_v2_release` (complete 25 November 2026), imported by `scripts/import_benchmark_release.py` from its `test-metrics.json`, `dev-metrics.json`, `dev-rank-check.json`, `test-evidence/gpu.json` and `RESULTS.md`; no number was typed by hand. Test split, 173 questions (149 answerable), evaluator v2.1, PyPI wheel `cee695f8…`, release defaults, T2 reranker depth 20. The run used a Colab NVIDIA L4 (23034 MiB) after A100 allocation failed; the page names the GPU in every speed row and repeats the run's note that search and ingest times are not comparable with earlier A100 runs while quality metrics are. DEV fresh-store ranks were identical on 128/128 questions for T0, T1b and T2. The v2 test split has now been opened in four release runs (0.9.3, 0.9.4 twice, 0.9.5), stated in the suite limits. Benchmark v1 releases (0.9.0–0.9.3) stay on the page as a separate block and are not compared with v2. No production readiness, certification or competitor comparison is claimed.

## Core v0.10.0 website refresh

Current Core source is the committed `v0.10.0` tree at
`8e8de69e556d7b902f23fab0e16727d750f456ef`. The annotated tag and owner-provided
PyPI publication date are 29 November 2026 in Istanbul. The tagged CHANGELOG
entry is dated 28 November. Its 0.9.6 entry is an unpublished candidate included
in 0.10.0. The Alpha label follows the owner’s decision. The tagged getting-started
guide and release policy retain production NO-GO.

| Public claim | Evidence at tag v0.10.0 |
| --- | --- |
| Released package pin, native Windows 10/11 and Apple silicon macOS with Python 3.12–3.14, Linux Python 3.11+ | `CHANGELOG.md` 0.10.0 (D111), `docs/getting-started.md#installation` |
| Local startup provisions the default scope and credentials. `mesa setup` verifies chat and embedding choices, saves settings for restart, and downloads missing local BGE-M3 for offline runtime use | 0.10.0 (D107, D120), `docs/configuration.md#local-model-setup`, `docs/getting-started.md` |
| `mesa ask` returns citations and `not_found` for insufficient evidence. A single-document summary can target an older revision. SDK, CLI and MCP expose both | 0.10.0 (D101, D103, D105), `docs/api-reference.md#llm-answers-and-summaries`, `docs/getting-started.md` |
| Chat accepts MESA key auth, a default or named scope, citations and one-chunk SSE. SDK tool definitions and dispatch cover search, text and document listing | 0.10.0 (D104), `docs/api-reference.md#openai-compatible-chat` and `#openai-format-retrieval-tools`, `docs/reference/openapi.json` |
| Multipart upload supports text-layer PDF, DOCX, UYAP UDF, XLSX, UTF-8 text/Markdown. File and extracted text limits are 50 MB and 5,000,000 UTF-8 bytes | 0.9.6 (D95, D99), `docs/api-reference.md#upload-a-file-with-post-v4documentsupload` |
| Session-optional ingest/search still checks roles and agent permission. `document_ids` filters before ranking. Revision status, exact text slices, character spans, PDF page and XLSX locations are available | 0.9.6 (D94–D96), `docs/api-reference.md` V4 authorization, request details, document status and document text, `docs/reference/openapi.json` |
| Answer and context defaults are none/single. Expansion and adaptive planning are opt-in | 0.10.0 (D106), `docs/retrieval-and-graph.md`, `docs/api-reference.md#ask-with-citations` |
| `mesa mcp config <client>` prints private stdio settings. The HTTP gateway remains optional. The old installer and Antigravity bridge were removed | 0.9.6 (D97), `docs/release-notes-0.10.0.md`, `docs/configuration.md` MCP and operator variables |
| A single OpenAI-compatible adapter replaces the standalone Claude and native Ollama adapters. The legacy selector is ignored. Ollama can still serve a compatible endpoint | 0.10.0 (D102), `docs/release-notes-0.10.0.md` breaking changes, `docs/configuration.md#chat-models` |
| Self-hosted Docker uses non-root, loopback, persistent data and a one-time bootstrap key. Rate limits are 60/min and 10,000/day per authenticated principal by default when enabled, with daily counts in SQLite. Docker enables them by default and local CLI leaves them off | 0.10.0 (D114, D115), `docs/self-hosted-docker.md`, `docs/security-and-privacy.md`, `docs/api-reference.md` |
| Minimum hardware by model setup and corpus size, with separate SSD guidance | `docs/getting-started.md#installation`, `docs/self-hosted-docker.md#prerequisites-and-minimum-hardware` |
| Back up before upgrading. Existing revisions are preserved and citation offsets are backfilled. The tagged migration tests cover 0.9.3–0.9.5 and matching 0.9.3 rankings require its assertion weight | `docs/release-notes-0.10.0.md`, `docs/release.md`, 0.9.6 (D95) |
| Large ingests can still return retryable HTTP 503 `queue_over_capacity` and the SDK retries | 0.10.0 (D112), `docs/release-notes-0.10.0.md`, `docs/concepts-and-ingestion.md` |

Benchmark evidence is from the D119 table in Core `.agents/PROGRESS.md` and
its run folders. The catalog importer publishes aggregates only.

| Public benchmark claim | D119 evidence and scope |
| --- | --- |
| Retrieval quality matches 0.9.5 across T0, T1b and T2. The 173-question TEST split has 149 answerable questions for ranking. Retrieval used an NVIDIA L4 with 23,034 MiB GPU memory and 52.96 GiB system RAM | `20261127T223459Z_v0100_v2_release` `RESULTS.md`, `test-metrics.json`, `dev-metrics.json`, `dev-rank-check.json`, `test-evidence/gpu.json` |
| Point-in-time retrieval ranks the correct version first on 18/18 dated and 8/8 undated questions | Same run, `temporal_v1/metrics.json` |
| At 100,820 chunks, the separate local scale run measured warm models-off search, deterministic vector-lane times and fresh ingest speed | `20261127T235254Z_d77_v0100_100k` `RESULTS.md`, `t0.json`, `vector.json`. These artifacts record no host CPU, system RAM or GPU specifications. The L4 above belongs to the retrieval run. |
| DEV correctness 76.79%, grounded answers 75.89%, and not-found accuracy/precision/recall 92.19%/100.00%/37.50% | `20261127T202301Z_e2e_r27_a3_l4_resume` `baseline/JUDGMENTS.md` and `baseline/metrics.json`. The pre-release Qwen3-8B evaluation used none/single. `RESULTS.md` records Qwen3.6-27B BF16 and AWQ LLM judgments. D119 gives the denominators. The audit found inflated citation support, so the public report excludes it. |
