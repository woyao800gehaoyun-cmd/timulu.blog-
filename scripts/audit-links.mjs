import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const htmls = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) htmls.push(p);
  }
}

walk(dist);

const existingRoutes = new Set(
  htmls.map((f) => {
    const rel = path.relative(dist, f).replace(/\\/g, '/');
    if (rel === 'index.html') return '/';
    if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -10);
    return '/' + rel;
  })
);
existingRoutes.add('/rss.xml');
existingRoutes.add('/sitemap-index.xml');

let totalInternal = 0;
const broken = [];
const inboundCount = new Map();

for (const f of htmls) {
  const rel = path.relative(dist, f).replace(/\\/g, '/');
  const html = fs
    .readFileSync(f, 'utf8')
    .replace(/<script[\s\S]*?<\/script>/gi, '');
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = m[1];
    if (
      target.startsWith('/pagefind/') ||
      target.startsWith('/favicon') ||
      target.startsWith('/og-') ||
      target.startsWith('/_astro/')
    ) {
      continue;
    }
    totalInternal++;
    const norm =
      target.endsWith('/') || target.includes('.') ? target : target + '/';
    if (!existingRoutes.has(norm)) {
      broken.push({ from: rel, to: target });
    } else {
      inboundCount.set(norm, (inboundCount.get(norm) || 0) + 1);
    }
  }
}

const orphans = [...existingRoutes].filter(
  (r) => r !== '/404.html' && !inboundCount.has(r)
);

console.log(`TOTAL_INTERNAL_LINKS: ${totalInternal}`);
console.log(`BROKEN_LINKS: ${broken.length}`);
console.log(`ORPHAN_PAGES: ${orphans.length}`);

// Check external links, zero airpoty leaks, IndexNow file & sitemap URL count
const extUrls = new Set();
let airpotyHits = 0;
for (const f of htmls) {
  const html = fs
    .readFileSync(f, 'utf8')
    .replace(/<script[\s\S]*?<\/script>/gi, '');
  if (html.includes('airpoty.co')) airpotyHits++;
  for (const m of html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>/gi)) {
    extUrls.add(m[1]);
  }
}

const s0Path = path.join(dist, 'sitemap-0.xml');
const s0 = fs.existsSync(s0Path) ? fs.readFileSync(s0Path, 'utf8') : '';
const sitemapUrls = [...s0.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const indexNowExists = fs.existsSync(
  path.join(dist, '00b1968d2afb43658502b719da69d43a.txt')
);

console.log(`AIRPOTY_REFS: ${airpotyHits}`);
console.log(`INDEXNOW_FILE_EXISTS: ${indexNowExists}`);
console.log(`SITEMAP_URL_COUNT: ${sitemapUrls.length}`);
console.log(`UNIQUE_EXTERNAL_LINKS (${extUrls.size}):`);
for (const u of [...extUrls].sort()) {
  console.log(`  - ${u}`);
}

if (broken.length > 0 || airpotyHits > 0 || !indexNowExists) {
  if (broken.length > 0) console.log('BROKEN_LIST:', JSON.stringify(broken, null, 2));
  process.exit(1);
}
if (orphans.length > 0) {
  console.log('ORPHAN_LIST:', orphans);
}
