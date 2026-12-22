import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const [reviews, guides] = await Promise.all([
    getCollection('reviews'),
    getCollection('guides'),
  ]);

  const items = [
    ...reviews.map((r) => ({
      title: r.data.title,
      description: r.data.description,
      pubDate: new Date(r.data.updatedAt),
      link: `/reviews/${r.id}/`,
    })),
    ...guides.map((g) => ({
      title: g.data.title,
      description: g.data.description,
      pubDate: new Date(g.data.updatedAt),
      link: `/guides/${g.id}/`,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: 'TIMULU.BLOG｜2026—2027机场推荐与网络知识库',
    description:
      'TIMULU 2026—2027 机场排行榜、11 家品牌深度测评、优惠码规则、AI 网络环境与全平台客户端教程更新订阅。',
    site: context.site ?? 'https://timulu.blog',
    items,
    customData: '<language>zh-cn</language>',
  });
}
