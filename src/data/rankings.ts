import type { BrandRecord } from './types';

const brandModules = import.meta.glob('./brands/*.json', { eager: true });

function loadAllBrands(): BrandRecord[] {
  const list: BrandRecord[] = [];
  for (const mod of Object.values(brandModules)) {
    const data = (mod as { default?: BrandRecord }).default ?? (mod as BrandRecord);
    if (data && data.slug) {
      list.push(data);
    }
  }
  return list.sort((a, b) => a.rank - b.rank);
}

export const ALL_BRANDS: BrandRecord[] = loadAllBrands();

export function getActiveBrands(): BrandRecord[] {
  return ALL_BRANDS.filter((b) => b.status === 'active').sort(
    (a, b) => a.rank - b.rank
  );
}

export function getArchivedBrands(): BrandRecord[] {
  return ALL_BRANDS.filter((b) => b.status === 'archived').sort(
    (a, b) => a.rank - b.rank
  );
}

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return ALL_BRANDS.find((b) => b.slug === slug);
}

export function getBrandCount(): number {
  return getActiveBrands().length;
}

export function getIEPLBrands(): BrandRecord[] {
  return getActiveBrands().filter((b) => b.isIEPL);
}

export function getNeighborBrands(rank: number): {
  prev: BrandRecord | null;
  next: BrandRecord | null;
} {
  const active = getActiveBrands();
  const idx = active.findIndex((b) => b.rank === rank);
  return {
    prev: idx > 0 ? active[idx - 1] : null,
    next: idx >= 0 && idx < active.length - 1 ? active[idx + 1] : null,
  };
}
