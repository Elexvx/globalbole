import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const ISSUE = "2026-12-11";
const LANGS = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const EXPECTED_SLUGS = [
  "boe-systemic-resilience-ai-post-quantum-tokenisation-2026-12-11",
  "who-world-malaria-report-ema-antimicrobial-surveillance-2026-12-11",
  "uk-india-550m-investment-deal-ecb-digital-euro-progress-2026-12-11",
  "ilo-latin-america-labour-overview-2026-12-11",
  "un-water-conference-abu-dhabi-uk-illegal-waste-crackdown-2026-12-11",
  "iea-energy-ai-g7-forum-eu-biomethane-matching-2026-12-11"
];

const AI_CAPTION_RE = /AI生成(?:概念)?示意(?:图|圖)|AI.generated (?:conceptual |editorial )?illustration|(?:illustration|image)(?: conceptuelle)? générée par (?:l['’])?IA|(?:иллюстрация.{0,40}ИИ|ИИ.{0,40}иллюстрация)/iu;
const BANNED_PROP_RE = /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight/iu;

test("2026-12-11 issue has complete 5-language markdown, valid AI captions, footnotes, and WebP assets", () => {
  for (const slug of EXPECTED_SLUGS) {
    const assetPath = path.join(ROOT, "public", "news-media", ISSUE, `${slug}-editorial.webp`);
    assert.ok(fs.existsSync(assetPath), `Missing WebP asset: ${assetPath}`);
    assert.ok(fs.statSync(assetPath).size > 20_000, `WebP asset unexpectedly small: ${assetPath}`);

    for (const lang of LANGS) {
      const mdPath = path.join(ROOT, "content", "issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `Missing markdown: ${mdPath}`);
      const raw = fs.readFileSync(mdPath, "utf8");
      assert.match(raw, AI_CAPTION_RE, `Missing AI disclosure caption in ${lang}/${slug}.md`);
      assert.doesNotMatch(raw, BANNED_PROP_RE, `Banned prop word leaked in ${lang}/${slug}.md`);
      assert.match(raw, /\[\^1\]/, `Missing inline [^1] marker in ${lang}/${slug}.md`);
      assert.match(raw, /\[\^2\]/, `Missing inline [^2] marker in ${lang}/${slug}.md`);
      assert.match(raw, /\n\[\^1\]: /, `Missing footnote [^1] definition in ${lang}/${slug}.md`);
      assert.match(raw, /\n\[\^2\]: /, `Missing footnote [^2] definition in ${lang}/${slug}.md`);
    }
  }

  const log = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "news-publication-log.json"), "utf8"));
  const batch = log.batches.find((b) => b.issue === ISSUE);
  assert.ok(batch, "Missing 2026-12-11 batch in docs/news-publication-log.json");
  assert.equal(batch.articles.length, 6);
  for (const art of batch.articles) {
    assert.equal(art.status, "published");
  }

  const reviewPath = path.join(ROOT, "docs", `news-publication-review-${ISSUE}.json`);
  const review = JSON.parse(fs.readFileSync(reviewPath, "utf8"));
  assert.equal(review.selectedCount, 6);
  assert.equal(review.deferredCount, 2);
});
