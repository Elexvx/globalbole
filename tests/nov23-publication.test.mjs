import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const ISSUE = '2026-11-23';
const LOCALES = ['zh-CN', 'zh-TW', 'en', 'ru', 'fr'];
const FORBIDDEN_SLUG = 'taiwan-national-day-maritime-tensions-2026-10-11';
const CJK_REGEX = /[\u3400-\u9fff]/;
const PROMPT_LEAK_REGEX = /玄武岩|大理石|洞石|板岩|胡桃木|石灰岩|钥匙胚|三棱镜|三稜鏡|软玉|軟玉|方柱|静物摄影|靜物攝影|marbre|marble|basalt|travertine|jadeite|brushed-brass|key blank/i;

const EXPECTED_AUTHOR_ROLES = {
  'zh-CN': '资料整理',
  'zh-TW': '資料整理',
  en: 'Source compilation',
  ru: 'Подготовка материалов',
  fr: 'Compilation des sources',
};

const EXPECTED_AI_PREFIXES = {
  'zh-CN': 'AI生成概念示意图：',
  'zh-TW': 'AI生成概念示意圖：',
  en: 'AI-generated editorial illustration: ',
  ru: 'Иллюстрация, созданная ИИ: ',
  fr: "Illustration conceptuelle générée par l'IA : ",
};

const EXPECTED_SLUGS = [
  {
    slug: 'nvidia-board-reinstates-jensen-huang-ceo-governance-2026-11-23',
    category: 'technology',
    expectedKind: 'ai_generated_editorial_illustration',
    expectedTags: {
      'zh-CN': ['人工智能', '网络安全', '科技政策'],
      'zh-TW': ['人工智慧', '網路安全', '科技政策'],
      en: ['Artificial intelligence', 'Cybersecurity', 'Technology policy'],
      ru: ['Искусственный интеллект', 'Кибербезопасность', 'Технологическая политика'],
      fr: ['Intelligence artificielle', 'Cybersécurité', 'Politique technologique'],
    },
  },
  {
    slug: 'oncology-fda-solid-tumor-ind-rare-neuro-drug-approvals-2026-11-23',
    category: 'innovation',
    expectedKind: 'ai_generated_editorial_illustration',
    expectedTags: {
      'zh-CN': ['产业创新', '美国', '公共政策'],
      'zh-TW': ['產業創新', '美國', '公共政策'],
      en: ['Industrial innovation', 'United States', 'Public policy'],
      ru: ['Промышленные инновации', 'США', 'Государственная политика'],
      fr: ['Innovation industrielle', 'États-Unis', 'Politiques publiques'],
    },
  },
  {
    slug: 'sovereign-usd-bond-china-mof-hk-ecb-dlt-collateral-2026-11-23',
    category: 'business',
    expectedKind: 'ai_generated_editorial_illustration',
    expectedTags: {
      'zh-CN': ['财政政策', '欧盟', '银行业'],
      'zh-TW': ['財政政策', '歐盟', '銀行業'],
      en: ['Fiscal policy', 'European Union', 'Banking'],
      ru: ['Бюджетная политика', 'Европейский союз', 'Банковский сектор'],
      fr: ['Politique budgétaire', 'Union européenne', 'Secteur bancaire'],
    },
  },
  {
    slug: 'summit-eu-uk-civilian-missions-fpa-tajikistan-icc-withdrawal-2026-11-23',
    category: 'current-affairs',
    expectedKind: 'ai_generated_editorial_illustration',
    expectedTags: {
      'zh-CN': ['国际局势', '欧盟', '公共政策'],
      'zh-TW': ['國際局勢', '歐盟', '公共政策'],
      en: ['International affairs', 'European Union', 'Public policy'],
      ru: ['Международная обстановка', 'Европейский союз', 'Государственная политика'],
      fr: ['Affaires internationales', 'Union européenne', 'Politiques publiques'],
    },
  },
  {
    slug: 'unfccc-cop31-antalya-closing-ferc-grid-gas-orders-2026-11-23',
    category: 'energy',
    expectedKind: 'ai_generated_editorial_illustration',
    expectedTags: {
      'zh-CN': ['新能源', '电网', '能源安全'],
      'zh-TW': ['新能源', '電網', '能源安全'],
      en: ['Renewable energy', 'Power grid', 'Energy security'],
      ru: ['Новая энергетика', 'Электросети', 'Энергетическая безопасность'],
      fr: ['Énergies renouvelables', 'Réseau électrique', 'Sécurité énergétique'],
    },
  },
  {
    slug: 'workforce-mohrss-autumn-graduate-hiring-skill-regulation-2026-11-23',
    category: 'work-life',
    expectedKind: 'ai_generated_editorial_illustration',
    expectedTags: {
      'zh-CN': ['劳动力市场', '就业', '公共政策'],
      'zh-TW': ['勞動力市場', '就業', '公共政策'],
      en: ['Labour market', 'Employment', 'Public policy'],
      ru: ['Рынок труда', 'Занятость', 'Государственная политика'],
      fr: ['Marché du travail', 'Emploi', 'Politiques publiques'],
    },
  },
];

