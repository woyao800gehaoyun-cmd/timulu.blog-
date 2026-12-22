---
title: "Clash 订阅地址怎么使用与分流实战全指南：从 Clash for Windows 替代到 Mihomo 规则进阶"
seoTitle: "Clash订阅地址怎么使用？Clash Meta/Mihomo全平台导入、Rule规则模式与策略组分流指南 | TIMULU"
description: "全面讲解 Clash 生态现状与 Clash for Windows 替代方案，手把手演示 Clash 订阅地址导入、Rule/Global/Direct 模式区别、策略组选型、Mihomo 自定义规则与 Fake-IP DNS 调教，适合全平台桌面与进阶用户。"
category: "客户端教程"
layoutStyle: "tutorial"
osTag: "全平台 Clash"
publishedAt: "2026-12-22"
updatedAt: "2026-12-22"
primaryKeyword: "Clash订阅地址怎么使用"
keywords:
  - "Clash订阅地址怎么使用"
  - "Clash Windows机场"
  - "Clash for Windows替代"
  - "Clash Meta / Mihomo"
  - "Clash订阅导入"
  - "规则模式Rule/Global/Direct"
  - "策略组与分流实战"
relatedGuides:
  - "windows-clients-clash-v2rayn"
  - "macos-clients-clash-stash-singbox"
  - "ai-airport-chatgpt-claude-gemini"
  - "network-troubleshooting-handbook"
featured: true
faqs:
  - question: "Clash for Windows 停更后，现在最推荐用哪款客户端作为替代？"
    answer: "在 Windows 与 macOS 上，目前最主流且开源活跃的替代品是 Clash Verge Rev（基于 Rust + Tauri 与 Mihomo 内核）和 Mihomo Party；macOS 商业原生用户也可以考虑 Stash；Android 端对应 Clash Meta for Android 或 FlClash。切记不要在搜索引擎里下载来路不明的“Clash for Windows 官网最新版”，这类站点绝大多数是二次打包投毒的山寨站。"
  - question: "Clash 订阅地址直接复制到浏览器打开是一堆乱码，这正常吗？"
    answer: "完全正常。机场后台提供的订阅链接本质上是一个返回 YAML 配置文件或 Base64 编码节点列表的 URL。它不是用来在浏览器里阅读的，而是要复制链接后粘贴进 Clash Verge Rev、Stash 等客户端的“订阅 / Profiles”导入框里，由客户端自动拉取并解析成节点与规则。"
  - question: "Rule（规则）、Global（全局）和 Direct（直连）三种模式平时应该选哪一个？"
    answer: "日常使用 99% 的时间都应该选 Rule（规则模式），让国内网站和局域网直连、海外与 AI 服务走对应节点，兼顾速度、稳定和省流量。Global（全局模式）只适合临时排错（例如验证某个网站是不是因为规则漏配才打不开）或特殊需要所有流量走同一海外出口的场景；Direct（直连模式）则用于临时放行全部流量直连本地网络，而不必关闭整个客户端。"
  - question: "策略组里的 url-test（自动测速）和 fallback（故障转移）有什么区别？"
    answer: "url-test 会定时向测试 URL 发起请求，并自动切换到当前延迟最低的节点，缺点是如果两个节点延迟接近，会频繁来回切换导致 AI 或网银掉线；fallback 则是按列表顺序固定使用第一个可用节点，只有当它彻底连不通时才自动切到第二个，对需要 IP 稳定的办公和 AI 场景更友好。"
  - question: "为什么导入机场订阅时报错 YAML 语法错误或 Failed to fetch？"
    answer: "常见原因有三类：第一，机场提供的通用订阅默认返回 Base64（V2Ray 格式）而不是 Clash YAML，需要在机场后台明确点击“复制 Clash 订阅”；第二，机场订阅域名在国内网络下被 DNS 污染或阻断，导致初次拉取失败，可尝试更换本地 DNS 或联系服务商获取最新防封订阅域名；第三，老旧客户端（基于已停更的旧 Clash 内核）不识别 Hysteria2、VLESS Reality 等新协议字段，升级到 Mihomo 内核客户端即可解决。"
  - question: "开了 Clash 的 Fake-IP 模式后，为什么公司内网域名、NAS 或部分游戏连不上？"
    answer: "Fake-IP 会给域名先返回一个 198.18.0.x 段的虚拟保留 IP 以加速分流，但部分依赖真实局域网 IP 解析的软件（如内网域控、NAS 挂载、游戏反作弊、微信通话、STUN/P2P）会因为拿到假 IP 而无法建立直连。把这些域名或后缀加入配置的 dns.fake-ip-filter 白名单，即可恢复正常。"
---

如果你刚买完机场，后台弹出来一串 `https://xxx.com/api/v1/client/subscribe?token=...` 的链接，心里多半会冒出一连串问号：

