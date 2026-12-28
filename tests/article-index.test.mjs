import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { articleLanguages, createArticleIndex, parseArticleIndex } from '../lib/article-contract.mjs';
import { fetchArticles } from '../lib/article-client.ts';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const articles = read('content/generated/articles.json');
test('locale files preserve listing metadata and exclude all article text fields', () => {
  let total = 0;
  for (const locale of articleLanguages) {
    const index = read(`public/data/v1/articles-${locale}.json`);
    assert.deepEqual(parseArticleIndex(index, locale), index);
    assert.deepEqual(index, createArticleIndex(articles, locale));
    assert.deepEqual(index.data.map(item => item.slug), articles.filter(item => item.lang === locale).map(item => item.slug));
    for (const item of index.data) {
      for (const key of ['body','markdown','quote','source','seoTitle','seoDescription']) assert.ok(!(key in item));
    }
    total += index.total;
  }
  assert.equal(total, articles.length);
});

test('index rejects mixed editions and invalid metadata', () => {
  const item = articles[0];
  if (!item) return;
  const index = createArticleIndex([{...item,quote:'private'}], item.lang);
  assert.ok(!('quote' in index.data[0]));
  assert.throws(() => parseArticleIndex(index, articleLanguages.find(lang => lang !== item.lang)));
  assert.throws(() => parseArticleIndex({...index,data:[{...item,image:'javascript:bad'}]}, item.lang));
});

test('client requests only the selected index with normal browser caching', async t => {
  const original = process.env.NEXT_PUBLIC_ARTICLES_URL;
  delete process.env.NEXT_PUBLIC_ARTICLES_URL;
  globalThis.window = {location:{origin:'https://example.org'}};
  t.after(() => {
    delete globalThis.window;
    if (original === undefined) delete process.env.NEXT_PUBLIC_ARTICLES_URL;
    else process.env.NEXT_PUBLIC_ARTICLES_URL = original;
  });
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({schemaVersion:1,total:0,data:[]}));
  const signal = new AbortController().signal;
  for (const locale of articleLanguages) {
    assert.deepEqual(await fetchArticles(locale, signal), []);
    const [url, options] = request.mock.calls.at(-1).arguments;
    assert.equal(url.pathname, `/data/v1/articles-${locale}.json`);
    assert.equal(options.cache, undefined);
    assert.equal(options.signal, signal);
  }
  process.env.NEXT_PUBLIC_ARTICLES_URL = 'https://api.example.org/articles';
  await fetchArticles('fr', signal);
  assert.equal(request.mock.calls.at(-1).arguments[0].searchParams.get('lang'), 'fr');
  assert.equal(request.mock.callCount(), articleLanguages.length + 1);
});
