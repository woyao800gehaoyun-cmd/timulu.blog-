import fs from 'node:fs';
import path from 'node:path';

/**
 * IndexNow 提交脚本（用于 Bing / Yandex 通知新页面更新）
 * 默认读取 public/ 下托管的公开验证密钥，也可通过 INDEXNOW_KEY 环境变量覆盖。
 * 注意：HTTP 200/202 仅代表 IndexNow 接口已接收提交请求，不等同于搜索引擎保证收录。
 */

const HOST = 'timulu.blog';
const DEFAULT_PUBLIC_KEY = '00b1968d2afb43658502b719da69d43a';
const KEY = process.env.INDEXNOW_KEY || DEFAULT_PUBLIC_KEY;
const SITEMAP_PATH = path.join(process.cwd(), 'dist', 'sitemap-0.xml');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('dist/sitemap-0.xml not found. Run `npm run build` first.');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (urlList.length === 0) {
  console.error('No URLs found in sitemap-0.xml.');
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: `https://${HOST}/${KEY}.txt`,
  urlList,
};

console.log(`Submitting ${urlList.length} URLs to IndexNow (api.indexnow.org)...`);

try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  console.log(`IndexNow HTTP Status: ${res.status}`);
  if (res.ok) {
    console.log('Submission accepted by IndexNow endpoint (note: acceptance does not guarantee immediate indexing).');
  } else {
    const txt = await res.text();
    console.error(`IndexNow submission returned non-OK (${res.status}): ${txt}`);
    process.exit(1);
  }
} catch (err) {
  console.error(`IndexNow request failed or timed out: ${err.message}`);
  process.exit(1);
}