这串链接到底粘贴到哪？网上搜到的 Clash for Windows 怎么有十几个长得一模一样的“官网”？导入之后里面的 `Rule`、`Global`、`Direct` 到底有什么区别？为什么明明开了代理，国内软件变慢了，或者 Claude 和 ChatGPT 还是提示地区不支持？

这篇教程把全平台 Clash 体系从头到尾拆开讲透。不管你是刚接触代理的新手，还是以前用惯了 Clash for Windows、现在想平滑迁移到 **Mihomo（Clash Meta）** 生态的老玩家，跟着这篇文章走一遍，你不仅能顺利完成 Clash 订阅导入，还能真正掌握策略组调度、自定义规则覆写和 DNS 分流的底层逻辑。

---

## 一、先理清生态现状：为什么别再找 Clash for Windows，Mihomo 到底是什么？

在动手装软件之前，先把圈子里最容易让人踩坑的历史背景说清楚，能帮你直接避开 90% 的木马和协议不兼容问题。

### 1.1 Clash for Windows 已成为历史，山寨官网是重灾区

早年几乎所有教程都在教人装 **Clash for Windows（简称 CFW）**。但随着原 Clash 内核与 CFW 作者在 2023 年底正式停更归档，这款软件已经彻底停止了安全维护和协议更新。

带来的两个直接后果是：
1. **协议跟不上时代**：现在大量机场已经全面部署了 `VLESS + Reality`、`Hysteria2`、`TUIC v5`、`AnyTLS` 等新一代抗封锁传输协议。老版 CFW 根本不认识这些配置字段，导入新机场订阅直接报错无法启动。
2. **搜索引擎里充斥投毒假站**：你现在去搜索引擎搜“Clash for Windows 官网下载”，排在前面的大量中文网站都不是官方站点，而是夹带窃密木马或篡改配置的二次打包安装包。

### 1.2 认识真正的现代核心：Clash Meta / Mihomo

旧版 Clash 停更之后，开源社区将此前分支出来的增强内核 **Clash.Meta** 正式更名为 **Mihomo** 并持续高频迭代。你可以把它理解成“完全向后兼容 Clash 配置文件格式，同时原生支持现代新协议、更强规则引擎和更好性能的下一代内核”。

目前你在主流桌面端和移动端看到的优秀 Clash 替代客户端，底层几乎全部驱动着 **Mihomo 内核**：

| 平台 | 主流推荐替代客户端 | 底层内核 | 特点与适用人群 |
| --- | --- | --- | --- |
| **Windows** | **Clash Verge Rev** / Mihomo Party | Mihomo | 开源活跃、Rust + Tauri 架构、内存占用低、支持一键安装 Service Mode 与 TUN 模式（详见 [Windows 客户端指南](/guides/windows-clients-clash-v2rayn/)） |
| **macOS** | **Clash Verge Rev** / **Stash** / Mihomo Party | Mihomo（Stash 为自研兼容引擎） | Clash Verge Rev 免费开源；Stash 为付费原生 SwiftUI 应用，支持 iCloud 多端同步与脚本（详见 [macOS 客户端指南](/guides/macos-clients-clash-stash-singbox/)） |
| **Android** | **Clash Meta for Android** / **FlClash** | Mihomo | 开源稳定，FlClash 采用 Flutter 跨平台架构，一套逻辑通吃全端 |
| **iOS** | **Stash** / Shadowrocket | 兼容 Clash YAML | Stash 对 Clash 配置与覆写支持最完整；Shadowrocket（小火箭）最普及轻量 |

一句话总结选型：**认准开源项目官方 GitHub Releases 或 App Store 正版渠道，远离任何搜索引擎里的“中文破解/绿色高速下载站”。**

---

## 二、Clash 订阅地址怎么使用？标准导入流程与 4 个常见报错

无论你用的是 Clash Verge Rev、Mihomo Party 还是 Stash，**Clash 订阅导入的核心步骤在全平台完全一致**。下面以目前覆盖面最广的 Clash Verge Rev 为例走一遍标准流程。

### 2.1 第一步：在机场后台获取正确的 Clash 订阅链接

登录你购买的机场服务商后台（例如本站推荐榜中的 [光年梯](/airports/guangnianti/)、[极连云](/airports/jilianyun/) 等支持标准多端订阅的服务商，也可以先在 [年度机场推荐榜](/rankings/) 或 [横向对比工具](/compare/) 中了解各家套餐与线路定位），在仪表盘找到 **“一键订阅”** 或 **“复制订阅地址”** 按钮。

