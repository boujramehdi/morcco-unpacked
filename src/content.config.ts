import { defineCollection, z } from "astro:content";

const articleCategories = [
  "Start Here",
  "Destinations",
  "Itineraries",
  "Travel Advice",
  "Comparisons",
  "Experiences",
] as const;

const articles = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string().optional(),
    category: z.enum(articleCategories),
    mainKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date(),
    author: z.string(),
    featuredImage: z.string().optional(),
    featuredImageAlt: z.string().optional(),
    shortAnswer: z.string(),
    quickFacts: z
      .array(
        z.object({
          label: z.string(),
          value: z.string(),
        }),
      )
      .default([]),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        }),
      )
      .default([]),
    relatedGuides: z.array(z.string()).default([]),
  }),
});

export const collections = { articles };
