// Modular documentation renderer for MESA Native Documentation
// Renders hierarchical multi-repository documentation for Core, Lore, Data, Law, QA, E2E, and MCP.

import fs from 'node:fs';
import { docsSidebar as sharedSidebar, docsTabs, docsCopyButton, docsFooter, docsFrame, hubContent } from './docs_ui.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderMarkdown, generateTableOfContents, escapeHtml, slugify } from './markdown_engine.mjs';
import { diagrams as umlDiagrams } from './render_uml.mjs';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.dirname(scriptDirectory);
const guideCatalog = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'content/docs/guides.json'), 'utf8'));
const guideByRoute = new Map(guideCatalog.guides.map(guide => [guide.route, guide]));
const manifestPath = path.join(repositoryRoot, 'content', 'docs', 'manifest.json');

let cachedManifest = null;
export function getDocsManifest() {
  if (cachedManifest) return cachedManifest;
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Documentation manifest missing at ${manifestPath}. Run scripts/sync_docs.py first.`);
  }
  cachedManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const core = cachedManifest.repositories.core;
  if (core.commit !== guideCatalog.baseline) throw new Error("Guide baseline differs from imported Core release");
  for (const guide of guideCatalog.guides) {
    const owner = cachedManifest.repositories[guide.repo || 'core'];
    const existing = owner.pages.find(page => page.route === guide.route);
    if (existing) {
      existing.title = guide.title;
      if (guide.version) existing.version = guide.version;
    }
    else {
      // Lore has one upstream README, so its guide pages all derive from that imported page.
      const source = owner.pages.find(page => page.src === guide.sources[0]) || (guide.repo ? owner.pages[0] : null);
      if (!source) throw new Error(`Missing guide source: ${guide.id}`);
      owner.pages.push({ ...source, src: guide.repo ? guide.sources[0] : source.src, title: guide.title, route: guide.route, slug: guide.route.split('/').filter(Boolean).at(-1), derivedGuide: true });
    }
  }
  return cachedManifest;
}

export function getAllDocRoutes() {
  const manifest = getDocsManifest();
  const routes = [];
  for (const [repoKey, repo] of Object.entries(manifest.repositories)) {
    for (const page of repo.pages) {
      routes.push({
        repoKey,
        repo,
        page,
        path: guideByRoute.get(page.route)?.routeEn || page.route,
        pathTr: page.route
      });
    }
  }
  return routes;
}

// Each guide shows only its own source sections, so derived pages do not repeat
// the whole upstream file. Headings inside fenced code are not section breaks.
function splitSections(markdown) {
  const lines = markdown.split('\n');
  const sections = [];
  let current = { level: 0, title: '', lines: [] };
  let fence = null;
  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(```|~~~)/);
    if (fenceMatch) fence = fence === fenceMatch[1] ? null : (fence || fenceMatch[1]);
    const heading = !fence && !fenceMatch && line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      // Explicit anchors written just above a heading belong to that heading.
      const carried = [];
      while (current.lines.length && /^\s*(<a id="[^"]+"><\/a>)?\s*$/.test(current.lines.at(-1))) carried.unshift(current.lines.pop());
      sections.push(current);
      current = { level: heading[1].length, title: heading[2].replace(/[`*_]/g, '').trim(), lines: [...carried, line] };
    } else current.lines.push(line);
  }
  sections.push(current);
  return sections;
}

// Each guide shows only its own source sections, so derived pages do not repeat
// the whole upstream file. Headings inside fenced code are not section breaks.
export function scopeSourceMarkdown(markdown, { include, exclude = [] } = {}) {
  if (!include && !exclude.length) return markdown;
  const kept = [];
  let mode = null;
  for (const section of splitSections(markdown)) {
    if (mode && section.level && section.level <= mode.level) mode = null;
    if (!mode && section.level) {
      if (include && include.includes(section.title)) mode = { keep: true, level: section.level };
      else if (exclude.includes(section.title)) mode = { keep: false, level: section.level };
    }
    if (mode ? mode.keep : !include) kept.push(...section.lines);
  }
  return kept.join('\n').trim();
}

// Anchors of excluded top-level sections, so old links still land somewhere useful.
function excludedAnchors(markdown, exclude = []) {
  return splitSections(markdown).filter(section => exclude.includes(section.title)).map(section => ({
    title: section.title,
    ids: [...new Set([slugify(section.title), ...section.lines.flatMap(line => [...line.matchAll(/<a id="([^"]+)"><\/a>/g)].map(match => match[1]))])]
  }));
}

function sourceMarkdownFor(repoKey, page, language) {
  // English pages read a translated copy when the upstream file mixes in Turkish.
  if (language === 'en') {
    const translated = path.join(repositoryRoot, 'content/docs/source-en', repoKey, page.src.replace(/\.md$/, '') + '.md');
    if (fs.existsSync(translated)) return fs.readFileSync(translated, 'utf8');
  }
  return page.raw_markdown;
}

function docsSidebar(currentRoute, language = 'en', { base = './' } = {}) {
  return sharedSidebar(getDocsManifest(), currentRoute, language, {base, guides: guideByRoute});
}

export function renderDocPage(item, language = 'en', { base = './', assetBase = './', siteUrl, headerHtml, footerHtml, standalone = false }) {
  const isTr = language === 'tr';
  const { repoKey, repo, page } = item;
  const pageTitle = standalone ? (isTr ? 'MESA ile başlayın' : 'Get started with MESA') : (page.title[language] || page.title.en);
  const repoTitle = repo.title[language] || repo.title.en;
  const route = (p = '') => base + (isTr ? p : guideByRoute.get(p)?.routeEn || p);

  const guide = guideByRoute.get(page.route);
  const docVersion = page.version || repo.version;
  const appendixInclude = guide?.appendixSections;
  const appendixMarkdown = appendixInclude && !appendixInclude.length ? '' : scopeSourceMarkdown(sourceMarkdownFor(repoKey, page, language), {include: appendixInclude, exclude: guide?.appendixExclude || []});
  // Keep the upstream GitHub fragment, which retains underscores in code spans.
  const sourceMarkdown = page.src === 'docs/api-reference.md'
    ? appendixMarkdown.replace('### Document text: `GET /v4/documents/{document_id}/text`',
      '<a id="document-text-get-v4documentsdocument_idtext"></a>\n\n### Document text: `GET /v4/documents/{document_id}/text`')
    : appendixMarkdown;
  const sourceRendered = renderMarkdown(sourceMarkdown, {base, route, skipH1: true, language, tableLabelPrefix: isTr ? 'Kaynak · ' : 'Source · '});
  const translatedSource = language === 'en' && sourceMarkdownFor(repoKey, page, 'en') !== page.raw_markdown;
  const movedHtml = (guide?.appendixExclude || []).length ? `<div class="docs-moved"><strong>${isTr ? 'Kendi sayfasına taşınan bölümler' : 'Sections that moved to their own page'}</strong><ul>${excludedAnchors(page.raw_markdown, guide.appendixExclude).map(({title, ids}) => {
    const home = guideCatalog.guides.find(other => other.sources[0] === page.src && (other.appendixSections || []).includes(title));
    return `<li id="${ids[0]}">${ids.slice(1).map(id => `<span id="${escapeHtml(id)}"></span>`).join('')}${escapeHtml(title)} → ${home ? `<a href="${route(home.route)}">${escapeHtml(home.title[language] || home.title.en)}</a>` : ''}</li>`;
  }).join('')}</ul></div>` : '';
  const repositoryNotes = {
    data: ['MESA Data prepares reviewed Turkish legal sources through acquisition, canonicalization, validation and immutable release publication. Staging or HTTP 202 does not prove delivery into Core. Its package version and release tag are separate facts.', 'MESA Data, Türk hukuk kaynaklarını toplar, korur, ortak biçime dönüştürür ve doğrulayıp yayına hazırlar. Hazırlık ortamındaki başarı veya HTTP 202 yanıtı, verinin Core’a ulaştığını göstermez. Paket sürümü ile yayın etiketi de ayrı bilgilerdir.'],
    law: ['Law consumes the V4 HTTP contract for matters, documents and source-backed workflows. Current live Core integration remains unverified; current HEAD CI is failing. The dated Law-side pass used Core 0.7.1. Research, draft and rebuild surfaces are not completed capabilities.', 'Law, hukuk dosyaları ve belgeler için V4 HTTP arayüzünü kullanır. Güncel canlı Core bağlantısı doğrulanmadı; en son kodun CI kontrolleri başarısız. Önceki başarılı Law testleri Core 0.7.1 ile yapıldı. Araştırma, taslak üretimi ve yeniden oluşturma özellikleri henüz tamamlanmış değildir.'],
    qa: ['QA exercises behavior, persistence and restarts outside the baseline checkout. A harness PASS does not make the candidate correct. The latest first-write INVALID_ARGUMENT and older candidate FAIL remain dated evidence; no current production approval is implied.', 'QA, asıl kod kopyasından ayrı bir ortamda davranışı, kalıcılığı ve yeniden başlatmayı test eder. Test düzeneğinin PASS vermesi, adayın bütün koşulları sağladığını göstermez. İlk yazmada alınan INVALID_ARGUMENT ve eski aday FAIL sonucu, ilgili tarihlerdeki kayıtlardır; güncel canlı kullanım onayı değildir.'],
    e2e: ['Profile B evaluates a frozen Data → Core transaction with independent receipts and fail-closed gates. Official execution and metric producers exist. External B4/B6/B7/B8 evidence and a fresh official PASS remain absent; historical results are not current certification.', 'Profile B, veri ve ayarları sabitlenmiş Data → Core akışını bağımsız işlem alındılarıyla değerlendirir; doğrulanamayan koşullarda ilerlemez. Resmî çalıştırma ve ölçüm bileşenleri hazır, ancak B4/B6/B7/B8 için dış kanıtlar ve yeni bir resmî PASS sonucu henüz yoktur. Eski sonuçlar güncel sertifikasyon sayılmaz.']
  };
  const note = repositoryNotes[repoKey]?.[isTr ? 1 : 0];
  const guideMarkdown = guide ? fs.readFileSync(path.join(repositoryRoot, 'content/docs/guides', language, `${guide.id}.md`), 'utf8') : `## ${isTr ? 'Bu belgenin kapsamı' : 'Scope of this document'}\n\n${note}\n\n${isTr ? 'Aşağıda özgün belgeyi, komutları ve varsa test kayıtlarını kendi dilinde okuyabilirsiniz. Sonuçlar yalnızca belgede belirtilen tarih ve koşullar için geçerlidir.' : 'The original reference below preserves this page’s complete contract, commands or dated evidence in its source language. Test outcomes apply only within their stated date and conditions.'}`;
  const onboarding = guide?.id === 'getting-started';
  const rendered = renderMarkdown(guideMarkdown, {
    base,
    route,
    skipH1: true, language
  });
  // Guide anchors have their own namespace; original source anchors stay stable.
  rendered.html = rendered.html.replace(/id="([^"]+)"/g, 'id="guide-$1"').replace(/href="#([^"]+)"/g, 'href="#guide-$1"').replace(/data-copy-target="([^"]+)"/g, 'data-copy-target="guide-$1"');
  for (const heading of rendered.headings) heading.id = `guide-${heading.id}`;
  const pick = (en, tr) => isTr ? tr : en;
  const diagramHtml = (guide?.diagrams || []).length ? `<section class="docs-diagrams"><h2 id="guide-diagrams">${isTr ? 'Şemalar' : 'Diagrams'}</h2>${guide.diagrams.map(name => umlDiagrams[name](pick, `doc-${name}`)).join('')}<p class="docs-language-notice">${isTr ? 'Tüm şemalar ve gerekçeleri:' : 'All diagrams with their design rationale:'} <a href="${route('architecture/')}">${isTr ? 'Mimari' : 'Architecture'} →</a></p></section>` : '';
  if (diagramHtml) rendered.headings.push({id: 'guide-diagrams', title: isTr ? 'Şemalar' : 'Diagrams', level: 2});
  const guideTocHtml = generateTableOfContents(rendered.headings, {label: isTr ? 'Bu rehberde' : 'In this guide'});
  if (onboarding) {
    const lastHeading = rendered.headings.filter(heading => heading.level === 2).at(-1);
    const marker = `<h2 id="${lastHeading.id}">`;
    const start = rendered.html.indexOf(marker);
    if (start >= 0) rendered.html = rendered.html.slice(0, start) + `<details class="onboarding-advanced"><summary>${isTr ? 'İleri seçenekler: modeller' : 'Advanced: models'}</summary>` + rendered.html.slice(start) + '</details>';
  }
  // Breadcrumbs
  const homeHref = route();
  const docsHubHref = route('docs/');
  const repoRootHref = route(repo.base_route);

  const breadcrumbs = `<nav class="breadcrumbs docs-breadcrumbs" aria-label="${isTr ? 'Konum' : 'Breadcrumbs'}"><ol>
    <li><a href="${homeHref}">${isTr ? 'Ana sayfa' : 'Home'}</a></li>
${standalone ? '' : `    <li><a href="${docsHubHref}">${isTr ? 'Dokümantasyon' : 'Docs'}</a></li>${page.route === repo.base_route ? '' : `<li><a href="${repoRootHref}">${escapeHtml(repoTitle)}</a></li>`}`}
    <li aria-current="page">${escapeHtml(pageTitle)}</li>
  </ol></nav>`;

  // Source & version meta bar
  const sourceUrl = `${repo.repo_url.replace(/\.git$/, '')}/blob/${repo.commit}/${page.src}`;
  const metaBar = `<div class="docs-meta-bar">
    <span class="docs-version-pill">${escapeHtml(docVersion)}</span>
    <span class="docs-source-pill">${isTr ? 'kaynak' : 'source'}: <code>${escapeHtml(page.src)}</code></span>
  </div>`;

  // Find previous and next pages within this repo
  const visiblePages = repo.pages.filter((p) => !guideByRoute.get(p.route)?.hidden);
  const pageIndex = visiblePages.findIndex((p) => p.route === page.route);
  const prevPage = pageIndex > 0 ? visiblePages[pageIndex - 1] : null;
  const nextPage = pageIndex >= 0 && pageIndex < visiblePages.length - 1 ? visiblePages[pageIndex + 1] : null;

  let pageNavHtml = '<div class="docs-page-nav">';
  if (prevPage) {
    const prevTitle = prevPage.title[language] || prevPage.title.en;
    const prevHref = route(prevPage.route);
    pageNavHtml += `<a class="docs-page-prev" href="${prevHref}"><span class="nav-dir">← ${isTr ? 'Önceki' : 'Previous'}</span><span class="nav-title">${escapeHtml(prevTitle)}</span></a>`;
  } else {
    pageNavHtml += '<div class="docs-page-empty"></div>';
  }
  if (nextPage) {
    const nextTitle = nextPage.title[language] || nextPage.title.en;
    const nextHref = route(nextPage.route);
    pageNavHtml += `<a class="docs-page-next" href="${nextHref}"><span class="nav-dir">${isTr ? 'Sonraki' : 'Next'} →</span><span class="nav-title">${escapeHtml(nextTitle)}</span></a>`;
  }
  pageNavHtml += '</div>';

  const sidebarHtml = docsSidebar(page.route, language, { base });
  const tabRelease = page.version ? { base_route: page.route, version: page.version } : guide?.repo ? repo : null;

  return `${headerHtml}
<main id="main-content" class="docs-layout${onboarding ? ' docs-onboarding' : ''}${standalone ? ' docs-standalone' : ''}">
${standalone ? '' : docsTabs(page.route, language, base, tabRelease)}
${standalone ? '' : sidebarHtml}
  <div class="docs-main-container">
    <div class="docs-content-column">
      ${breadcrumbs}
      <article class="docs-article" data-doc-copy-content>
        <header class="docs-article-header">
          <p class="eyebrow">${escapeHtml(repoTitle)} · ${escapeHtml(docVersion)}</p>
          <div class="docs-title-row"><h1>${escapeHtml(pageTitle)}</h1>${docsCopyButton(isTr)}</div>
${onboarding ? '' : `          ${metaBar}\n`}          <p class="docs-language-notice"${onboarding ? ' hidden' : ''}>${guide?.repo ? (isTr ? 'Bu rehberin Türkçe ve İngilizce sürümleri aynı konuyu açıklar. Dayanak kaynaklar sayfanın sonunda listelenir.' : 'This guide has equivalent English and Turkish versions. Its verified sources are listed at the end of the page.') : isTr ? 'Bu rehberin Türkçe ve İngilizce sürümleri aynı konuyu açıklar. Bu sayfayla ilgili kaynak bölümleri en altta yer alır.' : 'This guide has equivalent English and Turkish versions. The source sections behind this page are at the bottom.'}</p>
${/audit|verification|closure/i.test(page.src) ? `          <p class="docs-language-notice">${isTr ? 'Bu kaynak, belirtilen tarihteki testleri kaydeder. Burada paylaşılması, testlerin bu site için yeniden çalıştırıldığı anlamına gelmez.' : 'This document contains dated source evidence. Its reported test results are not a fresh execution by this website audit.'}</p>` : ''}
        </header>
        <div class="docs-body">
${onboarding ? `<nav class="onboarding-steps" aria-label="${isTr ? 'Kurulum adımları' : 'Setup steps'}"><ol>${rendered.headings.filter(h => h.level === 2).slice(0, 6).map((h, index) => `<li><a href="#${h.id}">${index + 1}. ${(isTr ? ['Ön koşullar', 'Kurulum', 'Sunucu', 'Belge', 'İşleme', 'Arama'] : ['Prerequisites', 'Install', 'Start', 'Document', 'Processing', 'Search'])[index]}</a></li>`).join('')}</ol></nav>` : ''}
          ${(guide?.legacyAnchors || []).map(id => `<span id="${escapeHtml(id)}"></span>`).join('')}${rendered.html}${diagramHtml}
${onboarding ? `<details class="onboarding-source"><summary>${isTr ? 'Kaynak ve sürüm' : 'Source and version'}</summary>${metaBar}</details>\n` : ''}          <div class="guide-source-list"><strong>${isTr ? 'Dayanak kaynaklar' : 'Verified sources'}</strong><ul>${(guide?.sources || [page.src]).map(src => `<li><a href="${repo.repo_url.replace(/\.git$/, '')}/blob/${repo.commit}/${src}" target="_blank" rel="noopener noreferrer"><code>${escapeHtml(src)}</code></a></li>`).join('')}</ul></div>${movedHtml}${appendixMarkdown ? `<details class="source-appendix" id="source-reference"><summary>${isTr ? 'Kaynak belgedeki ilgili bölümler' : 'Source reference for this page'}</summary><p class="docs-language-notice">${isTr ? 'Bu bölüm, kaynak belgenin bu sayfayla ilgili kısımlarını değiştirmeden gösterir. Kaynak içindeki bir bölüme giden bağlantıyı açtığınızda metin otomatik olarak görünür.' : translatedSource ? 'The sections of the upstream file that back this page, translated to English where the original mixes in Turkish. The GitHub link shows the exact original.' : 'The sections of the upstream file that back this page, unchanged. Source section links open the appendix automatically.'}</p><div class="source-reference-body">${sourceRendered.html}</div></details>` : ''}
        </div>
        ${standalone ? `<div class="standalone-next"><a href="${route('docs/')}">${isTr ? 'Teknik dokümantasyonu aç →' : 'Open technical documentation →'}</a></div>` : pageNavHtml}
      </article>
    </div>
    <div class="docs-toc-column" aria-label="${isTr ? 'İçindekiler' : 'Table of contents'}">
      ${guideTocHtml}
      <div class="docs-source-link">
        <a href="${sourceUrl}" target="_blank" rel="noopener noreferrer">
          <svg class="mesa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/></svg>
          <span>${isTr ? 'GitHub üzerinde kaynağı aç' : 'Open source on GitHub'}</span>
        </a>
      </div>
    </div>
  </div>
</main>
<script type="application/json" data-doc-copy>${JSON.stringify(`# ${pageTitle}\n\n${guideMarkdown}\n\n${sourceUrl}`).replaceAll('<', '\\u003c')}</script>
${standalone ? footerHtml : docsFooter(isTr, base, guide?.repo ? repo : null)}`;
}

export function renderDocsHub(language = 'en', {base = './', headerHtml}) {
  const manifest = getDocsManifest();
  return docsFrame({manifest, currentRoute: 'docs/', language, base, guides: guideByRoute, headerHtml, ...hubContent(manifest, language, base)});
}

export function renderMcpGuide(language = 'en', {base = './', headerHtml, body}) {
  const isTr = language === 'tr';
  const headings = [
    {id: 'integration-paths', title: isTr ? 'Entegrasyon yolları' : 'Integration paths', level: 2},
    {id: 'stdio-tools', title: isTr ? 'MCP profilleri' : 'MCP profiles', level: 2},
    {id: 'boundary-notes', title: isTr ? 'Sınırlar ve güvenlik' : 'Boundaries & security', level: 2}
  ];
  const content = `<article class="docs-article docs-mcp-content" data-doc-copy-content>${body.replace(/<h1>([\s\S]*?)<\/h1>/, (_, title) => `<div class="docs-title-row"><h1>${title}</h1>${docsCopyButton(isTr)}</div>`)}</article>`;
  return docsFrame({manifest: getDocsManifest(), currentRoute: 'docs/mcp/', language, base, guides: guideByRoute, headerHtml, content, toc: generateTableOfContents(headings, {label: isTr ? 'Bu sayfada' : 'On this page'})});
}