这里有一个新手极易踩的坑：
- 有些机场的后台区分 **“复制通用订阅”** 和 **“复制 Clash 订阅”**；
- 有些机场则共用同一个链接，但依靠客户端请求时的 `User-Agent`（如 `clash-verge/v2.x` 或 `ClashMeta`）来自动判断返回 YAML 还是 Base64。
- **操作原则**：如果后台有明确标注“Clash / Mihomo 订阅”的按钮，优先复制那一个；如果只有一个通用按钮，直接复制它并在 Clash Verge Rev 里导入即可（客户端会自动带上正确的 UA）。

### 2.2 第二步：导入订阅到客户端

1. 打开客户端，点击左侧导航栏的 **「订阅（Profiles）」**。
2. 在顶部的 URL 输入框中，粘贴刚刚复制的订阅链接（注意检查首尾不要多复制出空格或中文说明文字）。
3. 点击右侧的 **「导入（Import）」** 按钮。
4. 导入成功后，下方会出现一张新的订阅卡片，显示套餐名称、剩余流量和到期时间。**务必用鼠标单击选中这张卡片**（出现高亮边框或勾选状态），让它成为当前生效配置。

> **为什么我不建议优先用“一键导入（`clash://install-config`）”？**
> 浏览器里点一键导入虽然少了一次复制粘贴，但经常会因为系统未正确注册 `clash://` 协议关联、或者电脑同时装了多个 Clash 客户端导致拉起错误程序。**直接复制订阅 URL -> 粘贴进客户端导入框**，是全平台最稳、最不容易出玄学问题的标准操作。

### 2.3 第三步：配置自动更新与开启代理

右键刚刚导入的订阅卡片 -> 选择 **「编辑信息（Edit Info）」**：
- **更新间隔（Update Interval）**：建议设为 `720`（12 小时）或 `1440`（24 小时）分钟。机场节点 IP 和端口偶尔会维护变动，开启定时自动更新可以避免某天突然大面积红叉；但也不要设成 10 分钟一次，频繁拉取订阅可能触发机场防火墙的速率限制。
- **开启代理**：切到左侧 **「设置（Settings）」**，打开 **「系统代理（System Proxy）」** 开关；如果需要让终端命令行、游戏或桌面客户端全部走分流，则安装服务模式后打开 **「TUN 模式」**。

### 2.4 订阅导入失败？4 种报错一分钟定位

1. **报错 `Failed to fetch` / `connection reset` / 超时**：
   你的本地宽带直接访问机场的订阅域名被阻断或 DNS 污染了。解决办法：一是去机场官方公告群或最新防封域名页重新复制订阅链接；二是如果你手里已经有另一条备用线路（所以老手常备一个不限时小包机场当备用），先连上备用节点，在客户端勾选“通过代理更新订阅”即可瞬间拉取成功。
2. **报错 `YAML syntax error` 或 `invalid config`**：
   说明服务器返回的不是合法 YAML，很可能是返回了 Base64 文本（V2Ray 格式），或者是机场官网的 HTML 错误页（例如套餐已到期、订阅 Token 已重置导致返回了 403/404 网页）。可以把链接粘贴到浏览器里看一眼：如果显示的是网页登录框或报错提示，说明链接本身已失效，去后台重置订阅链接即可。
3. **报错 `unsupported proxy type: hysteria2` 或 `vless`**：
   说明你还在使用已经停更的老旧 Clash 内核。立刻卸载旧版，换成基于 Mihomo 内核的 Clash Verge Rev 或 Mihomo Party。
4. **能导入，但节点列表里只有“官网地址 / 剩余流量”，没有真正节点**：
   通常是套餐尚未激活、流量已耗尽，或者客户端 UA 被机场后端错误识别。在订阅编辑信息里把 User-Agent 显式改为 `clash.meta` 或 `mihomo` 后刷新即可。

### 2.5 关于第三方“在线订阅转换”的安全提醒

如果你用的某个机场只给 V2Ray/SS 通用链接，不支持直接输出 Clash YAML，网上有很多“在线订阅转换”工具。使用前请记住一条安全红线：**你的订阅链接里包含你的账号凭证（Token），把订阅链接交给来路不明的陌生第三方在线转换网站，相当于把自己的节点和流量密钥明文交给了对方。**

尽量优先选择原生提供标准 Clash / Mihomo 订阅的服务商；如果确实需要转换，优先使用机场官方自带的转换入口，或使用开源的 `subconverter` / `sub-store` 在本地或自己掌控的服务器上运行。

---

## 三、核心模式彻底搞懂：Rule（规则）、Global（全局）、Direct（直连）怎么选？

在客户端的「代理（Proxies）」页面顶部，永远有三个大按钮：**规则（Rule）**、**全局（Global）**、**直连（Direct）**。很多人用了一年代理，这三个模式还是稀里糊涂乱切，结果要么刷淘宝慢如蜗牛，要么流量莫名其妙一天跑掉几十 GB。

我们把三种模式的真实流量走向画出来，你一眼就明白：

