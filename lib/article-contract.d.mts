import type { FullStory, Story } from './data';
export type ArticleResponse = { schemaVersion: 1; total: number; data: (FullStory & { seoTitle: string; seoDescription: string })[] };
export const articleLanguages: string[];
export const articleCategories: string[];
export function parseArticleResponse(value: unknown): ArticleResponse;
export function createArticleResponse(articles: unknown[]): ArticleResponse;
export type ArticleIndex = { schemaVersion: 1; total: number; data: Story[] };
export function parseArticleIndex(value: unknown, locale: string): ArticleIndex;
export function createArticleIndex(articles: Story[], locale: string): ArticleIndex;
