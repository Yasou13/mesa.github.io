import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const localCatalog = new URL('../content/benchmark/catalog.json', import.meta.url);
const metricKeys = ['mrr', 'hit1', 'hit5', 'hit10', 'doc1', 'doc5', 'p50', 'p95'];
const profiles = ['off', 'embedding', 'reranker'];

function requireValid(condition, detail) {
  if (!condition) throw new Error(`Invalid benchmark catalog: ${detail}`);
}

function exactKeys(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

const localized = value => exactKeys(value, ['en', 'tr'])
  && [value.en, value.tr].every(text => typeof text === 'string' && text.trim());
const count = value => Number.isSafeInteger(value) && value > 0;
const decimal = value => typeof value === 'string' && /^\d+(\.\d+)?$/.test(value) && Number.isFinite(Number(value));
const ratio = value => decimal(value) && Number(value) <= 1;
const identifier = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]*$/i.test(value);
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function validateBenchmarkCatalog(catalog) {
  requireValid(exactKeys(catalog, ['schemaVersion', 'suites', 'releases']) && catalog.schemaVersion === 1
    && catalog.suites && typeof catalog.suites === 'object' && !Array.isArray(catalog.suites)
    && Array.isArray(catalog.releases) && catalog.releases.length > 0, 'schema');
  for (const [id, suite] of Object.entries(catalog.suites)) {
    requireValid(identifier(id) && exactKeys(suite, ['documents', 'dev', 'test', 'answerable', 'questionTypes', 'method', 'limits'])
      && [suite.documents, suite.dev, suite.test, suite.answerable].every(count) && suite.answerable <= suite.test
      && localized(suite.method) && localized(suite.limits), `suite ${id}`);
    const types = ['exact', 'paraphrase', 'cross_document', 'number_date_docket'];
    requireValid(exactKeys(suite.questionTypes, types) && Object.values(suite.questionTypes).every(count)
      && Object.values(suite.questionTypes).reduce((sum, size) => sum + size, 0) === suite.answerable, `question types in ${id}`);
  }

  const versions = new Set();
  for (const release of catalog.releases) {
    const keys = ['version', 'date', 'suite', 'featured', 'configs', 'summary', 'notes', 'ingest', 'citations'];
    if (Object.hasOwn(release ?? {}, 'evidence')) keys.push('evidence');
    requireValid(exactKeys(release, keys)
      && typeof release.version === 'string' && versionPattern.test(release.version) && !versions.has(release.version)
      && typeof release.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(release.date)
      && !Number.isNaN(Date.parse(release.date)) && new Date(release.date).toISOString().slice(0, 10) === release.date
      && typeof release.suite === 'string' && Object.hasOwn(catalog.suites, release.suite) && localized(release.summary)
      && Array.isArray(release.notes) && release.notes.every(localized)
      && Array.isArray(release.configs) && Array.isArray(release.ingest), 'release metadata');
    versions.add(release.version);
    const configs = new Map();
    const seenProfiles = new Set();
    for (const row of release.configs) {
      const keys = ['id', 'label', 'gpu', 'source', 'profile', 'experiment', 'metrics', 'byType'];
      requireValid(exactKeys(row, keys) && identifier(row.id) && !configs.has(row.id) && localized(row.label)
        && [row.gpu, row.source].every(value => typeof value === 'string' && value.trim())
        && typeof row.experiment === 'boolean' && (row.profile === null
          || (profiles.includes(row.profile) && !row.experiment && !seenProfiles.has(row.profile))), `configuration in ${release.version}`);
      requireValid(exactKeys(row.metrics, metricKeys) && metricKeys.every(key => key.startsWith('p')
        ? row.metrics[key] === null || decimal(row.metrics[key]) : ratio(row.metrics[key]))
        && exactKeys(row.byType, Object.keys(catalog.suites[release.suite].questionTypes))
        && Object.values(row.byType).every(ratio), `metrics in ${release.version}/${row.id}`);
      configs.set(row.id, row);
      seenProfiles.add(row.profile);
    }
    requireValid(configs.has(release.featured) && !configs.get(release.featured).experiment, `featured configuration in ${release.version}`);
    requireValid(release.ingest.every(row => exactKeys(row, ['config', 'minutes', 'chunks'])
      && configs.has(row.config) && decimal(row.minutes) && count(row.chunks)), `ingestion in ${release.version}`);
    if (Object.hasOwn(release, 'evidence')) {
      requireValid(exactKeys(release.evidence, ['temporal', 'scale', 'answers']), `evidence in ${release.version}`);
      const {temporal, scale, answers} = release.evidence;
      const sample = row => exactKeys(row, ['hits', 'questions']) && count(row.questions)
        && Number.isSafeInteger(row.hits) && row.hits >= 0 && row.hits <= row.questions;
      const timing = row => exactKeys(row, ['p50', 'p95', 'queries']) && decimal(row.p50)
        && decimal(row.p95) && Number(row.p50) <= Number(row.p95) && count(row.queries);
      const metrics = ['answer_correct', 'grounded_answer_rate', 'not_found_accuracy', 'not_found_precision', 'not_found_recall'];
      requireValid(exactKeys(temporal, ['dated', 'undated']) && Object.values(temporal).every(sample)
        && exactKeys(scale, ['source', 'chunks', 'seconds', 'chunksPerSecond', 'retries', 'warmSearch', 'vectorLane'])
        && typeof scale.source === 'string' && /^[\w-]+$/.test(scale.source) && count(scale.chunks) && decimal(scale.seconds) && decimal(scale.chunksPerSecond)
        && Number.isSafeInteger(scale.retries) && scale.retries >= 0 && timing(scale.warmSearch) && timing(scale.vectorLane)
        && exactKeys(answers, ['source', 'model', 'judge', 'questions', 'answerable', 'metrics'])
        && typeof answers.source === 'string' && /^[\w-]+$/.test(answers.source) && [answers.model, answers.judge].every(value => typeof value === 'string' && value.trim())
        && count(answers.questions) && count(answers.answerable) && answers.answerable <= answers.questions
        && exactKeys(answers.metrics, metrics) && Object.values(answers.metrics).every(ratio), `metrics evidence in ${release.version}`);
    }
    if (release.citations !== null) {
      const citations = release.citations;
      requireValid(exactKeys(citations, ['namedCount', 'naturalCount', 'rows']) && count(citations.namedCount)
        && count(citations.naturalCount) && Array.isArray(citations.rows) && citations.rows.length
        && citations.rows.every(row => exactKeys(row, ['config', 'named', 'natural']) && configs.has(row.config)
          && ratio(row.named) && ratio(row.natural)), `citations in ${release.version}`);
    }
  }
  return catalog;
}

export async function loadBenchmarkCatalog({ origin, digest, fetchCatalog = fetch } = {}) {
  if (!digest) return validateBenchmarkCatalog(JSON.parse(await readFile(localCatalog, 'utf8')));
  const url = new URL(origin);
  if (!/^[a-f0-9]{64}$/.test(digest) || url.href !== url.origin + '/' || url.protocol !== 'https:'
    || url.username || url.password) throw new Error('Invalid Supabase benchmark build configuration');
  const path = `/storage/v1/object/public/benchmark-reports/catalogs/${digest}.json`;
  const response = await fetchCatalog(new URL(path, url), { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Supabase benchmark catalog returned HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (createHash('sha256').update(data).digest('hex') !== digest) throw new Error('Supabase benchmark catalog checksum mismatch');
  return validateBenchmarkCatalog(JSON.parse(data.toString('utf8')));
}