### 3.1 Rule（规则模式）—— 日常 99% 场景的唯一正确选择

在 `Rule` 模式下，你的每一个网络请求都会先经过 Clash 的规则引擎逐条比对：
- 访问微信、淘宝、B 站、银行网银、公司内网、国内网盘 -> 命中 `DIRECT`（直连），直接走本地宽带，不消耗机场一丁点流量，延迟也是本地最低延迟；
- 访问 Google、YouTube、GitHub -> 命中通用代理组，走你选定的高速节点；
- 访问 ChatGPT、Claude、Gemini -> 命中 AI 专用组，精准走干净的日本/新加坡/美国节点（详细配置见 [AI 机场推荐与实战配置指南](/guides/ai-airport-chatgpt-claude-gemini/)）；
- 命中广告拦截或恶意域名规则 -> `REJECT`（直接丢弃拦截）。

### 3.2 Global（全局模式）—— 只用于临时排错与特定需求

在 `Global` 模式下，Clash **完全忽略配置文件里的所有分流规则**，把除了局域网保留段之外的**几乎所有流量**全部强制塞进名为 `GLOBAL` 的策略组（你必须在 `GLOBAL` 组里手动选一个具体节点，如果 `GLOBAL` 里默认选了 `DIRECT`，那开了全局也等于没开）。

- **什么时候该用 Global？**
  1. **排错验证**：某个小众海外网站死活打不开，你怀疑是机场规则库漏掉了它的域名、把它误判成直连了。这时临时切到 `Global`，如果立刻打开了，就 100% 证实是规则遗漏，记下域名加进自定义规则再切回 `Rule` 即可。
  2. **临时海外全环境测试**：例如测试海外某地区 App 的完整初始化流程，不希望任何遥测或 CDN 流量走国内直连。
- **为什么平时千万别一直开 Global？**
  开着全局刷国内视频、下 Steam 国区游戏、同步网盘，不仅速度变慢、国内 App 定位乱跳（外卖和打车定位飘到国外），还会以肉眼可见的速度把你的机场流量包彻底烧光。

### 3.3 Direct（直连模式）—— 不关软件的临时旁路开关

在 `Direct` 模式下，所有流量绕过代理节点直接走本地网络，但代理软件本身和本地端口依然在运行。当你准备在公司内网传大文件、打国服竞技游戏或者登录对代理极其敏感的金融软件时，切到 `Direct` 可以瞬间还原纯本地网络，用完再一键切回 `Rule`，比反复退出重开客户端干净得多。

---

## 四、策略组（Proxy Groups）进阶实战：为什么“延迟最低”往往不是最好用的？

点开代理页面，你会看到机场预设了好几个分组：有的叫“自动选择”，有的叫“故障转移”，有的叫“手动选择”。很多人习惯直接点开测速，看哪个绿色数字最小就用哪个，或者全丢给“自动选择”不管了。

这在看网页时问题不大，但在办公、远程开发、使用 AI 工具时，**选错策略组类型会带来极差的体验**。我们来看 Mihomo 支持的四种核心策略组类型的真实机制：

| 策略组类型 | 工作原理 | 最适合的场景 | 绝对不要用它的场景 |
| --- | --- | --- | --- |
| **`select`（手动选择）** | 你点选哪个节点，流量就 100% 锁死在哪个节点，除非你手动切换 | **ChatGPT / Claude / Gemini、SSH 远程开发、跨境电商与银行登录** | 懒得管节点挂没挂、只图省心的纯浏览场景 |
| **`url-test`（自动测速）** | 每隔 `interval` 秒并发测试组内节点，自动切到延迟最低的节点（超出 `tolerance` 容差才切换） | 日常刷 YouTube、查普通资料、GitHub 拉代码 | **Claude / ChatGPT 网页版**（频繁微跳切换出口 IP 极易触发风控掉线） |
| **`fallback`（故障转移）** | 严格按节点列表从上到下的顺序固定走第 1 个节点，只有第 1 个彻底不通时才无缝切到第 2 个 | **主力办公代理组、需要高可用但又要保持 IP 稳定的长连接业务** | 需要严格追求每时每刻最低毫秒延迟的场景 |
| **`load-balance`（负载均衡）** | 按散列（`consistent-hashing`）或轮询（`round-robin`）把不同连接分散到多个节点 | 多线程大文件下载、无状态爬虫抓取 | **几乎所有需要登录态的网站**（同一网页的鉴权和内容走不同国家 IP，直接报错） |

### 4.1 给老手的 3 条策略组调优建议

