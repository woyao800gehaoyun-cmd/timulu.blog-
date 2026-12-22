import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reviews' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    brandSlug: z.string(),
    rank: z.number(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    keywords: z.array(z.string()).default([]),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .default([]),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    category: z.enum([
      '选机指南',
      '线路与IP',
      '协议与原理',
      '客户端教程',
      'AI网络环境',
      '流媒体与排错',
    ]),
    layoutStyle: z.enum(['editorial', 'tutorial', 'atlas']).default('editorial'),
    osTag: z.string().optional(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    primaryKeyword: z.string(),
    keywords: z.array(z.string()).default([]),
    relatedGuides: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .default([]),
  }),
});

export const collections = { reviews, guides };
