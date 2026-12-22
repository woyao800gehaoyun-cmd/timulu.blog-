import type { BrandPlan, BrandRecord, CalculatedPlan } from './types';

export const SMALL_ANNUAL_PACK_NOTICE =
  '此套餐已享受专项优惠，不参与优惠码折上折活动。';

export const DISCOUNT_PRICE_DISCLAIMER =
  '优惠后价格为按提供的优惠规则计算的参考价格，实际结算以服务商支付页面为准。';

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCNY(value: number): string {
  return `¥${round2(value).toFixed(2)}`;
}

export function formatOriginalCNY(value: number): string {
  return Number.isInteger(value) ? `¥${value}` : `¥${round2(value).toFixed(2)}`;
}

export function getBillingCycleLabel(cycle: BrandPlan['billingCycle']): string {
  switch (cycle) {
    case 'monthly':
      return '月付套餐';
    case 'annual':
      return '年付套餐';
    case 'annual_small_pack':
      return '年付小包';
    case 'onetime':
      return '不限时流量';
  }
}

export function calculatePlanPricing(
  plan: BrandPlan,
  discountRate = 0.8
): CalculatedPlan {
  const isSmallAnnual = plan.billingCycle === 'annual_small_pack';
  const eligible = !isSmallAnnual && plan.couponEligible;

  const discountedPrice = eligible
    ? round2(plan.originalPrice * discountRate)
    : round2(plan.originalPrice);

  const savedAmount = eligible
    ? round2(plan.originalPrice - discountedPrice)
    : 0;

  let couponMessage = '';
  if (isSmallAnnual || !plan.couponEligible) {
    couponMessage = SMALL_ANNUAL_PACK_NOTICE;
  } else if (plan.billingCycle === 'annual') {
    couponMessage = '年付优惠价基础上支持叠加8折优惠码（年付价 × 0.8）。';
  } else if (plan.billingCycle === 'onetime') {
    couponMessage = '按普通套餐规则享受8折优惠（原价 × 0.8）。';
  } else {
    couponMessage = '适用8折优惠码（原套餐价格 × 0.8）。';
  }

  let pricePerGBOriginal: number | null = null;
  let pricePerGBDiscounted: number | null = null;
  let perGBUnitNote = '';

  if (plan.trafficGB > 0) {
    if (plan.billingCycle === 'monthly') {
      pricePerGBOriginal = round2(plan.originalPrice / plan.trafficGB);
      pricePerGBDiscounted = round2(discountedPrice / plan.trafficGB);
      perGBUnitNote = '按单月可用流量折算（元/GB）';
    } else if (
      plan.billingCycle === 'annual' ||
      plan.billingCycle === 'annual_small_pack'
    ) {
      // 年付每月重置流量按12个月总额折算，并明确提示按月重置不可结转
      const annualTotalGB = plan.monthlyReset
        ? plan.trafficGB * 12
        : plan.trafficGB;
      pricePerGBOriginal = round2(plan.originalPrice / annualTotalGB);
      pricePerGBDiscounted = round2(discountedPrice / annualTotalGB);
      perGBUnitNote = plan.monthlyReset
        ? `按12个月总额（${annualTotalGB}GB，每月重置不结转）折算`
        : '按年度总流量折算（元/GB）';
    } else if (plan.billingCycle === 'onetime') {
      pricePerGBOriginal = round2(plan.originalPrice / plan.trafficGB);
      pricePerGBDiscounted = round2(discountedPrice / plan.trafficGB);
      perGBUnitNote = '不限时一次性总流量折算（与月付周期不可直接混比）';
    }
  }

  return {
    ...plan,
    discountedPrice,
    savedAmount,
    couponMessage,
    pricePerGBOriginal,
    pricePerGBDiscounted,
    perGBUnitNote,
  };
}

export function getBrandCalculatedPlans(brand: BrandRecord): CalculatedPlan[] {
  return brand.plans.map((p) => calculatePlanPricing(p, brand.discountRate));
}

export function getLowestMonthlyPlan(brand: BrandRecord): CalculatedPlan | null {
  const monthly = getBrandCalculatedPlans(brand)
    .filter((p) => p.billingCycle === 'monthly')
    .sort((a, b) => a.discountedPrice - b.discountedPrice);
  return monthly[0] ?? null;
}

export function getAnnualPlans(brand: BrandRecord): CalculatedPlan[] {
  return getBrandCalculatedPlans(brand).filter(
    (p) =>
      p.billingCycle === 'annual' || p.billingCycle === 'annual_small_pack'
  );
}

export function getOnetimePlans(brand: BrandRecord): CalculatedPlan[] {
  return getBrandCalculatedPlans(brand).filter(
    (p) => p.billingCycle === 'onetime'
  );
}
