import { parseArticleIndex } from './article-contract.mjs';
import type { Locale } from './locales';

export async function fetchArticles(locale: Locale, signal: AbortSignal) {
  const template = process.env.NEXT_PUBLIC_ARTICLES_URL || '/data/v1/articles-{locale}.json';
  const endpoint = new URL(template.replace('{locale}', locale), window.location.origin);
  if (!template.includes('{locale}')) endpoint.searchParams.set('lang', locale);
  const response = await fetch(endpoint, {signal, credentials:'omit', headers:{Accept:'application/json'}});
  if (!response.ok) throw new Error(`Article API HTTP ${response.status}`);
  return parseArticleIndex(await response.json(), locale).data;
}
