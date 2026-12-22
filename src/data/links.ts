import type { BrandRecord } from './types';

export const AFFILIATE_REL = 'nofollow sponsored noopener';

export const COMMERCIAL_DISCLOSURE_SHORT =
  '商业推广披露：本站部分前往服务商的注册按钮包含推广返佣链接（标记 nofollow sponsored），通过链接注册不会增加您的购买成本，但有助于支持 TIMULU 持续维护数据库与免费教程。';

export const EDITORIAL_RANKING_DISCLAIMER =
  '本榜单综合品牌资料、套餐结构、线路信息、稳定性考察、使用体验和服务因素整理，排名属于本站编辑推荐意见，不代表所有用户环境下的绝对性能排序。';

export const DATA_LIMITATION_NOTICE =
  '当前评价主要基于品牌资料、套餐结构和已知线路信息，实际网络表现还会受到地区、运营商、时段和设备影响。';

export function getAffiliateLinkProps(brand: BrandRecord) {
  return {
    href: brand.affiliateUrl,
    target: '_blank',
    rel: AFFILIATE_REL,
    'data-brand-slug': brand.slug,
    'data-affiliate': 'true',
  };
}
