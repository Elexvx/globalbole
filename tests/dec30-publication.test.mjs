import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ISSUE = '2026-12-30';
const LOCALES = ['zh-CN', 'zh-TW', 'en', 'ru', 'fr'];
const EXPECTED_SLUGS = [
  "cern-iris-ai-sustainability-research-infrastructures-2026",
  "esa-dcubed-series-a-plus-27m-space-manufacturing-2026",
  "ebrd-first-sub-saharan-africa-loan-syndication-yas-2026",
  "ilo-eu-china-social-protection-just-green-transition-2026",
  "un-yemen-displacement-gaza-rains-who-funding-crisis-2026",
  "eib-200m-eam-electricity-grid-expansion-germany-2026"
];
const FORBIDDEN_PROP_RE = /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight/i;

test(`${ISSUE} publication has 30 localized Markdown files across 6 desks with zero prompt leakage`, () => {
  for (const slug of EXPECTED_SLUGS) {
    let baseUrls = null;
    for (const lang of LOCALES) {
      const file = path.join('content/issues', ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(file), `Missing ${file}`);
      const text = fs.readFileSync(file, 'utf8');
      assert.ok(!FORBIDDEN_PROP_RE.test(text), `Forbidden prop word leaked in ${file}`);
      const h2Count = (text.match(/^## /gm) || []).length;
      assert.ok(h2Count >= 2, `Expected >=2 H2 headings in ${file}`);
      assert.ok(text.includes('[^1]:') && text.includes('[^2]:'), `Missing footnotes in ${file}`);
      const urls = (text.match(/https?:\/\/[^\s)\]>]+/g) || []).sort();
      assert.ok(urls.length >= 4, `Expected >=4 URLs in ${file}`);
      if (!baseUrls) baseUrls = urls;
      else assert.deepEqual(urls, baseUrls, `URL set mismatch in ${file}`);
    }
  }
});

test(`${ISSUE} provenance.json, official photos, review JSON, and publication log are consistent`, () => {
  const prov = JSON.parse(fs.readFileSync(path.join('docs/news-media', ISSUE, 'provenance.json'), 'utf8'));
  assert.equal(prov.assets.length, 6);
  const seen = new Set();
  for (const asset of prov.assets) {
    assert.equal(asset.pixelsInspected, true);
    assert.equal(asset.metadataStripped, true);
    const full = path.join('public', asset.localPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(full), `Missing media ${full}`);
    const hash = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
    assert.equal(hash, asset.sha256);
    assert.ok(!seen.has(hash), `Duplicate hash ${hash}`);
    seen.add(hash);
  }
  const review = JSON.parse(fs.readFileSync(`docs/news-publication-review-${ISSUE}.json`, 'utf8'));
  assert.equal(review.screenedCount, 8);
  assert.equal(review.publishedCount, 6);
  assert.equal(review.deferredCount, 2);
  const log = JSON.parse(fs.readFileSync('docs/news-publication-log.json', 'utf8'));
  const batch = log.batches.find((b) => b.issue === ISSUE);
  assert.ok(batch, `Missing ${ISSUE} batch in news-publication-log.json`);
  assert.equal(batch.articles.length, 6);
});
