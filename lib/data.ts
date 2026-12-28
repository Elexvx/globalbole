import "server-only";
import { createArticleIndex } from "./article-contract.mjs";
import publishedArticles from "@/content/generated/articles.json";
import type { CategorySlug } from "./categories.mjs";
export { categories } from "./categories.mjs";
export type { Category, CategorySlug } from "./categories.mjs";

export type StorySection = {
  heading: string;
  body: string;
};

export type Story = {
  slug: string;
  title: string;
  category: CategorySlug;
  categoryLabel: string;
  author: string;
  authorRole: string;
  date: string;
  publishedAt?: string;
  updatedAt?: string;
  displayDate: string;
  readTime: number;
  dek: string;
  seoTitle?: string;
  seoDescription?: string;
  image: string;
  imageAlt: string;
  tags: string[];
  lang?: string;
  translationKey?: string;
  issue?: string;
};

export type FullStory = Story & {
  body: StorySection[];
  quote?: string;
  markdown?: string;
};

export const stories: FullStory[] = publishedArticles as FullStory[];
export const tickerStories = stories.slice(0,8);
export const curatedAssets = stories.filter(story=>story.image).map(story=>({label:story.title,image:story.image,imageAlt:story.imageAlt}));
export { getCategory } from "./categories.mjs";
export const getStaticStory = (slug:string) => stories.find(story=>story.slug===slug);
// Project a single post separately from the listing snapshot, including
// when the requested translation is unavailable in the current edition.
export function postProps(slug: string) {
  const current = getStaticStory(slug);
  if (!current) return {};
  const [metadata] = createArticleIndex([current], current.lang ?? "en").data;
  return {
    initialStory: {...metadata, body:current.body, quote:current.quote},
    initialMarkdown: current.markdown,
  };
}
export const getStoriesByCategory = (category:CategorySlug) => stories.filter(story=>story.category===category);
export const sortStories = (items:Story[]) => [...items].sort((a,b)=>b.date.localeCompare(a.date));
