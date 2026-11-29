import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { buildSearchIndex } from '../generate_search_index.mjs';
const source=fs.readFileSync(new URL('../../dist/app.js',import.meta.url),'utf8');
const helper=source.match(/function searchText\(value\) \{[\s\S]*?\n\}/)[0];
test('search handles dotted and dotless Turkish I',()=>{
  const context=vm.createContext({isTurkish:true});vm.runInContext(helper,context);
  assert.equal(context.searchText('İÇE AKTARMA'),context.searchText('içe aktarma'));
  assert.equal(context.searchText('IŞIK'),context.searchText('ışık'));
});

const termHelper=source.match(/function searchTerms\(value\) \{[\s\S]*?\n\}/)[0];
test('beginner questions retain topic words and tolerate unaccented Turkish',()=>{
  const context=vm.createContext({isTurkish:true});vm.runInContext(helper+'\n'+termHelper,context);
  assert.deepEqual(Array.from(context.searchTerms('BM25 nasıl hesaplanır?')),['bm25']);
  assert.deepEqual(Array.from(context.searchTerms('embedding nedir?')),['embedding']);
  assert.equal(context.searchText('kosinüs'),context.searchText('kosinus'));
});

const rankHelper = source.match(/function rankSearchResults\(index, query, language\) \{[\s\S]*?\n\}/)[0];

test('benchmark version reports and answer metrics are discoverable in both languages', () => {
  const index = buildSearchIndex();
  for (const language of ['en', 'tr']) {
    const context = vm.createContext({isTurkish: language === 'tr'});
    vm.runInContext([helper, termHelper, rankHelper].join('\n'), context);
    const report = `${language === 'tr' ? 'tr/' : ''}benchmark/0.10.0/`;
    assert.equal(context.rankSearchResults(index, '0.10.0 benchmark', language)[0]?.url, report);
    const recall = language === 'tr' ? 'yanıt yok duyarlılığı' : 'not-found recall';
    assert.equal(context.rankSearchResults(index, recall, language)[0]?.url, report);
  }
});

test('an exact CLI command outranks pages that mention its words separately', () => {
  const context = vm.createContext({isTurkish: false});
  vm.runInContext([helper, termHelper, rankHelper].join('\n'), context);
  const hits = context.rankSearchResults(buildSearchIndex(), 'mesa ask', 'en');
  assert.match(hits[0]?.url, /^docs\/core\//);
  assert.match(hits[0]?.content, /mesa ask/);
});
