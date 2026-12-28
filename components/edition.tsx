import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { ArticleDataProvider } from "@/lib/articles";
import { createArticleIndex } from "@/lib/article-contract.mjs";
import { stories, type Story } from "@/lib/data";
import { languageSwitchHref } from "@/lib/language-routes.mjs";
import { locales, type Locale } from "@/lib/locales";
import { decodeTagRouteSegment, tagLabel, tagMatchesSlug } from "@/lib/tag-routes.mjs";
import { relatedStories } from "@/lib/related-stories";

// Build once per export worker. Only metadata needed for the initial view
// crosses the client boundary on individual post and filtered archive pages.
const indexes = new Map(locales.map(locale => [locale, createArticleIndex(stories, locale).data]));
const tags = stories.flatMap(story => story.tags);

function snapshot(items: Story[], [section, slug]: string[]) {
  const ordered = [...items].sort((a,b) => b.date.localeCompare(a.date));
  const visible = new Set(ordered.slice(0, 8)); // header ticker
  switch (section) {
    case "post": {
      const current = stories.find(story => story.slug === slug);
      if (current) relatedStories(ordered, current).forEach(item => visible.add(item));
      break;
    }
    case "category":
      items.filter(item => item.category === slug).forEach(item => visible.add(item));
      break;
    case "issue":
      items.filter(item => item.issue === slug).forEach(item => visible.add(item));
      break;
    case "tag":
      items.filter(item => item.tags.some(tag => tagMatchesSlug(tag, slug))).forEach(item => visible.add(item));
      break;
    default:
      return items;
  }
  return items.filter(item => visible.has(item));
}

type Props = {children: React.ReactNode; locale?: Locale; path?: string[]};

export function Edition({children, locale = "zh-CN", path = []}: Props) {
  if (path[0] === "tag") path = ["tag", decodeTagRouteSegment(path[1])];
  const links = path[0] === "post" || path[0] === "tag"
    ? Object.fromEntries(locales.map(next => [next, languageSwitchHref({
        params: {path}, pathname: "", locale, next, stories,
      })]))
    : undefined;
  return <ArticleDataProvider key={locale} initialArticles={snapshot(indexes.get(locale)!, path)}
    languageLinks={links} initialTagLabel={path[0] === "tag" ? tagLabel(path[1], tags) : undefined}>
    <SiteHeader />
    {children}
    <SiteFooter />
  </ArticleDataProvider>;
}

export default function LegacyEdition({children}: {children: React.ReactNode}) {
  return <Edition>{children}</Edition>;
}
