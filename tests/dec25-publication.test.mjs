import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const ISSUE = "2026-12-25";
const LANGS = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const FORBIDDEN = /玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|\b(?:basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight)\b/i;

test("dec25 issue has 30 full-depth markdown files, valid official photo hashes, and clean captions", () => {
  const prov = JSON.parse(fs.readFileSync(path.join(ROOT, `docs/news-media/${ISSUE}/provenance.json`), "utf8"));
  const review = JSON.parse(fs.readFileSync(path.join(ROOT, `docs/news-publication-review-${ISSUE}.json`), "utf8"));
  const log = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/news-publication-log.json"), "utf8"));

  assert.equal(prov.assets.length, 6);
  assert.equal(review.screenedCount, 8);
  assert.equal(review.publishedCount, 6);
  assert.equal(review.deferredCount, 2);
  assert.ok(log.batches.some((b) => b.issue === ISSUE && Array.isArray(b.articles) && b.articles.length === 6));

  for (const asset of prov.assets) {
    assert.equal(asset.kind, "official_editorial_photo");
    assert.equal(asset.pixelsInspected, true);
    assert.equal(asset.metadataStripped, true);
    const imgPath = path.join(ROOT, "public", asset.publicPath.replace(/^\//, ""));
    assert.ok(fs.existsSync(imgPath), `Missing image ${imgPath}`);
    const sha = crypto.createHash("sha256").update(fs.readFileSync(imgPath)).digest("hex");
    assert.equal(sha, asset.sha256, `SHA mismatch for ${asset.fileName}`);

    let baselineUrls = null;
    for (const lang of LANGS) {
      const mdPath = path.join(ROOT, `content/issues/${ISSUE}/${lang}/${asset.slug}.md`);
      assert.ok(fs.existsSync(mdPath), `Missing article ${mdPath}`);
      const raw = fs.readFileSync(mdPath, "utf8");
      assert.doesNotMatch(raw, FORBIDDEN, `Forbidden prop word in ${mdPath}`);
      const body = raw.split("---\n").slice(2).join("---\n");
      assert.ok((body.match(/^## /gm) || []).length >= 2, `Need >=2 H2 headings in ${mdPath}`);
      assert.ok(body.includes("[^1]") && body.includes("[^1]:"), `Missing footnotes in ${mdPath}`);
      if (lang === "zh-CN" || lang === "zh-TW") {
        assert.ok(body.length >= 480, `Short CJK body in ${mdPath}`);
      } else {
        assert.ok(body.length >= 1500, `Short foreign body in ${mdPath}`);
        const noAuthor = raw.replace('author: "全球伯乐 News"', "");
        assert.doesNotMatch(noAuthor, /[\u4e00-\u9fff]/, `CJK leak in ${mdPath}`);
      }
      const urls = (body.match(/https?:\/\/[^\s)"'>]+/g) || []).sort();
      if (!baselineUrls) baselineUrls = urls;
      else assert.deepEqual(urls, baselineUrls, `URL parity mismatch in ${mdPath}`);
    }
  }
});
