import type { Story } from "./data";

// The edition and the hydrated list are both ordered newest first.
export function relatedStories(articles: Story[], story: Story) {
  return articles.filter(item => item.slug !== story.slug &&
    (item.category === story.category || item.tags.some(tag => story.tags.includes(tag)))).slice(0, 3);
}
