# TIMULU.BLOG 全站内链与主题集群审计报告（content-link-audit.md）

> **审计时间**：2026-12-22
> **审计范围**：生产构建 `dist/` 全部 48 个静态页面（含首页、排行榜、11 家品牌档案、11 篇品牌测评、15 篇关键词支柱长文、对比工具、优惠码中心、FAQ、关于与搜索页）。

---

## 1. 审计总览

| 指标 | 核验结果 | 说明 |
|---|---:|---|
| 全站静态 HTML 页面总数 | 48 页 | 含 47 个可索引页面 + 1 个 `404.html` |
| 全站有效内部链接总数 | 2,573 条 | 覆盖顶部导航、面包屑、正文上下文互链、相邻排名导航与页脚 |
| 死链 / 404 内链数 | **0 条** | `scripts/audit-links.mjs` 自动扫描 100% 通过 |
| 孤岛页面（0 入链页面） | **0 页** | 所有 47 个正式页面均存在有效站内入链 |
| 商业推广外链核验 | 77 处 | 100% 带有 `rel="nofollow sponsored noopener"` 与新标签页打开 |

---

## 2. 主题集群内链拓扑架构

TIMULU.BLOG 采用“枢纽页（Hub）↔ 品牌档案（Dossier）↔ 深度测评（Review）↔ 工具（Comparator/Coupons）↔ 支柱长文（Pillar Guides）”五层上下文互链架构，避免机械堆砌页尾相同链接：

1. **首页（`/`）**：
   - 首屏与总榜直连 `/rankings/`、`/compare/`、`/coupons/` 以及全部 11 家 `/airports/[slug]/` 和 `/reviews/[slug]-review/`。
   - 知识集群区与 OS 矩阵直连 6 篇精选支柱长文与 5 大操作系统客户端教程。
2. **年度排行榜（`/rankings/`）与品牌库（`/airports/`）**：
   - 动态读取 11 家品牌数据库，双向连接对应品牌档案页与深度测评页。
3. **11 家品牌档案页（`/airports/[slug]/`）**：
   - 每个档案页连接自身独立深度测评（`/reviews/[slug]-review/`）、价格对比工具（`/compare/`）、相邻排名品牌档案（`prev` / `next`）。
4. **11 篇品牌深度测评（`/reviews/[slug]-review/`）**：
   - 正文根据讨论语境自然引用 `/airports/[slug]/`、`/compare/`、`/coupons/`、IEPL 专线专题（`/guides/airport-lines-iepl-iplc-bgp/`）、AI 专题（`/guides/ai-airport-chatgpt-claude-gemini/`）、性价比专题（`/guides/budget-airport-pricing/`）及相邻品牌测评。
5. **15 篇关键词支柱长文（`/guides/[slug]/`）**：
   - 通过 `relatedGuides` 配置主题内紧密互链（如线路 ↔ IP ↔ 协议 ↔ 流媒体；AI ↔ 原生 IP ↔ 排错；Clash ↔ Windows/macOS/iOS/Android/Linux）。
   - 右侧侧边栏提供直达 `/rankings/`、`/compare/`、`/coupons/` 的转化入口。
6. **FAQ 百科（`/faq/`）**：
   - 每条长尾问答均精准链接至对应的万字长文或交互工具（如流量倍率 → 套餐定价专题；优惠码 → 优惠码中心；晚高峰卡顿 → 排错手册）。
