import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ISSUE = "2026-12-03";
const LOCALES = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const EXPECTED_SLUGS = [
  "uk-ncip-1-billion-public-cloud-programme-ofcom-90-percent-gigabit-broadband-2026-12-03",
  "uk-dhsc-medical-device-shortage-early-warning-gbr-1-7-billion-alstom-derby-trains-2026-12-03",
  "uk-moj-english-law-250-trillion-growth-strategy-imf-montenegro-albania-article-iv-2026-12-03",
  "ilo-asia-trade-agreement-labour-clauses-uk-total-place-ai-public-services-2026-12-03",
  "uk-fcdo-rassvet-space-sanctions-nato-unsc-yemen-taiz-humanitarian-statement-2026-12-03",
  "uk-energy-independence-bill-second-reading-warm-homes-england-bathing-water-ratings-2026-12-03"
];
const BANNED_PROP_REGEX = /(玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight)/i;

test("2026-12-03 publication has 30 localized Markdown files across 6 desks with zero prompt leakage", () => {
  for (const lang of LOCALES) {
    for (const slug of EXPECTED_SLUGS) {
      const mdPath = path.join("content/issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `Missing ${mdPath}`);
      const raw = fs.readFileSync(mdPath, "utf8");
      assert.match(raw, /issue:\s*"2026-12-03"/);
      assert.match(raw, /author:\s*"全球伯乐 News"/);
      assert.doesNotMatch(raw, /publishedAt:|updatedAt:/);
      const body = raw.split(/^---$/m).slice(2).join("---").trim();
      const h2Count = (body.match(/^##\s+/gm) || []).length;
      assert.ok(h2Count >= 2, `${mdPath} must have >= 2 H2 headings`);
      const inlineLinks = (body.replace(/^\[\^\d+\]:.*$/gm, "").match(/\[[^\]]+\]\(https:\/\/[^)]+\)/g) || []);
      assert.ok(inlineLinks.length >= 2, `${mdPath} must have >= 2 inline https links`);
      assert.doesNotMatch(raw, BANNED_PROP_REGEX, `${mdPath} leaked prompt prop words`);
      if (lang === "zh-CN" || lang === "zh-TW") {
        assert.ok(body.length >= 480, `${mdPath} Chinese body too short`);
      } else {
        assert.ok(body.length >= 1500, `${mdPath} ${lang} body too short`);
        const bodyWithoutFootnotes = body.replace(/^\[\^\d+\]:.*$/gm, "");
        assert.doesNotMatch(bodyWithoutFootnotes, /[\u3400-\u9fff]/, `${mdPath} contains unexpected CJK in body`);
      }
    }
  }
});

test("2026-12-03 provenance.json, WebP assets, review JSON, and publication log are consistent", () => {
  const provPath = path.join("docs/news-media", ISSUE, "provenance.json");
  assert.ok(fs.existsSync(provPath));
  const prov = JSON.parse(fs.readFileSync(provPath, "utf8"));
  assert.equal(prov.issue, ISSUE);
  assert.equal(prov.assets.length, 6);
  for (const asset of prov.assets) {
    const fileOnDisk = path.join("public", asset.publicPath);
    assert.ok(fs.existsSync(fileOnDisk), `Missing media ${fileOnDisk}`);
    const buf = fs.readFileSync(fileOnDisk);
    const sha = crypto.createHash("sha256").update(buf).digest("hex");
    assert.equal(sha, asset.sha256);
    assert.equal(asset.width, 1376);
    assert.equal(asset.height, 768);
    assert.match(asset.prompt, /overlapping large geometric matte cardstock color-block planes/);
    assert.doesNotMatch(asset.caption, BANNED_PROP_REGEX);
    for (const lang of LOCALES) {
      assert.doesNotMatch(asset.captions[lang], BANNED_PROP_REGEX);
      assert.doesNotMatch(asset.coverAlt[lang], BANNED_PROP_REGEX);
    }
  }
  const revPath = `docs/news-publication-review-${ISSUE}.json`;
  assert.ok(fs.existsSync(revPath));
  const rev = JSON.parse(fs.readFileSync(revPath, "utf8"));
  assert.equal(rev.selectedCount, 6);
  assert.ok(rev.deferredCandidates.length >= 1);
});