const DEFERRED_SLUGS = [
  'oecd-indonesia-economic-survey-media-advisory-2026-11-23',
  'ema-pms-pui-api-qa-clinic-notice-2026-11-23',
];

function parseFrontmatterAndBody(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(match, 'Markdown file must start with YAML frontmatter block');
  const fmLines = match[1].split('\n');
  const fm = {};
  for (const line of fmLines) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const valRaw = line.slice(idx + 1).trim();
    fm[key] = JSON.parse(valRaw);
  }
  return { fm, body: match[2].trim() };
}

test('2026-11-23 issue has 30 full five-locale articles led by standalone Jensen Huang report and prompt-free captions', () => {
  const provPath = path.join(ROOT, 'docs', 'news-media', ISSUE, 'provenance.json');
  const provenance = JSON.parse(fs.readFileSync(provPath, 'utf8'));

  for (const { slug, category, expectedKind, expectedTags } of EXPECTED_SLUGS) {
    const provEntry = provenance.assets.find((a) => a.slug === slug);
    assert.ok(provEntry, `Missing provenance entry for ${slug}`);
    assert.equal(provEntry.kind, expectedKind, `Unexpected media kind for ${slug}`);
    const allowedSourceTitles = new Set(provEntry.primarySources.map((s) => s.title));

    let baselineSectionCount = null;
    let baselineParagraphCount = null;
    let baselineFootnoteCount = null;
    let baselineUrlSet = null;

    for (const locale of LOCALES) {
      const mdPath = path.join(ROOT, 'content', 'issues', ISSUE, locale, `${slug}.md`);
      assert.ok(fs.existsSync(mdPath), `Missing article file: ${mdPath}`);
      const raw = fs.readFileSync(mdPath, 'utf8');
      assert.ok(!raw.includes(FORBIDDEN_SLUG), `Forbidden slug detected in ${mdPath}`);

      const { fm, body } = parseFrontmatterAndBody(raw);
      assert.equal(fm.slug, slug);
      assert.equal(fm.translationKey, slug);
      assert.equal(fm.issue, ISSUE);
      assert.equal(fm.lang, locale);
      assert.equal(fm.category, category);
      assert.equal(fm.author, '全球伯乐 News');
      assert.equal(fm.authorRole, EXPECTED_AUTHOR_ROLES[locale]);
      assert.equal(fm.date, ISSUE);
      assert.equal(fm.cover, provEntry.localPath);
      assert.equal(fm.readTime, 5);
      assert.equal(fm.draft, false);
      assert.equal(fm.publishedAt, undefined);
      assert.equal(fm.updatedAt, undefined);
      assert.deepEqual(fm.tags, expectedTags[locale], `Tag mismatch in ${mdPath}`);
      assert.doesNotMatch(fm.coverAlt, PROMPT_LEAK_REGEX, `Prompt prop wording leaked into coverAlt of ${mdPath}`);

      const lines = body.split('\n');
      const headings = lines.filter((l) => l.startsWith('## '));
      assert.ok(headings.length >= 2, `Expected >= 2 ## headings in ${mdPath}`);

      const blocks = body
        .split(/\n\s*\n/)
        .map((b) => b.trim())
        .filter((b) => b.length > 0 && !b.startsWith('## ') && !b.startsWith('![') && !b.startsWith('[^'));

      assert.ok(blocks.length >= 6, `Expected lead + caption + >=4 body paragraphs in ${mdPath}`);

      const imgIndex = lines.findIndex((l) => l === `![${fm.coverAlt}](${fm.cover})`);
      assert.ok(imgIndex !== -1, `Missing exact cover image markdown in ${mdPath}`);
      const captionLine = lines.slice(imgIndex + 1).find((l) => l.trim().length > 0);
      assert.equal(captionLine, provEntry.captions[locale], `Caption mismatch with provenance.json in ${mdPath}`);
      assert.doesNotMatch(captionLine, PROMPT_LEAK_REGEX, `Prompt prop wording leaked into caption of ${mdPath}`);
      assert.ok(captionLine.startsWith(EXPECTED_AI_PREFIXES[locale]), `AI disclosure prefix mismatch in ${mdPath}`);

      const proseText = blocks.filter((_, idx) => idx !== 1).join('\n');
      const inlineLinkMatches = [...proseText.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)];
      assert.ok(inlineLinkMatches.length >= 2, `Expected >= 2 inline clickable https links in prose of ${mdPath}`);

      const footnoteLines = lines.filter((l) => l.startsWith('[^'));
      assert.ok(footnoteLines.length >= 2, `Expected >= 2 footnotes in ${mdPath}`);
      for (const fnLine of footnoteLines) {
        const fnMatch = fnLine.match(/^\[\^\d+\]: (\d{4}-\d{2}-\d{2}) · \[(.+)\]\((https:\/\/[^)]+)\) · (.+)\.$/);
        assert.ok(fnMatch, `Malformed footnote in ${mdPath}: ${fnLine}`);
        const [, , srcTitle, , srcPublisher] = fnMatch;
        assert.ok(allowedSourceTitles.has(srcTitle), `Footnote title "${srcTitle}" does not match provenance primarySources in ${mdPath}`);
        if (locale === 'en' || locale === 'ru' || locale === 'fr') {
          assert.ok(!CJK_REGEX.test(srcPublisher), `CJK characters found in localized publisher of ${mdPath}: ${srcPublisher}`);
        }
      }

      if (locale === 'en' || locale === 'ru' || locale === 'fr') {
        for (const field of ['title', 'description', 'authorRole', 'coverAlt']) {
          assert.ok(!CJK_REGEX.test(fm[field]), `CJK characters found in frontmatter.${field} of ${mdPath}`);
        }
        for (const tag of fm.tags) {
          assert.ok(!CJK_REGEX.test(tag), `CJK characters found in tag of ${mdPath}`);
        }
        const nonFootnoteBody = lines.filter((l) => !l.startsWith('[^')).join('\n');
        assert.ok(!CJK_REGEX.test(nonFootnoteBody), `CJK characters found in body/headings/anchors of ${mdPath}`);
      }

      const proseChars = blocks.filter((_, idx) => idx !== 1).join('').length;
      if (locale === 'zh-CN' || locale === 'zh-TW') {
        assert.ok(proseChars >= 550, `Chinese prose length (${proseChars}) < 550 in ${mdPath}`);
      } else {
        assert.ok(proseChars >= 1700, `${locale} prose length (${proseChars}) < 1700 in ${mdPath}`);
      }

      const allDocUrls = [...body.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)].map((m) => m[1]).sort();

      if (baselineSectionCount === null) {
        baselineSectionCount = headings.length;
        baselineParagraphCount = blocks.length;
        baselineFootnoteCount = footnoteLines.length;
        baselineUrlSet = allDocUrls;
      } else {
        assert.equal(headings.length, baselineSectionCount, `Section count mismatch in ${locale}/${slug}`);
        assert.equal(blocks.length, baselineParagraphCount, `Paragraph count mismatch in ${locale}/${slug}`);
        assert.equal(footnoteLines.length, baselineFootnoteCount, `Footnote count mismatch in ${locale}/${slug}`);
        assert.deepEqual(allDocUrls, baselineUrlSet, `URL set mismatch in ${locale}/${slug}`);
      }
    }
  }
});

