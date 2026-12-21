import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ISSUE = "2026-12-19";
const LOCALES = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const SLUGS = [
  "eu-horizon-europe-security-research-funding-2026",
  "who-integrated-respiratory-virus-guidance-2026",
  "bls-us-real-average-hourly-earnings-november-2026",
  "ilo-migrant-workers-social-protection-progress-2026",
  "eu-opens-final-accession-clusters-ukraine-moldova-2026",
  "iea-cop28-tripling-renewable-capacity-2026-update"
];

const AI_SLUGS = new Set([
  "eu-horizon-europe-security-research-funding-2026",
  "who-integrated-respiratory-virus-guidance-2026",
  "bls-us-real-average-hourly-earnings-november-2026",
  "eu-opens-final-accession-clusters-ukraine-moldova-2026",
  "iea-cop28-tripling-renewable-capacity-2026-update"
]);

const AI_DISCLOSURE_RE =
  /AI生成(?:概念)?示意(?:图|圖)|AI.generated (?:conceptual |editorial )?illustration|(?:illustration|image)(?: conceptuelle)? générée par (?:l['’])?IA|(?:иллюстрация.{0,40}ИИ|ИИ.{0,40}иллюстрация)/iu;

const FORBIDDEN_PROP_RE =
  /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|\bbasalt\b|\btravertine\b|\blimestone\b|\bmarble\b|\bbrass\b|\bbronze\b|\bprism\b|\bcardstock\b|\bplinth\b|\bpaperweight\b/iu;

test("dec19 issue has 30 full-depth markdown files, valid media hashes, and clean captions", () => {
  const provenancePath = path.join("docs", "news-media", ISSUE, "provenance.json");
  assert.ok(fs.existsSync(provenancePath), "provenance.json must exist");
  const prov = JSON.parse(fs.readFileSync(provenancePath, "utf8"));
  assert.equal(prov.assets.length, 6);
  assert.deepEqual(prov.retiredAssets, []);

  const reviewPath = path.join("docs", `news-publication-review-${ISSUE}.json`);
  assert.ok(fs.existsSync(reviewPath), "review JSON must exist");
  const review = JSON.parse(fs.readFileSync(reviewPath, "utf8"));
  assert.equal(review.published.length, 6);
  assert.equal(review.deferred.length, 2);

  for (const slug of SLUGS) {
    const asset = prov.assets.find(a => a.slug === slug);
    assert.ok(asset, `missing provenance entry for ${slug}`);
    const publicFile = path.join("public", asset.publicPath.replace(/^\//, ""));
    assert.ok(fs.existsSync(publicFile), `missing media file ${publicFile}`);
    const actualSha = crypto.createHash("sha256").update(fs.readFileSync(publicFile)).digest("hex");
    assert.equal(actualSha, asset.sha256, `sha256 mismatch for ${publicFile}`);

    for (const lang of LOCALES) {
      const mdPath = path.join("content", "issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `missing ${mdPath}`);
      const raw = fs.readFileSync(mdPath, "utf8");
      const parts = raw.split(/^---$/m);
      assert.ok(parts.length >= 3, `bad frontmatter in ${mdPath}`);
      const body = parts.slice(2).join("---").trim();

      assert.ok(body.includes(`](${asset.publicPath})`), `${mdPath} must embed cover`);
      assert.ok((body.match(/^## /gm) || []).length >= 2, `${mdPath} must have >= 2 H2 headings`);
      assert.ok(!FORBIDDEN_PROP_RE.test(raw), `${mdPath} contains forbidden prop word`);

      const minLen = lang.startsWith("zh-") ? 480 : 1500;
      assert.ok(body.length >= minLen, `${mdPath} body too short (${body.length} < ${minLen})`);

      if (AI_SLUGS.has(slug)) {
        assert.match(body, AI_DISCLOSURE_RE, `${mdPath} missing AI disclosure caption`);
      } else {
        assert.ok(body.includes(asset.licenseURL), `${mdPath} missing clickable licenseURL`);
      }
    }
  }
});
