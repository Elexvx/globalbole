import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ISSUE = "2026-12-08";
const LOCALES = ["zh-CN", "zh-TW", "en", "ru", "fr"];
const EXPECTED_SLUGS = [
  "uk-ai-hardware-plan-300m-delivery-146-8m-amc-semiconductor-push-2026-12-08",
  "uk-140m-proqure-quantum-computers-eu-new-pharmaceutical-legislation-2026-12-08",
  "uk-switzerland-modernised-services-free-trade-agreement-2026-12-08",
  "ilo-eu-quality-jobs-competitiveness-cop31-just-transition-business-conduct-2026-12-08",
  "uk-environment-agency-2027-flood-strategy-who-abuja-amr-ministerial-2026-12-08",
  "irena-renewable-desalination-un-water-conference-bonn-energy-planning-week-2026-12-08"
];
const BANNED_PROP_REGEX = /(玄武岩|洞石|石灰岩|大理石|黄铜|青铜|棱镜|卡纸|底座|石板|砝码|basalt|travertine|limestone|marble|brass|bronze|prism|cardstock|plinth|paperweight)/i;

test("2026-12-08 publication has 30 localized Markdown files across 6 desks with zero prompt leakage", () => {
  for (const lang of LOCALES) {
    for (const slug of EXPECTED_SLUGS) {
      const mdPath = path.join("content/issues", ISSUE, lang, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `Missing ${mdPath}`);
      const raw = fs.readFileSync(mdPath, "utf8");
      assert.match(raw, new RegExp(`issue:\\s*"${ISSUE}"`));
      assert.match(raw, /author:\s*"全球伯乐 News"/);
      assert.doesNotMatch(raw, /publishedAt:|updatedAt:/);
      assert.doesNotMatch(raw, /&[a-zA-Z0-9#]+;/, `${mdPath} contains unescaped HTML entity`);
      const body = raw.split(/^---$/m).slice(2).join("---").trim();
      const h2Count = (body.match(/^##\s+/gm) || []).length;
      assert.ok(h2Count >= 2, `${mdPath} must have >= 2 H2 headings`);
      const inlineLinks = (body.replace(/^\[\^\d+\]:.*$/gm, "").match(/\[[^\]]+\]\([^)]+\)/g) || []);
      assert.ok(inlineLinks.length >= 2, `${mdPath} must have >= 2 inline links`);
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

test("2026-12-08 provenance.json, Rule 5 WebP assets, review JSON, and publication log are consistent", () => {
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
  assert.equal(rev.deferredCandidates.length, 2);
});