test('2026-11-23 media assets strip private metadata and match provenance SHA-256 hashes', async () => {
  const provPath = path.join(ROOT, 'docs', 'news-media', ISSUE, 'provenance.json');
  const reviewMdPath = path.join(ROOT, 'docs', 'news-media', ISSUE, 'source-review.md');
  assert.ok(fs.existsSync(provPath), 'Missing provenance.json');
  assert.ok(fs.existsSync(reviewMdPath), 'Missing source-review.md');

  const provenance = JSON.parse(fs.readFileSync(provPath, 'utf8'));
  const reviewMd = fs.readFileSync(reviewMdPath, 'utf8');
  assert.equal(provenance.issue, ISSUE);
  assert.equal(provenance.assets.length, 6, 'Expected 6 provenance entries');

  for (const { slug, expectedKind } of EXPECTED_SLUGS) {
    const entry = provenance.assets.find((a) => a.slug === slug);
    assert.ok(entry, `Missing provenance entry for ${slug}`);
    assert.equal(entry.kind, expectedKind);
    assert.equal(entry.publicPath, entry.localPath);
    assert.equal(entry.metadataStripped, true);
    assert.equal(entry.caption, entry.captions['zh-CN']);

    const assetPath = path.join(ROOT, 'public', entry.localPath.slice(1));
    assert.ok(fs.existsSync(assetPath), `Missing media file: ${assetPath}`);
    const buf = fs.readFileSync(assetPath);
    const meta = await sharp(assetPath).metadata();
    assert.equal(meta.exif, undefined, `EXIF present in ${assetPath}`);
    assert.equal(meta.iptc, undefined, `IPTC present in ${assetPath}`);
    assert.equal(meta.xmp, undefined, `XMP present in ${assetPath}`);

    const actualSha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(buf.length, entry.bytes, `Byte size mismatch for ${slug}`);
    assert.equal(actualSha, entry.sha256, `SHA-256 mismatch for ${slug}`);
    assert.ok(reviewMd.includes(slug) && reviewMd.includes(actualSha), `source-review.md missing ${slug} hash`);
  }
});

test('2026-11-23 publication review records 8 screened candidates, 6 published slugs, and 2 deferred candidates', () => {
  const reviewPath = path.join(ROOT, 'docs', `news-publication-review-${ISSUE}.json`);
  assert.ok(fs.existsSync(reviewPath), 'Missing news-publication-review-2026-11-23.json');
  const review = JSON.parse(fs.readFileSync(reviewPath, 'utf8'));
  assert.equal(review.issue, ISSUE);
  assert.equal(review.screenedCandidates, 8);
  assert.equal(review.publishedCount, 6);
  assert.equal(review.deferredCount, 2);
  assert.equal(review.published.length, 6);
  assert.equal(review.deferred.length, 2);

  const rawStr = JSON.stringify(review);
  for (const { slug } of EXPECTED_SLUGS) {
    assert.ok(rawStr.includes(slug), `Published slug ${slug} missing in review JSON`);
  }
  for (const defSlug of DEFERRED_SLUGS) {
    assert.ok(rawStr.includes(defSlug), `Deferred slug ${defSlug} missing in review JSON`);
  }
});
