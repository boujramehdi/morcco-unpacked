import { existsSync } from "node:fs";
import { join } from "node:path";
import { getCollection, type CollectionEntry } from "astro:content";

export type ArticleEntry = CollectionEntry<"articles">;
export type ArticleCategory = ArticleEntry["data"]["category"];

export const FALLBACK_ARTICLE_IMAGE = "/images/travel/marrakech.jpg";

export const CATEGORY_PATHS: Record<ArticleCategory, string> = {
  "Start Here": "/start-here",
  Destinations: "/destinations",
  Itineraries: "/itineraries",
  "Travel Advice": "/travel-advice",
  Comparisons: "/comparisons",
  Experiences: "/experiences",
};

export interface ArticleCardData {
  title: string;
  description: string;
  category: ArticleCategory;
  href: string;
  image: string;
  dateModified: Date;
}

export const getArticleSlug = (article: ArticleEntry) =>
  article.data.slug ?? article.slug ?? article.id;

export const getAllArticles = async () => getCollection("articles");

export const getArticleSlugSet = (articles: ArticleEntry[]) =>
  new Set(articles.map(getArticleSlug));

export const resolveArticleHref = (
  articles: ArticleEntry[] | Set<string>,
  slugs: string | string[],
  fallback: string,
) => {
  const existingSlugs = articles instanceof Set ? articles : getArticleSlugSet(articles);
  const slugOptions = Array.isArray(slugs) ? slugs : [slugs];
  const matchedSlug = slugOptions.find((slug) => existingSlugs.has(slug));

  return matchedSlug ? `/articles/${matchedSlug}/` : fallback;
};

export const getCategoryPath = (category: ArticleCategory) => CATEGORY_PATHS[category];

const imageExists = (image?: string) => {
  if (!image || !image.startsWith("/")) {
    return true;
  }

  return existsSync(join(process.cwd(), "public", image.slice(1)));
};

export const getSafeArticleImage = (image?: string) =>
  imageExists(image) ? (image ?? FALLBACK_ARTICLE_IMAGE) : FALLBACK_ARTICLE_IMAGE;

export const sortArticlesByModified = (articles: ArticleEntry[]) =>
  [...articles].sort((a, b) => b.data.dateModified.valueOf() - a.data.dateModified.valueOf());

export const articleToCard = (article: ArticleEntry): ArticleCardData => ({
  title: article.data.title,
  description: article.data.description,
  category: article.data.category,
  href: `/articles/${getArticleSlug(article)}/`,
  image: getSafeArticleImage(article.data.featuredImage),
  dateModified: article.data.dateModified,
});

export const getArticleCards = (articles: ArticleEntry[], limit?: number) => {
  const cards = sortArticlesByModified(articles).map(articleToCard);
  return typeof limit === "number" ? cards.slice(0, limit) : cards;
};

export const getArticleCardsByCategory = (articles: ArticleEntry[], category: ArticleCategory) =>
  getArticleCards(articles.filter((article) => article.data.category === category));

export const getRelatedArticleCards = (
  articles: ArticleEntry[],
  slugs: string[],
  currentSlug: string,
) => {
  const articlesBySlug = new Map(articles.map((article) => [getArticleSlug(article), article]));

  return slugs
    .map((slug) => articlesBySlug.get(slug))
    .filter((article): article is ArticleEntry => Boolean(article) && getArticleSlug(article) !== currentSlug)
    .map(articleToCard);
};
