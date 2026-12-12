import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import test from "node:test";

const ROOT = process.cwd();
const ISSUE = "2026-12-12";
const LANGS = ["zh-CN", "zh-TW", "en", "ru", "fr"];

const PHOTO_SLUGS = [
  "ilo-afd-decent-jobs-cedefop-ai-skills-2026-12-12",
  "eu-north-seas-offshore-wind-fusion-strategy-2026-12-12"
];

const AI_SLUGS = [
  "eu-ai-cybersecurity-challenge-business-wallets-2026-12-12",
  "ema-chmp-december-approvals-2027-work-programme-2026-12-12",
  "wto-goods-barometer-103-2-unctad-41-trillion-trade-2026-12-12",
  "un-ohchr-lebanon-deescalation-independent-monitoring-2026-12-12"
];

const AI_CAPTION_RE = /AI生成(?:概念)?示意(?:图|圖)|AI.generated (?:conceptual |editorial )?illustration|(?:illustration|image)(?: conceptuelle)? générée par (?:l['’])?IA|(?:иллюстрация.{0,40}ИИ|ИИ.{0,40}иллюстрация)/iu;
const BANNED_PROP_RE = /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight/iu;

test("2026-12-12 issue verifies 2 real official photos, 4 Rule 5 WebP illustrations, 30 five-language files, hashes, and zero prompt leakage", () => {
  const prov = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "news-media", ISSUE, "provenance.json"), "utf8"));
  assert.equal(prov.assets.length, 6);

  for (const slug of [...PHOTO_SLUGS, ...AI_SLUGS]) {
    const isPhoto = PHOTO_SLUGS.includes(slug);
    const ext = isPhoto ? ".jpg" : "-editorial.webp";
    const assetPath = path.join(ROOT, "public", "news-media", ISSUE, `${slug}${ext}`);
    assert.ok(fs.existsSync(assetPath), `Missing media asset: ${assetPath}`);
    const buf = fs.readFileSync(assetPath);
    assert.ok(buf.length > 20_000, `Asset unexpectedly small: ${assetPath}`);

    const provEntry = prov.assets.find((a) => a.slug === slug);
    assert.ok(provEntry, `Missing provenance entry for ${slug}`);
    assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), provEntry.sha256);
    assert.equal(provEntry.kind, isPhoto ? "official_editorial_photo" : "ai_generated_editorial_illustration");

    for (const lang of LANGS) {
      const mdPath = path.join(ROOT, "content", "issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `Missing markdown: ${mdPath}`);
      const raw = fs.readFileSync(mdPath, "utf8");
      assert.doesNotMatch(raw, BANNED_PROP_RE, `Banned prop word leaked in ${lang}/${slug}.md`);
      if (isPhoto) {
        assert.ok(raw.includes(provEntry.licenseURL), `Missing licenseURL in ${lang}/${slug}.md`);
        assert.ok(raw.includes(provEntry.sourceURL), `Missing sourceURL in ${lang}/${slug}.md`);
      } else {
        assert.match(raw, AI_CAPTION_RE, `Missing AI disclosure caption in ${lang}/${slug}.md`);
      }
      assert.match(raw, /\[\^1\]/, `Missing inline [^1] marker in ${lang}/${slug}.md`);
      assert.match(raw, /\[\^2\]/, `Missing inline [^2] marker in ${lang}/${slug}.md`);
      assert.match(raw, /\n\[\^1\]: /, `Missing footnote [^1] definition in ${lang}/${slug}.md`);
      assert.match(raw, /\n\[\^2\]: /, `Missing footnote [^2] definition in ${lang}/${slug}.md`);
    }
  }

  const log = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "news-publication-log.json"), "utf8"));
  const batch = log.batches.find((b) => b.issue === ISSUE);
  assert.ok(batch, "Missing 2026-12-12 batch in docs/news-publication-log.json");
  assert.equal(batch.articles.length, 6);

  const review = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", `news-publication-review-${ISSUE}.json`), "utf8"));
  assert.equal(review.selectedCount, 6);
  assert.equal(review.deferredCount, 2);
});
