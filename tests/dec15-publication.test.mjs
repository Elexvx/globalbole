import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ISSUE = "2026-12-15";
const LANGS = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const EXPECTED_SLUGS = [
  "g7-cybersecurity-working-group-paris-2026",
  "erc-673m-consolidator-grants-309-researchers-2026",
  "ecb-opinions-hernandez-de-cos-president-board-2026",
  "us-bls-november-2026-cpi-energy-food-costs-2026",
  "un-opcw-syria-suspected-chemical-bombs-security-council-2026",
  "iaea-fukushima-alps-water-discharge-safety-review-2026"
];
const FORBIDDEN_RE = /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight/iu;
const AI_CAPTION_RE = /AI生成(?:概念)?示意(?:图|圖)|AI.generated (?:conceptual |editorial )?illustration|(?:illustration|image)(?: conceptuelle)? générée par (?:l['’])?IA|(?:иллюстрация.{0,40}ИИ|ИИ.{0,40}иллюстрация)/iu;

test("2026-12-15 issue has 30 localized markdown articles, 6 covers, and valid provenance", () => {
  const provenancePath = path.join(ROOT, "docs/news-media", ISSUE, "provenance.json");
  assert.ok(fs.existsSync(provenancePath), "provenance.json exists");
  const provenance = JSON.parse(fs.readFileSync(provenancePath, "utf8"));
  assert.equal(provenance.issue, ISSUE);
  assert.equal(provenance.assets.length, 6);

  for (const slug of EXPECTED_SLUGS) {
    const coverPath = path.join(ROOT, "public/news-media", ISSUE, `${slug}-editorial.webp`);
    assert.ok(fs.existsSync(coverPath), `cover exists for ${slug}`);

    const urlSets = [];
    for (const lang of LANGS) {
      const mdPath = path.join(ROOT, "content/issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `markdown exists: ${lang}/${slug}.md`);
      const text = fs.readFileSync(mdPath, "utf8");
      assert.doesNotMatch(text, FORBIDDEN_RE, `no forbidden prop words in ${lang}/${slug}.md`);
      assert.match(text, AI_CAPTION_RE, `AI disclosure caption present in ${lang}/${slug}.md`);
      assert.match(text, /\[\^1\]/, `inline footnote marker present in ${lang}/${slug}.md`);
      const urls = [...new Set([...text.matchAll(/https:\/\/[^\s)\]]+/g)].map((m) => m[0]))].sort();
      assert.ok(urls.length >= 2, `at least 2 primary URLs in ${lang}/${slug}.md`);
      urlSets.push(JSON.stringify(urls));
    }
    assert.equal(new Set(urlSets).size, 1, `identical source URLs across all 5 locales for ${slug}`);
  }
});

test("2026-12-15 review and publication log are synced", () => {
  const reviewPath = path.join(ROOT, "docs/news-publication-review-2026-12-15.json");
  const review = JSON.parse(fs.readFileSync(reviewPath, "utf8"));
  assert.equal(review.published.length, 6);
  assert.equal(review.deferred.length, 2);

  const log = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/news-publication-log.json"), "utf8"));
  const batch = log.batches.find((b) => b.issue === ISSUE);
  assert.ok(batch, "2026-12-15 batch logged");
  assert.equal(batch.articles.length, 6);
  for (const art of batch.articles) {
    assert.equal(art.status, "published");
  }
});
