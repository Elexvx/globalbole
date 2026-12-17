import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const ISSUE = "2026-12-17";
const LANGS = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const EXPECTED_MEDIA = {
  "ec-dsa-trusted-flaggers-guidelines-2026": {
    file: "ec-dsa-trusted-flaggers-guidelines-2026-editorial.webp",
    kind: "ai_generated_editorial_illustration",
  },
  "who-certifies-bhutan-malaria-free-2026": {
    file: "who-certifies-bhutan-malaria-free-2026.jpg",
    kind: "official_editorial_photo",
    licenseURL: "https://www.who.int/about/policies/publishing/copyright",
  },
  "uk-ons-november-2026-cpi-inflation-steady-3-6": {
    file: "uk-ons-november-2026-cpi-inflation-steady-3-6-editorial.webp",
    kind: "ai_generated_editorial_illustration",
  },
  "ilo-indonesia-workplace-disability-inclusion-2026": {
    file: "ilo-indonesia-workplace-disability-inclusion-2026.jpg",
    kind: "official_editorial_photo",
    licenseURL: "https://www.ilo.org/rights-and-permissions",
  },
  "european-council-conclusions-ukraine-moldova-enlargement-2026": {
    file: "european-council-conclusions-ukraine-moldova-enlargement-2026-editorial.webp",
    kind: "ai_generated_editorial_illustration",
  },
  "eurostat-eu-2025-primary-energy-consumption-1213-mtoe": {
    file: "eurostat-eu-2025-primary-energy-consumption-1213-mtoe-editorial.webp",
    kind: "ai_generated_editorial_illustration",
  },
};
const FORBIDDEN_RE = /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight/iu;
const AI_CAPTION_RE = /AI生成(?:概念)?示意(?:图|圖)|AI.generated (?:conceptual |editorial )?illustration|(?:illustration|image)(?: conceptuelle)? générée par (?:l['’])?IA|(?:иллюстрация.{0,40}ИИ|ИИ.{0,40}иллюстрация)/iu;

test("2026-12-17 issue verifies 2 real official photos, 4 Rule 5 WebP illustrations, 30 localized articles, hashes, and full depth", () => {
  const provenancePath = path.join(ROOT, "docs/news-media", ISSUE, "provenance.json");
  assert.ok(fs.existsSync(provenancePath), "provenance.json exists");
  const provenance = JSON.parse(fs.readFileSync(provenancePath, "utf8"));
  assert.equal(provenance.issue, ISSUE);
  assert.equal(provenance.assets.length, 6);

  for (const [slug, spec] of Object.entries(EXPECTED_MEDIA)) {
    const coverPath = path.join(ROOT, "public/news-media", ISSUE, spec.file);
    assert.ok(fs.existsSync(coverPath), `cover exists for ${slug}: ${spec.file}`);
    const asset = provenance.assets.find((a) => a.slug === slug);
    assert.ok(asset, `provenance entry exists for ${slug}`);
    assert.equal(asset.kind, spec.kind);
    assert.equal(asset.pixelsInspected, true);
    const actualSha = crypto.createHash("sha256").update(fs.readFileSync(coverPath)).digest("hex");
    assert.equal(asset.sha256, actualSha, `sha256 matches for ${slug}`);

    const urlSets = [];
    const h2Counts = [];
    for (const lang of LANGS) {
      const mdPath = path.join(ROOT, "content/issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `markdown exists: ${lang}/${slug}.md`);
      const text = fs.readFileSync(mdPath, "utf8");
      assert.doesNotMatch(text, FORBIDDEN_RE, `no forbidden prop words in ${lang}/${slug}.md`);
      if (spec.kind === "ai_generated_editorial_illustration") {
        assert.match(text, AI_CAPTION_RE, `AI disclosure caption present in ${lang}/${slug}.md`);
      } else {
        assert.ok(text.includes(spec.licenseURL), `official photo license URL present in ${lang}/${slug}.md`);
      }
      assert.match(text, /\[\^1\]/, `inline footnote marker present in ${lang}/${slug}.md`);

      const body = text.split(/^---\s*$/m).slice(2).join("---").trim();
      const h2s = body.match(/^##\s+/gm) || [];
      assert.ok(h2s.length >= 2, `at least 2 H2 headings in ${lang}/${slug}.md`);
      h2Counts.push(h2s.length);

      const minLen = lang.startsWith("zh") ? 480 : 1500;
      assert.ok(body.length >= minLen, `body length >= ${minLen} in ${lang}/${slug}.md (got ${body.length})`);

      const urls = [...new Set([...text.matchAll(/https:\/\/[^\s)\]]+/g)].map((m) => m[0]))].sort();
      assert.ok(urls.length >= 2, `at least 2 primary URLs in ${lang}/${slug}.md`);
      urlSets.push(JSON.stringify(urls));
    }
    assert.equal(new Set(urlSets).size, 1, `identical source URLs across all 5 locales for ${slug}`);
    assert.equal(new Set(h2Counts).size, 1, `identical H2 heading counts across all 5 locales for ${slug}`);
  }
});

test("2026-12-17 review and publication log are synced", () => {
  const reviewPath = path.join(ROOT, "docs/news-publication-review-2026-12-17.json");
  const review = JSON.parse(fs.readFileSync(reviewPath, "utf8"));
  assert.equal(review.published.length, 6);
  assert.equal(review.deferred.length, 2);

  const log = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/news-publication-log.json"), "utf8"));
  const batch = log.batches.find((b) => b.issue === ISSUE);
  assert.ok(batch, "2026-12-17 batch logged");
  assert.equal(batch.articles.length, 6);
  for (const art of batch.articles) {
    assert.equal(art.status, "published");
  }
});
