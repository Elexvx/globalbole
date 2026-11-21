import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync('app/globals.css', 'utf8');
const home = readFileSync('components/reference-home.tsx', 'utf8');
const postView = readFileSync('app/(site)/post/[slug]/view.tsx', 'utf8');

test('homepage hero, feature, and card summaries truncate with two-line ellipsis', () => {
  assert.match(home, /className="ref-hero-dek"/);
  assert.match(home, /className="ref-feature-dek"/);
  assert.match(home, /className="ref-card-dek"/);

  const clampBlock = css.match(/\.ref-hero-dek,\s*\.ref-feature-dek,\s*\.ref-card-dek\s*\{([^}]*)\}/)?.[1];
  assert.ok(clampBlock, 'shared homepage summary clamp rule must exist');
  assert.match(clampBlock, /display:\s*-webkit-box;/);
  assert.match(clampBlock, /-webkit-box-orient:\s*vertical;/);
  assert.match(clampBlock, /-webkit-line-clamp:\s*2;/);
  assert.match(clampBlock, /\bline-clamp:\s*2;/);
  assert.match(clampBlock, /max-height:\s*calc\(1\.75em \* 2\);/);
  assert.match(clampBlock, /overflow:\s*hidden;/);
  assert.match(clampBlock, /text-overflow:\s*ellipsis;/);
  assert.match(clampBlock, /overflow-wrap:\s*anywhere;/);

  const cardGuard = [...css.matchAll(/\.ref-card-dek\s*\{([^}]*)\}/g)].map((m) => m[1]).join('\n');
  assert.match(cardGuard, /align-self:\s*start;/, 'subgrid rows must not stretch clamped card summaries');
});

test('article detail pages and desk directory descriptions stay unclamped', () => {
  assert.match(postView, /className="dek mt-4 max-w-3xl type-body">\{story\.dek\}<\/p>/);
  assert.doesNotMatch(postView, /ref-(?:hero|feature|card)-dek|line-clamp/);
  const clampSelector = css.slice(css.indexOf('/* Clamp homepage story summaries'));
  assert.doesNotMatch(clampSelector, /\.ref-beats-description|\.type-body/);
});
