"use client";

import { Text } from "@/lib/i18n";
import type { FullStory } from "@/lib/data";
import { relatedStories } from "@/lib/related-stories";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locales";


import Link from "@/components/localized-link";
import { useParams } from "next/navigation";
import { tagHref } from "@/lib/links";
import { ShareBar, StoryCard, StoryMeta } from "@/components/story-components";
import { useArticles } from "@/lib/articles";
import { categories } from "@/lib/categories.mjs";
import { useI18n } from "@/lib/i18n";
import { responsiveImageProps } from "@/lib/image-assets";
import { hasInlineBodyImage } from "@/lib/article-media";
import { ClientMarkdown } from "@/components/client-markdown";
import { articlePublishedDate, publicationTimeLabel } from "@/lib/publication-dates.mjs";

export default function PostPage({slugOverride,initialStory,initialMarkdown,initialLocale,children}: {slugOverride?:string;initialStory?:FullStory;initialMarkdown?:string;initialLocale?:Locale;children?:ReactNode} = {}) {
  const params = useParams<{ slug: string; path?:string[] }>();
  const {locale,t}=useI18n();
  const slug = slugOverride || params.path?.[1] || (Array.isArray(params.slug) ? params.slug[0] : params.slug);
  const { articles, hydrated } = useArticles();
  const metadata = articles.find(item => item.slug === slug) ?? initialStory;
  const story = metadata && {...metadata, body:initialStory?.body ?? [], quote:initialStory?.quote, markdown:initialMarkdown};

  if (!story && !hydrated) {
    return <main className="layout-wide px-5 py-24 lg:px-8"><p className="kicker"><Text value="Loading the edition"/></p><p className="dek mt-4 text-xl"><Text value="Opening the story file…"/></p></main>;
  }

  if (!story) {
    return (
      <main className="layout-wide px-5 py-24 lg:px-8">
        <p className="kicker"><Text value="404 / Story not found"/></p>
        <h1 className="headline mt-3 font-black "><Text value="This story is not in the filing cabinet."/></h1>
        <Link href="/all-news/" className="mt-8 inline-flex text-sm font-bold underline decoration-accent underline-offset-4"><Text value="Browse all news →"/></Link>
      </main>
    );
  }

  const related = relatedStories(articles, story);

  return (
    <main>
      <article lang={story.lang || "en"} className="layout-wide px-5 pb-16 pt-7 lg:px-8 lg:pt-10">
        {(story.lang || "en") !== locale ? <p role="status" className="mb-6 rounded-lg border border-border p-4">{t("Translation unavailable")}</p> : null}
        <div className="mx-auto max-w-5xl">
          <Link href={"/category/" + story.category + "/"} className="kicker inline-flex items-center gap-2 underline decoration-accent underline-offset-4">
            {t(story.categoryLabel)} / <time dateTime={articlePublishedDate(story)}>{story.displayDate}{story.publishedAt ? ` · ${publicationTimeLabel(story)}` : ""}</time> / {story.readTime} {t("min read")}
          </Link>
          {story.updatedAt ? <p className="mt-2 type-caption text-muted-foreground">{t("Updated")}: <time dateTime={story.updatedAt}>{story.updatedAt}</time></p> : null}
          <h1 className="headline mt-4 max-w-5xl font-black">{story.title}</h1>
          <p className="dek mt-4 max-w-3xl type-body">{story.dek}</p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y border-border py-3">
            <div className="min-w-0 text-sm leading-6">
              <p className="font-semibold"><Text value="By"/> <Link href="/authors/" className="underline decoration-accent underline-offset-4">{story.author}</Link></p>
              {story.authorRole ? <p className="type-caption text-muted-foreground">{story.authorRole}</p> : null}
            </div>
            <ShareBar story={story} compact />
          </div>
          {story.image && !hasInlineBodyImage(story.markdown, story.image) ? <div className="mt-6 overflow-hidden border border-border bg-muted">
            <img {...responsiveImageProps(story.image, "article")} loading="eager" fetchPriority="high" decoding="async" alt={story.imageAlt} className="story-cover aspect-[16/9] h-full w-full object-cover" />
          </div> : null}
          <div className="mx-auto mt-6 grid gap-12 lg:grid-cols-[minmax(0,46rem)_15rem]">
            <div className="article-copy min-w-0">
              {story.markdown ? <ClientMarkdown markdown={story.markdown} locale={locale} initialMarkdown={initialMarkdown} initialLocale={initialLocale}>{children}</ClientMarkdown> : null}
              {story.body.map((section, index) => (
                <section key={index} className="mb-10">
                  <h2 className="headline font-black ">{section.heading}</h2>
                  <p className="mt-4 type-body text-foreground/85">{section.body}</p>
                </section>
              ))}
              {story.quote ? <blockquote className="my-12 border-y-[0.1875rem] border-border-strong py-7 font-serif text-3xl italic leading-tight text-foreground sm:text-4xl">“{story.quote}”</blockquote> : null}
              <div className="mt-12 flex flex-wrap gap-2 border-t border-border pt-5">
                <span className="kicker mr-2 py-2"><Text value="Tags"/></span>
                {story.tags.map((tag) => <Link key={tag} href={tagHref(tag)} className="rounded-full border border-border px-3 py-2 text-xs transition hover:border-border-strong">{t(categories.find(item=>item.slug===tag)?.label || tag)}</Link>)}
              </div>
            </div>
            <aside className="self-start border-t-[0.1875rem] border-border-strong pt-4 lg:sticky lg:top-6">
              <p className="kicker"><Text value="Filed under"/></p>
              <p className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-[-0.04em]">{t(story.categoryLabel)}</p>
              <p className="mt-4 text-sm leading-6 text-muted-foreground"><Text value="Reporting from the independent political daily."/></p>
              <StoryMeta story={story} />
            </aside>
          </div>
        </div>
      </article>
      {related.length ? (
        <section className="border-y border-border bg-background-wash">
          <div className="layout-wide px-5 py-12 lg:px-8 lg:py-16">
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <div><p className="kicker"><Text value="Keep reading"/></p><h2 className="headline mt-2 font-black "><Text value="More from the desk"/></h2></div>
              <Link href={"/category/" + story.category + "/"} className="hidden text-xs font-bold uppercase tracking-[0.14em] underline decoration-accent underline-offset-4 sm:block"><Text value="View section →"/></Link>
            </div>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <StoryCard key={item.slug} story={item} />)}</div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
