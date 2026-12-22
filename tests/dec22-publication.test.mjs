import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ISSUE = "2026-12-22";
const LOCALES = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const SLUGS = [
  "eib-westconnect-300m-fibre-network-germany-2026",
  "who-quadripartite-dual-use-research-foresight-2026",
  "eib-jice-circular-economy-financing-19-5-billion-2026",
  "ilo-japan-ethiopia-climate-resilient-industries-2026",
  "un-ocha-ukraine-sudan-civilian-protection-briefing-2026",
  "eib-lithuania-jonava-hybrid-wind-solar-2026"
];

const FORBIDDEN_PROP_RE =
  /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|\bbasalt\b|\btravertine\b|\blimestone\b|\bmarble\b|\bbrass\b|\bbronze\b|\bprism\b|\bcardstock\b|\bplinth\b|\bpaperweight\b/iu;

test("dec22 issue has 30 full-depth markdown files, valid official photo hashes, and clean captions", () => {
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
    assert.equal(asset.kind, "official_editorial_photo");
    assert.equal(asset.aiGenerated, false);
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
      assert.ok(body.includes(asset.licenseURL), `${mdPath} missing clickable licenseURL`);

      const minLen = lang.startsWith("zh-") ? 480 : 1500;
      assert.ok(body.length >= minLen, `${mdPath} body too short (${body.length} < ${minLen})`);
    }
  }
});