1. **别迷信面板上的延迟数字**：Clash 测速默认是向 `http://www.gstatic.com/generate_204` 发一次轻量的 HTTP 请求，测出来的是 **RTT（握手往返延迟）**，而不是**晚高峰带宽吞吐能力**。香港节点测速 25ms、日本节点 55ms、美西节点 145ms，这是海底光缆物理距离决定的。看 4K 视频、拉 Docker 镜像时，一条 145ms 但带宽充裕不丢包的 IEPL 美西专线，体验远胜于一条 25ms 但晚高峰挤爆丢包的廉价香港节点。
2. **调大 `url-test` 的 `tolerance`（容差）**：如果你确实喜欢自动测速组，把 `tolerance` 从默认的 50ms 调大到 `100` 或 `150`，测试间隔 `interval` 设为 `300` 或 `600` 秒。这样可以避免两个节点因为 10ms 的正常波动反复横跳。
3. **把“日常高速组”和“AI 固定组”彻底拆开**：日常浏览、YouTube、GitHub 走 `fallback` 或香港/新加坡高带宽节点；ChatGPT、Claude、Gemini 单独走 `select` 手动锁定的日本/新加坡/美国干净节点。这样哪怕日常节点切了十次，你的 Claude 和 SSH 终端依然纹丝不动。

---

## 五、规则（Rules）与分流引擎深度调教：写一份干净可维护的自定义覆写

机场自带的规则往往有两个通病：要么规则太老（漏掉了新域名，比如 `chatgpt.com`、`cursor.com`、`claude.ai`），要么塞进了上万条过时规则导致匹配混乱、或者把某些你需要直连的国内办公/研发域名错扔进了代理。

在 Mihomo 生态里，**千万不要直接去手动修改机场下载下来的原始 YAML 文件**——因为下一次订阅自动更新时，你的手动修改会被瞬间覆盖清空。

正确的现代做法是使用 **覆写（Override / Merge / Script）**：原始订阅只负责提供最新的 `proxies` 节点列表，你的个性化分流规则保存在独立的覆写脚本或 Merge 片段里，每次更新订阅自动叠加生效。

### 5.1 必须掌握的 6 种高频规则语法

Clash / Mihomo 规则引擎遵循 **严格自上而下匹配（First Match Wins）** 原则：只要命中了上面某一条，立刻执行对应策略，后面的规则不再继续往下看。

```yaml
rules:
  # 1. DOMAIN：精确匹配完整域名（只匹配 api.openai.com，不匹配其子域名）
  - DOMAIN,api.openai.com,🤖 AI专用

  # 2. DOMAIN-SUFFIX：后缀匹配（最常用！匹配 anthropic.com 及其所有子域名）
  - DOMAIN-SUFFIX,anthropic.com,🤖 AI专用

  # 3. DOMAIN-KEYWORD：关键词匹配（慎用，容易误伤，适合特定前缀）
  - DOMAIN-KEYWORD,github,🚀 代理节点

  # 4. PROCESS-NAME：按本机进程名分流（Windows/macOS 桌面端极其好用）
  - PROCESS-NAME,OneDrive.exe,DIRECT
  - PROCESS-NAME,qbittorrent.exe,DIRECT

  # 5. IP-CIDR 与 no-resolve：匹配目标 IP 段
  # 关键细节：域名请求走到 IP-CIDR 规则时，如果不加 no-resolve，Clash 会强行先做一次本地 DNS 解析，
  # 不仅拖慢速度，还可能导致国外域名被国内 DNS 污染！凡是直连/代理 IP 规则，绝大多数情况都应加 no-resolve。
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve

  # 6. GEOIP 与 MATCH 兜底：通常放在整个规则表的最底部
  - GEOIP,LAN,DIRECT,no-resolve
  - GEOIP,CN,DIRECT
  - MATCH,🚀 代理节点
```

### 5.2 为什么 `no-resolve` 是区分新手与老手的分水岭？

假设你访问 `www.google.com`，规则表从上往下走：
- 如果中间夹了一条没有带 `no-resolve` 的 `IP-CIDR,1.2.3.4/24,DIRECT`，Clash 为了判断 `www.google.com` 的 IP 是不是在这个网段里，就会停下来先去解析 `www.google.com` 的 IP；
- 解析如果落在了本地运营商 DNS 上，不仅多花了几十毫秒，还可能拿到被污染的假 IP，甚至直接泄露了你的 DNS 查询意图。
- 加上 `,no-resolve` 后，域名请求遇到 `IP-CIDR` 规则会直接跳过，只对原本就是纯 IP 发起的连接进行网段匹配；真正需要解析的国外域名会留到远程代理节点端去解析，又快又干净。

### 5.3 实战：在 Clash Verge Rev 里配置一个通用的 YAML Merge 覆写

如果你不想写 JavaScript，Clash Verge Rev 原生支持极简的 **Merge（YAML 合并）** 语法，使用 `prepend-rules` 就可以把你的个人规则无损插在机场原有规则的最前面：

