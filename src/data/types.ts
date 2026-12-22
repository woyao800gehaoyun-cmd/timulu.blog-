export type DataSourceTag =
  | '用户提供'
  | '品牌公开资料'
  | '历史资料'
  | '独立测试'
  | '待核实';

export type PlanBillingCycle = 'monthly' | 'annual' | 'annual_small_pack' | 'onetime';

export interface BrandPlan {
  id: string;
  name: string;
  billingCycle: PlanBillingCycle;
  /** 折扣前原始价格（人民币） */
  originalPrice: number;
  /** 价格显示后缀，如 "/月"、"/年"、"" */
  priceUnit: string;
  /** 单周期流量（GB），年付按每月重置流量填月流量 */
  trafficGB: number;
  /** 流量展示文本，如 "120GB/月"、"每月50GB"、"200GB，用完为止" */
  trafficDisplay: string;
  /** 年付是否为每月重置流量 */
  monthlyReset?: boolean;
  /** 是否参与优惠码活动（年付小包必须为 false） */
  couponEligible: boolean;
  /** 是否为重点推荐套餐 */
  featured?: boolean;
  /** 备注说明 */
  note?: string;
}

export interface BrandEvaluationDimension {
  key: 'line' | 'stability' | 'speed' | 'support' | 'value' | 'client';
  label: string;
  statusTag: DataSourceTag;
  summary: string;
}

export interface BrandRecord {
  slug: string;
  name: string;
  englishName?: string;
  rank: number;
  status: 'active' | 'archived';
  tagline: string;
  /** 线路类型展示文本 */
  lineType: string;
  /** 线路资料来源标签 */
  lineSourceTag: DataSourceTag;
  /** 是否确认为 IEPL 专线 */
  isIEPL: boolean;
  /** 推广注册链接（非官方主页，需商业披露） */
  affiliateUrl: string;
  /** 优惠码（保留原始大小写） */
  couponCode: string;
  /** 折扣倍率，默认 0.8（8折） */
  discountRate: number;
  /** 折扣展示文案 */
  discountLabel: string;
  /** 年付普通套餐是否可折上折 */
  annualStackable: boolean;
  /** 资料核实时间 */
  verifiedAt: string;
  /** 核心定位标签 */
  badges: string[];
  /** 适合人群 */
  suitableFor: string[];
  /** 不适合人群 / 需要注意 */
  cautions: string[];
  /** 消费者视角排名说明 */
  rankingReason: string;
  /** 六大维度评价 */
  dimensions: BrandEvaluationDimension[];
  /** 套餐列表 */
  plans: BrandPlan[];
  /** 品牌简介 */
  summary: string;
  /** 重点推荐套餐说明 */
  featuredPlanNote?: string;
  /** 关联测评文章 slug */
  reviewSlug: string;
}

export interface CalculatedPlan extends BrandPlan {
  discountedPrice: number;
  savedAmount: number;
  couponMessage: string;
  /** 每GB参考成本（仅对有明确计费周期与总流量的套餐计算） */
  pricePerGBOriginal: number | null;
  pricePerGBDiscounted: number | null;
  perGBUnitNote: string;
}
