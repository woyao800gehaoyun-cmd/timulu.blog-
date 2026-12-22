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
if (broken.length > 0) {
  console.log('BROKEN_LIST:', JSON.stringify(broken, null, 2));
  process.exit(1);
}
if (orphans.length > 0) {
  console.log('ORPHAN_LIST:', orphans);
}
