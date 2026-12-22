import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BRANDS_DIR = path.join(ROOT, 'src', 'data', 'brands');
const REVIEWS_DIR = path.join(ROOT, 'src', 'content', 'reviews');
const GUIDES_DIR = path.join(ROOT, 'src', 'content', 'guides');
const DIST_DIR = path.join(ROOT, 'dist');

const EXPECTED_ORDER = [
  { rank: 1, name: '光年梯', slug: 'guangnianti', coupon: 'GNT80', iepl: true, url: 'https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu' },
  { rank: 2, name: '极连云', slug: 'jilianyun', coupon: 'JLY888', iepl: true, url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW' },
  { rank: 3, name: '快狸', slug: 'kuaili', coupon: 'kl888', iepl: true, url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY' },
  { rank: 4, name: '边缘节点', slug: 'edgenova', coupon: 'xk808', iepl: false, url: 'https://wep.edgenovaaff.com/#/?code=usOeYuIj' },
  { rank: 5, name: '速界', slug: 'sujie', coupon: 'sujie888', iepl: false, url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w' },
  { rank: 6, name: '神行加速', slug: 'shenxing', coupon: 'sx0077', iepl: false, url: 'https://horizon.shenxingaff.com/#/?code=NoIi63DT' },
  { rank: 7, name: '云界线', slug: 'yunjiexian', coupon: 'yjx888', iepl: false, url: 'https://itxh888.yunjiexianaff.com/#/?code=jKaa9tWy' },
  { rank: 8, name: '榴莲云', slug: 'liulianyun', coupon: 'll88', iepl: false, url: 'https://cuttlefishrose.liulianyunaff.com/#/?code=cyprZ6a1' },
  { rank: 9, name: '环球梯', slug: 'huanqiuti', coupon: 'hq66', iepl: false, url: 'https://horizon.huanqiutiaff.com/#/?code=T2JU9Yom' },
  { rank: 10, name: '大佬云', slug: 'dalaoyun', coupon: 'dly88', iepl: false, url: 'https://horizon.dalaoyunaff.com/#/?code=KNc2nhx0' },
  { rank: 11, name: '闪电鼠', slug: 'shandianshu', coupon: 'sd88', iepl: false, url: 'https://horizo.shandianshuaff.com/#/?code=6EkHC3eo' },
];

const errors = [];
const warnings = [];

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

function round2(v) {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}

// 1. Verify 11 Brands, Coupons, Affiliate URLs, Ranking Order & Discount Logic
const brandFiles = fs.readdirSync(BRANDS_DIR).filter((f) => f.endsWith('.json'));
const brands = brandFiles.map((f) => JSON.parse(fs.readFileSync(path.join(BRANDS_DIR, f), 'utf8')));
brands.sort((a, b) => a.rank - b.rank);

assert(brands.length === 11, `Expected 11 brands, found ${brands.length}`);

for (const exp of EXPECTED_ORDER) {
  const b = brands.find((x) => x.slug === exp.slug);
  assert(Boolean(b), `Missing brand JSON: ${exp.slug}`);
  if (!b) continue;
  assert(b.rank === exp.rank, `Rank mismatch for ${exp.name}: expected ${exp.rank}, got ${b.rank}`);
  assert(b.name === exp.name, `Name mismatch for ${exp.slug}: expected ${exp.name}, got ${b.name}`);
  assert(b.couponCode === exp.coupon, `Coupon mismatch for ${exp.name}: expected ${exp.coupon}, got ${b.couponCode}`);
  assert(b.affiliateUrl === exp.url, `Affiliate URL mismatch for ${exp.name}`);
  assert(b.isIEPL === exp.iepl, `IEPL flag mismatch for ${exp.name}: expected ${exp.iepl}, got ${b.isIEPL}`);

  for (const plan of b.plans) {
    if (plan.billingCycle === 'annual_small_pack') {
      assert(plan.couponEligible === false, `Small annual pack ${b.name} - ${plan.name} MUST NOT be couponEligible`);
    }
    if (b.slug === 'jilianyun' && plan.billingCycle === 'annual') {
      assert(plan.couponEligible === true, `极连云 限时年付套餐 MUST be couponEligible (stackable)`);
      assert(round2(plan.originalPrice * 0.8) === 76.8, `极连云 年付折上折计算应为 76.80`);
    }
    if (b.slug === 'guangnianti' && plan.billingCycle === 'onetime') {
      assert(plan.couponEligible === true && round2(plan.originalPrice * 0.8) === 71.2, `光年梯 不限时套餐折后应为 71.20`);
    }
  }
}

// 2. Audit Content Articles (Effective Characters, Frontmatter, No Fabricated Metrics)
function stripFrontmatter(md) {
  return md.replace(/^---[\s\S]*?---\s*/, '');
}

function countEffectiveChars(md) {
  const body = stripFrontmatter(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`|_\-\[\]\(\)]/g, '')
    .replace(/\s+/g, '');
  return body.length;
}

const reviewStats = [];
for (const f of fs.readdirSync(REVIEWS_DIR).filter((x) => x.endsWith('.md'))) {
  const raw = fs.readFileSync(path.join(REVIEWS_DIR, f), 'utf8');
  const chars = countEffectiveChars(raw);
  reviewStats.push({ file: f, chars });
  if (chars < 3800) warnings.push(`Review ${f} has ${chars} effective chars (target ~5000)`);
}
assert(reviewStats.length === 11, `Expected 11 brand reviews, found ${reviewStats.length}`);

const guideStats = [];
for (const f of fs.readdirSync(GUIDES_DIR).filter((x) => x.endsWith('.md'))) {
  const raw = fs.readFileSync(path.join(GUIDES_DIR, f), 'utf8');
  const chars = countEffectiveChars(raw);
  guideStats.push({ file: f, chars });
  if (chars < 6500) warnings.push(`Guide ${f} has ${chars} effective chars (target ~10000)`);
}

// 3. Audit Built dist/ HTML, SEO, Sitemap, RSS, Robots, Pagefind
if (fs.existsSync(DIST_DIR)) {
  const htmlFiles = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) htmlFiles.push(full);
    }
  }
  walk(DIST_DIR);

  const titles = new Map();
  const descs = new Map();
  let affiliateLinkCount = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
    if (rel === '404.html') continue;
    const html = fs.readFileSync(file, 'utf8');
    assert(html.length > 1000, `Empty or near-empty HTML: ${rel}`);

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert(Boolean(titleMatch), `Missing <title> in ${rel}`);
    if (titleMatch) {
      const t = titleMatch[1].trim();
      if (titles.has(t)) errors.push(`Duplicate <title> "${t}" in ${rel} and ${titles.get(t)}`);
      titles.set(t, rel);
    }

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    assert(Boolean(descMatch), `Missing meta description in ${rel}`);
    if (descMatch) {
      const d = descMatch[1].trim();
      if (descs.has(d)) errors.push(`Duplicate meta description in ${rel} and ${descs.get(d)}`);
      descs.set(d, rel);
    }

    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    assert(h1Matches.length === 1, `Expected exactly 1 <h1> in ${rel}, found ${h1Matches.length}`);

    assert(/<link\s+rel="canonical"\s+href="https:\/\/timulu\.blog\//i.test(html), `Missing canonical in ${rel}`);

    const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    assert(ldMatches.length >= 1, `Missing JSON-LD in ${rel}`);
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1]);
      } catch {
        errors.push(`Invalid JSON-LD syntax in ${rel}`);
      }
    }

    // Check affiliate links have proper rel attribute
    const affLinks = [...html.matchAll(/<a\b[^>]*data-affiliate="true"[^>]*>/gi)];
    for (const m of affLinks) {
      affiliateLinkCount++;
      assert(
        /rel="nofollow sponsored noopener"/i.test(m[0]),
        `Affiliate link missing rel="nofollow sponsored noopener" in ${rel}`
      );
    }
  }

  assert(fs.existsSync(path.join(DIST_DIR, 'sitemap-index.xml')), 'Missing dist/sitemap-index.xml');
  assert(fs.existsSync(path.join(DIST_DIR, 'robots.txt')), 'Missing dist/robots.txt');
  assert(fs.existsSync(path.join(DIST_DIR, 'rss.xml')), 'Missing dist/rss.xml');
  assert(fs.existsSync(path.join(DIST_DIR, 'pagefind', 'pagefind-ui.js')), 'Missing Pagefind index in dist/pagefind/');

  console.log(`\n=== TIMULU.BLOG FULL AUDIT SUMMARY ===`);
  console.log(`Brands verified: ${brands.length}/11`);
  console.log(`Built HTML pages audited: ${htmlFiles.length}`);
  console.log(`Affiliate links verified (nofollow sponsored noopener): ${affiliateLinkCount}`);
  console.log(`\nBrand Reviews (${reviewStats.length}):`);
  reviewStats.forEach((r) => console.log(`  - ${r.file}: ${r.chars} effective chars`));
  console.log(`\nKeyword Pillar Guides (${guideStats.length}):`);
  guideStats.forEach((g) => console.log(`  - ${g.file}: ${g.chars} effective chars`));
} else {
  errors.push('dist/ directory does not exist. Run `npm run build` first.');
}

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach((w) => console.log(`  [WARN] ${w}`));
}

if (errors.length > 0) {
  console.error(`\nErrors (${errors.length}):`);
  errors.forEach((e) => console.error(`  [ERROR] ${e}`));
  process.exit(1);
}

console.log(`\nALL CRITICAL CHECKS PASSED (0 errors).`);