```yaml
# 在 Clash Verge Rev -> 订阅右键 -> 编辑覆写配置（Merge）中填入
prepend-rules:
  # --- 1. 强行直连区：公司内网、本地开发、国内网盘与下载工具 ---
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
  - DOMAIN-SUFFIX,local,DIRECT
  - PROCESS-NAME,Thunder.exe,DIRECT
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT

  # --- 2. 强行代理区：机场规则漏掉的新域名或开发镜像源 ---
  - DOMAIN-SUFFIX,docker.io,🚀 节点选择
  - DOMAIN-SUFFIX,ghcr.io,🚀 节点选择
  - DOMAIN-SUFFIX,registry.npmjs.org,🚀 节点选择
  - DOMAIN-SUFFIX,pypi.org,🚀 节点选择

  # --- 3. 精准拦截区：屏蔽不需要的遥测或弹窗 ---
  - DOMAIN-SUFFIX,doubleclick.net,REJECT
```

> 注意把上面示例中的 `🚀 节点选择` 替换为你当前机场订阅里实际存在的策略组名称（在代理页面看一眼名字，一字不差地复制过来即可，包括前面的 Emoji 图标）。

---

## 六、DNS 分流与 Fake-IP 机制：彻底解决“开了代理国内变慢、内网失联”

很多用户折腾完规则后，还是会碰到一些非常诡异的现象：
- 打开淘宝、B 站或者国内 CDN 网站，第一次加载要转圈 3 秒，甚至被分配到了海外 CDN 节点导致极慢；
- 开了 TUN 模式之后，公司内网域名、家用群晖 NAS、微信语音通话或某款端游直接连不上了；
- 明明写了代理规则，却还是发生了 DNS 泄漏。

这些问题的根源几乎全部指向 **Clash 的 DNS 模块**。

### 6.1 Fake-IP 和 Redir-Host 到底有什么区别？

在 Mihomo 中，DNS 增强模式分为两种：
- **`redir-host`**：客户端收到域名请求后，先真实去向上游 DNS 查询出目标 IP，拿到 IP 后再按规则匹配。优点是应用看到的是真实 IP，几乎不会和局域网软件冲突；缺点是每次访问海外域名都要多一轮 DNS 往返，且极易受到本地 DNS 污染和泄漏影响。
- **`fake-ip`（现代默认推荐）**：客户端收到任何域名查询时，**不等待上游 DNS 返回**，立刻在 1 毫秒内从 `198.18.0.0/16` 保留网段里分配一个虚拟 IP 返回给操作系统；等操作系统拿着这个虚拟 IP 真正发起 TCP/UDP 连接时，Mihomo 再根据映射表还原出原始域名，直接做规则匹配：如果是海外域名，直接把域名交给远程代理节点去解析（零本地污染、极速秒开）；如果是国内域名，再用国内 DoH 解析出最近的国内 CDN IP 直连。

### 6.2 Fake-IP 必配的 `fake-ip-filter` 白名单与国内 DNS 优化

Fake-IP 唯一的副作用，就是少数软件（如 STUN/WebRTC、游戏服务器检测、局域网 mDNS/SMB、Windows NTP 时间同步、企业内网 VPN）拿到 `198.18.x.x` 假地址后会懵掉。

解决方法非常简单：在覆写配置里给 Mihomo 配一套干净的 `dns` 段落，既保证国内网站走阿里/腾讯 DoH 解析出最快的本地 CDN，又把容易冲突的域名加入 `fake-ip-filter`：

```yaml
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  # 让这些域名直接返回真实 IP，彻底解决内网/游戏/通话/时间同步冲突
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.localhost"
    - "localhost.ptlogin2.qq.com"
    - "dns.msftncsi.com"
    - "www.msftncsi.com"
    - "www.msftconnecttest.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "time.*.com"
    - "time.*.gov"
    - "ntp.*.com"
    - "+.ntp.org.cn"
    - "+.battlenet.com.cn"
    - "+.wotgame.cn"
    - "+.xboxlive.com"
    - "WORKGROUP"
    # 如果你有公司内网后缀，也加在这里，例如：
    # - "*.corp.yourcompany.com"
  # 解析代理服务器节点自身域名所用的国内高速 DNS
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  # 默认海外加密 DNS（防污染）
  nameserver:
    - https://dns.cloudflare.com/dns-query
    - https://dns.google/dns-query
  # 国内域名专用分流解析（确保淘宝、B站、微信命中最近运营商 CDN）
  nameserver-policy:
    "geosite:cn,private":
      - https://doh.pub/dns-query
      - https://dns.alidns.com/dns-query
```

把这段 DNS 配置合入你的 Mihomo 覆写后，你可以直观感受到两个变化：国内网站不再绕路、打开瞬间秒加载；同时在 `https://ipleak.net` 或 `https://browserleaks.com/dns` 检测时，海外查询不再泄露你的国内宽带 DNS。

---

## 七、系统代理 vs TUN 模式：两种接管方式怎么选？

几乎所有 Clash 桌面端都提供了两个独立开关：**系统代理（System Proxy）** 和 **TUN 模式（TUN Mode）**。新手最常犯的错就是搞不清该开哪一个，甚至以为它们互斥或者必须二选一。

### 7.1 系统代理（应用层代理）

- **工作原理**：Clash 在本机监听一个本地端口（如 `127.0.0.1:7897`），然后向操作系统注册这个 HTTP/SOCKS 代理地址。
- **生效范围**：Chrome、Edge、Safari、Firefox、Telegram、VS Code 等主动遵循系统代理设置的软件。
- **局限性**：终端命令行（PowerShell / Zsh / curl / git）、Python / Node 脚本、Windows UWP 商店应用、部分桌面游戏和 Electron 客户端往往不理会系统代理。
- **优势**：开销极低、不需要管理员/root 权限、几乎不与公司 VPN 或杀毒软件冲突。

### 7.2 TUN 模式（网络层虚拟网卡）

- **工作原理**：在操作系统里创建一张名为 `Mihomo`（或 `utun`）的虚拟网卡，通过修改系统路由表，把**几乎所有发出本机的 TCP 和 UDP 数据包**直接截获送进 Clash 内核进行规则分流。
- **生效范围**：真正意义上的全系统接管——浏览器、终端 CLI、Codex、Claude Code、WSL2、游戏、桌面客户端全部无缝生效，不用逐个软件填代理端口。
- **注意点**：
  - 需要系统级特权（Windows 装 Service Mode，macOS 授权辅助工具/网络扩展）；
  - 如果你需要同时拨号公司传统 SSL VPN（如 Cisco AnyConnect、EasyConnect、GlobalProtect），TUN 模式的路由表可能会和公司 VPN 争抢默认路由。遇到这种情况，**在连接公司 VPN 期间关闭 TUN 模式，仅保留系统代理**即可和平共处。

### 7.3 实操建议

- **轻度网页浏览与日常办公**：只开 **系统代理** 就够了，最省心、零冲突。
- **开发者、重度 AI 工具使用者（Codex / Claude Code / Cursor）、或需要游戏/全端代理**：开启 **TUN 模式**（此时系统代理开不开都可以，一般建议仅开 TUN 避免部分软件走两次本地环回，或两者同时开以兼容少数强制查系统代理的浏览器插件）。

---

## 八、多机场管理与日常维护最佳实践

当你开始长期依赖网络工具做研发、学习和跨境业务后，把所有鸡蛋放在一个篮子里是非常危险的。哪怕是架构最优秀的 IEPL 专线机场，也难免会在某些深夜遇到上游线路割接或临时波动。

在 Clash 客户端里，管理多条订阅有三种成熟玩法：

1. **轻量双订阅切换（最适合 90% 的用户）**：
   在 Clash Verge Rev 的「订阅」页面里同时导入 2 个订阅：一个是主力月付/年付 IEPL 专线（承担日常大流量与高频办公），另一个是不限时按量流量包作为热备（平时不动，主力偶发抽风时鼠标点一下卡片 2 秒切过去）。你可以去 [机场优惠码汇总](/coupons/) 和 [年度推荐榜](/rankings/) 对比主力与备用套餐的组合成本。
2. **使用 `proxy-providers` 聚合多机场节点（进阶玩家）**：
   在自定义配置里通过 `proxy-providers` 同时拉取 A、B 两家机场的订阅链接，然后在同一个策略组里用正则把两家的日本节点、美国节点、新加坡节点分别聚合在一起。这样你不需要来回切换整个配置文件，在一个面板里就能随时把 `🧠 AI-Claude` 指向 A 机场美国节点，把 `🎬 流媒体` 指向 B 机场新加坡节点。
### 8.2 进阶实战：用 `proxy-providers` 合并两家机场并按地区自动分组

如果你手里有一家主力 IEPL 专线机场（例如用于高频办公与流媒体），外加一家不限时流量包机场作为 AI 或应急备用，每次靠切换两个独立的订阅卡片其实略显麻烦。在 Mihomo 内核中，你可以新建一个本地配置文件，用 `proxy-providers` 把两家机场的订阅实时聚合进同一个面板，并用正则 `filter` 自动分拣出香港、日本、新加坡、美国节点组：

```yaml
# 本地聚合配置核心片段（Mihomo / Clash Verge Rev / Stash 均原生支持）
mixed-port: 7897
allow-lan: false
mode: rule
log-level: info
unified-delay: true
tcp-concurrent: true

# 1. 定义多个机场订阅源（自动定时拉取更新，互不干扰）
proxy-providers:
  Main-IEPL:
    type: http
    url: "https://你的主力机场订阅链接"
    interval: 43200          # 每 12 小时自动更新一次
    path: ./providers/main-iepl.yaml
    health-check:
      enable: true
      interval: 600
      url: https://www.gstatic.com/generate_204

  Backup-OnDemand:
    type: http
    url: "https://你的备用不限时机场订阅链接"
    interval: 86400          # 每 24 小时自动更新一次
    path: ./providers/backup-ondemand.yaml
    health-check:
      enable: true
      interval: 600
      url: https://www.gstatic.com/generate_204

# 2. 按用途与地区自动拼装策略组
proxy-groups:
  - name: "🚀 日常主力"
    type: select
    proxies:
      - "♻️ 香港故障转移"
      - "🇯🇵 日本节点"
      - "🇸🇬 新加坡节点"
      - "🇺🇸 美国节点"
      - "🛡️ 应急备用池"

  - name: "🤖 AI 固定出口"
    type: select
    use:
      - Main-IEPL
      - Backup-OnDemand
    # 排除香港、中国、官网提示等不可用节点，只保留 AI 友好地区
    exclude-filter: "香港|HK|Hong|中国|CN|流量|到期|官网|重置|套餐"

  - name: "♻️ 香港故障转移"
    type: fallback
    use:
      - Main-IEPL
    filter: "香港|HK|Hong"
    url: https://www.gstatic.com/generate_204
    interval: 300

  - name: "🇯🇵 日本节点"
    type: select
    use:
      - Main-IEPL
      - Backup-OnDemand
    filter: "日本|JP|Tokyo|Osaka|Japan"

  - name: "🇸🇬 新加坡节点"
    type: select
    use:
      - Main-IEPL
      - Backup-OnDemand
    filter: "新加坡|狮城|SG|Singapore"

  - name: "🇺🇸 美国节点"
    type: select
    use:
      - Main-IEPL
      - Backup-OnDemand
    filter: "美国|US|America|Los Angeles|San Jose"

  - name: "🛡️ 应急备用池"
    type: select
    use:
      - Backup-OnDemand
```

这段配置里有两个特别实用的 Mihomo 参数值得顺手打开：
- **`unified-delay: true`**：开启统一延迟测速，去掉不同协议握手差异带来的虚高/虚低干扰，让测速结果更贴近真实打开网页的响应感。
- **`tcp-concurrent: true`**：开启 TCP 并发连接，当目标域名解析出多个 IP 时同时尝试建连并取最快成功的一个，能明显减少首包等待卡顿。

### 8.3 看懂 Connections（连接）与 Logs（日志）：自己排查 90% 分流怪病

很多新手一遇到“某个网站打不开”或“网速慢”，就习惯性地重装软件或者换机场。其实在 Clash 客户端左侧的 **「连接（Connections）」** 面板里，所有真相都实时摊开在眼前：

1. **排查“规则有没有命中”**：打开连接面板，在顶部搜索框输入目标域名关键词（例如 `claude`、`github`、`steam`），观察列表里的 **`规则（Rule）`** 这一列。如果你明明想让它走代理，结果它显示 `GEOIP(CN) -> DIRECT`，说明该域名被漏配进了直连，立刻在覆写里加一条 `DOMAIN-SUFFIX` 规则置顶即可。
2. **排查“实际走了哪个出口”**：看 **`链路（Chains）`** 这一列。有时候你以为自己选了美国节点，但链路显示的是 `🤖 AI专用 -> 香港 01`，立刻就能发现是策略组里面选错了节点，或者该域名先被更靠上的另一条规则截胡去了香港组。
3. **排查“是不是连上死节点”**：如果连接列表里出现大量请求只显示上传了几百字节（`UL: 512 B`）、下载永远是 `0 B` 且持续挂起，说明当前出口节点已经离线或被上游阻断，直接切备用节点即可。
4. **排查“DNS 假 IP 冲突”**：在连接面板中如果看到内网服务或游戏的目标主机显示为 `198.18.x.x` 且连接反复断开，把对应域名加入第六章提到的 `fake-ip-filter` 白名单，立刻药到病除。

学会看「连接」面板，你就掌握了排查 90% 代理疑难杂症的透视眼。更系统的全链路排错方法，可以随时查阅 [网络排错与故障诊断实战手册](/guides/network-troubleshooting-handbook/)。

接下来，如果你需要针对特定操作系统的安装权限、防火墙放行、端口冲突和终端适配细节，请直接跳转到对应平台实战教程：
- Windows 用户阅读：[Windows 机场客户端实战指南（Clash Verge Rev 与 v2rayN）](/guides/windows-clients-clash-v2rayn/)
- macOS 用户阅读：[macOS 机场客户端实战指南（Clash Verge Rev、Stash 与 sing-box）](/guides/macos-clients-clash-stash-singbox/)
