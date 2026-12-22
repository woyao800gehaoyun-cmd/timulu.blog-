---
title: "iOS 机场客户端完全实战：Shadowrocket（小火箭）、Stash 与 Quantumult X 订阅导入、分流规则与排错指南"
seoTitle: "Shadowrocket机场配置教程：iOS/iPhone苹果机场客户端(小火箭/Stash/Quantumult X)对比与分流实战"
description: "专为 iPhone 与 iPad 用户编写的 iOS 机场客户端实战指南：详解外区 Apple ID 避坑、Shadowrocket 小火箭添加机场订阅与按需连接、Stash 的 Clash 覆写配置、Quantumult X 策略分流，以及 50MB 内存断流、锁屏掉线与热点共享代理的完整排错方案。"
category: "客户端教程"
layoutStyle: "tutorial"
osTag: "iOS / iPadOS"
publishedAt: "2026-12-22"
updatedAt: "2026-12-22"
primaryKeyword: "Shadowrocket机场"
keywords:
  - "Shadowrocket机场"
  - "iOS机场"
  - "iPhone机场"
  - "苹果机场客户端"
  - "Shadowrocket小火箭"
  - "小火箭怎么添加机场"
  - "Quantumult X"
  - "Stash"
  - "iOS订阅导入与分流规则"
relatedGuides:
  - "clash-complete-guide"
  - "android-clients-v2rayng-clash-flclash"
  - "network-troubleshooting-handbook"
  - "ai-airport-chatgpt-claude-gemini"
featured: false
faqs:
  - question: "小火箭（Shadowrocket）为什么在中国大陆 App Store 搜不到？怎么安全下载？"
    answer: "苹果依据地区法规在国区 App Store 下架了所有代理类工具。需要准备一个美区、港区或日区 Apple ID，且务必只在 App Store 应用内切换登录，切勿在系统「设置」最顶部的 iCloud 处登录来路不明的共享账号，以免设备被远程锁机。Shadowrocket 属于一次性付费买断应用（约 2.99 美元），使用外区礼品卡充值后即可永久绑定到自己的账号名下。"
  - question: "小火箭添加机场订阅后提示「无效的配置」或节点列表为空怎么办？"
    answer: "通常由三个原因导致：第一，机场后台给的是 Clash 专用 YAML 订阅链接，而小火箭需要通用订阅或带 flag=shadowrocket 参数的链接；第二，国内运营商劫持或阻断了机场的默认订阅域名，需要向机场客服获取备用订阅地址或先临时开启代理更新；第三，复制链接时混入了前后空格或中文换行符，粘贴到 URL 栏前先检查是否以 https:// 开头。"
  - question: "Shadowrocket、Stash 和 Quantumult X 三款 iOS 客户端到底该买哪一个？"
    answer: "如果是第一次接触 iOS 代理、追求低门槛和稳定省电，直接买 Shadowrocket（2.99 美元），它对 VLESS Reality、Hysteria2、TUIC、AnyTLS 等新协议的跟进速度极快；如果电脑端已经在用 Clash / Mihomo，想直接复用同一套 YAML 规则与覆写逻辑，选 Stash；如果需要深度自定义网络请求重写、脚本去广告与极致的界面可视化，选 Quantumult X。"
  - question: "iPhone 锁屏几分钟或切到后台后，小火箭/Stash 自动断开连接是什么原因？"
    answer: "iOS 对系统 VPN 扩展（NEPacketTunnelProvider）有极其严格的内存上限（通常为 50MB）。如果加载了动辄十几万条规则的臃肿分流库，或者同时开启了大量重写脚本与 MITM 解密，后台内存一旦触顶就会被系统直接杀掉进程。精简规则集、关闭不必要的全量 GeoSite 数据、并开启「按需连接」是最有效的解决办法。"
  - question: "开启 iOS 代理客户端后，国内微信发图变慢、支付宝或银行 App 提示网络异常怎么处理？"
    answer: "这是典型的分流配置不当或使用了「全局代理」导致的。请将全局路由切换为「配置」（规则模式），确保国内域名和 CN IP 段命中 DIRECT（直连）规则，同时在 DNS 设置中保留国内主流 DoH/UDP DNS 作为直连解析器，并把银行类、网银安全控件域名加入直连白名单或跳过代理列表。"
  - question: "iPhone 开个人热点给笔记本电脑或 iPad 共享网络时，能让连热点的设备也走小火箭代理吗？"
    answer: "可以，但 iOS 不会自动把热点流量路由进 VPN 隧道。需要在 Shadowrocket 或 Stash 中开启「允许局域网共享 / 代理共享」，记下客户端显示的局域网 IP 和 HTTP/SOCKS5 端口（通常是 172.20.10.1:1082 或对应端口），然后在连上热点的电脑或平板的 Wi-Fi 设置里手动填入 HTTP 代理服务器和端口即可。"
---

拿到新 iPhone 准备配代理环境时，绝大多数人踩的第一个坑并不是不会填订阅，而是打开国区 App Store 搜了一圈 Shadowrocket、Stash、Quantumult X，结果出来的全是名字擦边、动辄按周扣费的套壳广告软件。紧接着第二个坑随之而来：好不容易装上客户端、把机场订阅导进去，却发现要么节点刷不出来，要么开了代理之后微信转圈、银行 App 报错，甚至手机锁屏十分钟 VPN 图标就自己消失了。

iOS 和 iPadOS 的网络代理生态与 Windows、Android 截然不同。苹果在底层把所有第三方代理工具都关进了 `NetworkExtension`（具体说是 `NEPacketTunnelProvider`）这个沙盒里，既不允许像安卓那样随意绕过某些 App 进程，又给后台扩展进程套上了死板的 50MB 内存紧箍咒。理解了这层系统边界，再去看 Shadowrocket（小火箭）、Stash 和 Quantumult X 这三款苹果机场客户端，很多看似玄学的断流、漏流、耗电问题，其实一眼就能找到根因。

这篇实战教程会从外区账号避坑讲起，逐一拆解三款主力 iOS 客户端的订阅导入、分流规则重构、AI/流媒体专属策略组配置，以及 iPhone 独有的按需连接、内存防杀和热点共享代理实操。

---

## 一、iOS 代理客户端的底层逻辑与三强选型对比

在掏钱买 App 之前，先弄清楚苹果系统对代理软件的三个硬性约束，能帮你省下大量折腾时间：

1. **没有真正的「按 App 分应用代理」**：与 Android 可以在系统层勾选「仅让 Chrome 和 X 走代理、微信彻底绕过 VPN」不同，iOS 的 `NEPacketTunnelProvider` 接管的是整机 TUN 虚拟网卡的 IP 数据包，系统不向第三方 VPN 暴露每个数据包对应的 App Bundle ID。因此，iOS 端实现「微信直连、ChatGPT 走美国节点」靠的**全部是域名与 IP 分流规则**，而不是进程名。
2. **严格的 50MB 内存红线**：前台打开客户端 UI 时内存很宽松，但真正干活的隧道扩展进程（Packet Tunnel Extension）在后台只要超过 50MB 内存，iOS 看门狗（Jetsam）会毫不留情地直接杀掉它，表现为状态栏 VPN 图标突然消失或断网。这也是为什么不能把桌面端几十兆的规则集原封不动往手机里塞的原因。
3. **一次买断，跨设备同步**：这三款主流客户端均支持一次购买后在同账号下的 iPhone、iPad 乃至 Apple Silicon Mac（M 系列芯片 Mac）上通用，但各自侧重点差异非常明显。

### Shadowrocket vs Stash vs Quantumult X 实战选型表

| 评估维度 | Shadowrocket（小火箭） | Stash | Quantumult X（圈 X） |
| :--- | :--- | :--- | :--- |
| **定价模式（美区）** | 约 $2.99 买断，性价比最高 | 约 $3.99 买断 | 约 $7.99 买断 |
| **核心内核与生态** | 自研轻量内核，协议跟进极快 | 兼容 Clash / Mihomo (Clash Meta) 配置体系 | 自研高可定制内核，独立四段式配置 |
| **新协议支持度** | 极佳（SS/VMess/VLESS Reality/Trojan/Hysteria2/TUIC/AnyTLS 均第一时间支持） | 极佳（完整支持 Mihomo 生态协议与链式代理 `dialer-proxy`） | 较保守（主力支持 SS/VMess/Trojan/VLESS，部分新协议如 Hysteria2/Reality 跟进较慢或受限） |
| **机场订阅兼容性** | 通吃绝大多数通用订阅与节点链接 | 原生直读 Clash YAML 订阅，最省心 | 通常需机场提供 QX 专属订阅或通过资源解析器转换 |
| **分流与规则能力** | 规则配置清晰，支持场景自动切换 | 完整支持 Clash `rule-providers` 与覆写（Override） | 分流策略组可视化极强，配合重写/去广告脚本生态庞大 |
| **内存占用与省电** | 最轻量化，最不容易触发 50MB OOM | 中等，加载大型 GeoSite 时需注意精简 | 规则与脚本较多时内存占用偏高，需适度控制 |
| **适合人群** | 绝大多数 iPhone/iPad 新手与追求稳妥省电的进阶用户 | 电脑端已深度使用 Clash/Mihomo，想全平台统一配置的用户 | 喜欢折腾规则分流、HTTP 重写、脚本去广告与高颜值界面的极客 |

如果你还没选好稳定的节点服务，建议先结合 [机场排行榜](/rankings/) 和 [多维参数对比](/compare/) 确认支持的主流协议（特别是是否提供 VLESS Reality、Hysteria2 或标准 Clash/Shadowrocket 订阅），再决定主用哪款客户端。如果你已经打算同时在电脑上部署 Mihomo/Clash 生态，也可以配合阅读 [Clash 完全配置指南](/guides/clash-complete-guide/)，做到手机和电脑共用同一套分流思路。

---

## 二、前期准备：外区 Apple ID 与防锁机红线

下载苹果机场客户端必须使用非中国大陆地区的 Apple ID（推荐美区或港区，美区软件最全且礼品卡渠道成熟）。这里有一条**绝对不能触碰的安全红线**：

> **千万不要在 iPhone「设置」最顶部的 Apple ID（iCloud）处登录网上买来或借来的共享账号。**

一旦你在系统 iCloud 处登录了别人的账号，对方随时可以通过「查找我的 iPhone」开启丢失模式把你的手机远程锁死。正确的操作路径只有一条：

1. 保持系统「设置」顶部的 iCloud 依然登录你自己的国区主账号，确保照片、备忘录、iCloud 备份不受影响。
2. 直接打开桌面的 **App Store** 应用，点击右上角头像，拉到最底部点击「退出登录」。
3. 在 App Store 顶部登录你的外区 Apple ID，搜索 `Shadowrocket`（开发者为 `Shadow Launch Technology Limited`）、`Stash - Rule Based Proxy` 或 `Quantumult X`（开发者为 `Cross Utility`）。
4. **仔细核对开发者名称与价格**：App Store 里存在大量高仿名称和图标的免费下载应用（打开后弹窗诱导 68 元/周订阅），认准付费买断按钮与官方开发者名称再下载。
5. 买完并下载安装成功后，直接在 App Store 切回你自己的国区账号即可。日常使用代理完全不需要一直挂着外区账号；日后需要更新软件时，在 App Store 列表里直接点更新，系统会弹窗让你输入当时购买该 App 的外区账号密码，验证通过就能更新。

如果打算长期使用，最稳妥的做法是用自己的邮箱和手机号注册一个独立美区 Apple ID，再通过苹果官网或正规渠道购买美区 Apple Gift Card 充值余额来购买 App，彻底杜绝共享号被封、无法更新的麻烦。

---

## 三、Shadowrocket（小火箭）从零到精通实战

作为目前装机量最大的 iOS 机场客户端，Shadowrocket（俗称「小火箭」）的优势在于启动快、协议支持全、内存控制优秀。但很多人买完之后只知道把订阅链接粘进去点连接，结果默认配置一团糟。下面按生产级可用标准走一遍完整配置。

### 3.1 小火箭怎么添加机场订阅（3 种方法与避坑细节）

登录你的机场后台（仪表盘），找到「订阅地址」或「一键导入」区域。

**方法一：手动添加订阅 URL（最推荐，最不易出错）**
1. 在机场后台复制「通用订阅链接」或标明 `Shadowrocket` 的订阅链接。
2. 打开 Shadowrocket，点击首页右上角的 `+` 号。
3. 在「类型」一栏，将默认的节点类型切换为 **`Subscribe`（订阅）**。
4. 在 `URL` 栏粘贴刚刚复制的订阅链接；`备注` 栏填机场名称（例如 `主用机场`），方便多机场切换。
5. 建议打开下方的 **「随机 User-Agent」** 或保持默认（部分机场后台依靠识别 `Shadowrocket` 的 UA 来下发专属格式，如果发现拉不到节点，把 UA 留空或改回默认重试）。
6. 点击右上角「完成」，小火箭会自动拉取节点列表。

**方法二：扫码导入**
在电脑浏览器打开机场后台的订阅二维码，打开小火箭首页左上角的扫码图标，对准二维码一扫即可自动创建订阅。适合不想在手机上手动传链接的场景。

**方法三：Safari 一键导入**
在 iPhone 的 Safari 浏览器登录机场后台，点击「一键导入 Shadowrocket」，系统弹窗提示「在 Shadowrocket 中打开」时点击允许。注意：微信内置浏览器或部分第三方浏览器会拦截 URL Scheme 跳转，遇到点不动的情况请复制到 Safari 打开。

**开启自动更新订阅（避免节点集体失效）**：
进入小火箭底部「设置」→「订阅」，开启：
- **打开时更新**：每次打开 App 自动静默刷新节点。
- **后台自动更新**：开启并允许后台 App 刷新。
- **更新时使用代理**：如果机场的默认订阅域名已经被墙，必须打开此项，否则连着直连网络永远更新失败。

### 3.2 全局路由四种模式的真实区别

在 Shadowrocket 首页有一个核心选项叫 **「全局路由」**，点进去有四个选项，90% 的国内 App 变慢问题都出在这里选错了：

- **配置（Config）—— 日常唯一推荐**：按本地配置文件里的规则逐条匹配。国内网站、微信、淘宝、银行 App 直接走本地宽带/5G（`DIRECT`），被墙网站和海外服务走代理节点（`PROXY`），广告域名直接丢弃（`REJECT`）。
- **代理（Proxy）—— 仅用于排错或特殊需要**：手机上**所有**流量无脑强行发往境外节点。此时刷抖音、用微信、查高德地图全部要绕地球半圈，既浪费机场流量，又会触发国内金融类 App 的异地风控。
- **直连（Direct）—— 临时关闭分流**：保留 VPN 通道开启状态，但所有流量不走代理，适合临时测试某个网站是不是被节点本身拦截了。
- **场景（Scene）—— 高阶自动化**：可以根据当前连接的 Wi-Fi 名称（SSID）或蜂窝网络自动切换不同的配置文件与节点。例如连上公司内网 Wi-Fi 时自动切到兼容内网域名的配置，切回 5G 时自动用精简规则。

### 3.3 替换高质量分流规则（告别漏流与国内卡顿）

小火箭自带的 `default.conf` 规则非常简陋，很多新兴 AI 服务（ChatGPT、Claude、Gemini、Cursor、Perplexity）和流媒体域名都不在默认规则里，要么打不开，要么走了不该走的线路。

**导入远程成熟配置文件的步骤**：
1. 切到底部菜单的 **「配置」** 标签页。
2. 点击右上角 `+` 号，输入托管的 `.conf` 远程配置 URL（社区常用的如 ACL4SSR 精简版、Loyalsoldier 规则集或机场官方维护的 Shadowrocket 专属 `.conf`）。
3. 下载完成后，点击该配置文件 → 选择 **「使用配置」**。

如果你想自己掌控规则，而不是盲目信任来路不明的第三方大杂烩配置，可以在小火箭里选中当前配置 → 点击「编辑纯文本」，核心结构遵循非常直观的 INI 语法：

```ini
[General]
# 绕过系统代理的本地与局域网段
bypass-system = true
skip-proxy = 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local, captive.apple.com, e.crashlytics.com
# 隧道排除网段，防止内网 NAS 和路由器管理页无法访问
tun-excluded-routes = 10.0.0.0/8, 100.64.0.0/10, 127.0.0.0/8, 169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, 224.0.0.0/4, 255.255.255.255/32
# 国内解析 DNS，优先使用运营商或公共 DoH/UDP，减少海外解析绕路
dns-server = 223.5.5.5, 119.29.29.29, system
fallback-dns-server = https://doh.pub/dns-query, https://dns.alidns.com/dns-query
ipv6 = false
prefer-ipv6 = false
# 遇到无法解析的域名交给远程节点解析，防止本地 DNS 污染
dns-direct-system = false
always-real-ip = *.msftconnecttest.com, *.msftncsi.com, *.srv.nintendo.net, *.stun.playstation.net, xbox.*.microsoft.com, *.battlenet.com.cn, *.wotgame.cn

[Rule]
# 1. 优先拦截常见隐私追踪与恶意域名（按需开启）
DOMAIN-SUFFIX,doubleclick.net,REJECT

# 2. AI 服务强制走代理（配合节点或自定义分组）
DOMAIN-SUFFIX,openai.com,PROXY
DOMAIN-SUFFIX,chatgpt.com,PROXY
DOMAIN-SUFFIX,oaistatic.com,PROXY
DOMAIN-SUFFIX,oaiusercontent.com,PROXY
DOMAIN-SUFFIX,anthropic.com,PROXY
DOMAIN-SUFFIX,claude.ai,PROXY
DOMAIN-SUFFIX,gemini.google.com,PROXY
DOMAIN-SUFFIX,generativelanguage.googleapis.com,PROXY
DOMAIN-SUFFIX,googleapis.com,PROXY
DOMAIN-SUFFIX,perplexity.ai,PROXY

# 3. 常见国内高频服务与苹果国区 CDN 强制直连
DOMAIN-SUFFIX,cn,DIRECT
DOMAIN-SUFFIX,weixin.qq.com,DIRECT
DOMAIN-SUFFIX,wechat.com,DIRECT
DOMAIN-SUFFIX,alipay.com,DIRECT
DOMAIN-SUFFIX,taobao.com,DIRECT
DOMAIN-SUFFIX,jd.com,DIRECT
DOMAIN-SUFFIX,bilibili.com,DIRECT
DOMAIN-SUFFIX,icloud.com,DIRECT
DOMAIN-SUFFIX,apple.com,DIRECT

# 4. 海外核心服务走代理
DOMAIN-SUFFIX,google.com,PROXY
DOMAIN-SUFFIX,youtube.com,PROXY
DOMAIN-SUFFIX,googlevideo.com,PROXY
DOMAIN-SUFFIX,github.com,PROXY
DOMAIN-SUFFIX,githubusercontent.com,PROXY
DOMAIN-SUFFIX,x.com,PROXY
DOMAIN-SUFFIX,twitter.com,PROXY
DOMAIN-SUFFIX,telegram.org,PROXY
IP-CIDR,91.108.4.0/22,PROXY,no-resolve
IP-CIDR,91.108.8.0/22,PROXY,no-resolve
IP-CIDR,91.108.56.0/22,PROXY,no-resolve
IP-CIDR,149.154.160.0/20,PROXY,no-resolve

# 5. 局域网与国内 IP 段直连（no-resolve 避免触发不必要的本地 DNS 查询）
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
GEOIP,CN,DIRECT

# 6. 兜底规则：未命中以上规则的流量走代理（白名单模式）
FINAL,PROXY
```

上面配置里有三个非常关键的工程细节：
- **`no-resolve` 参数**：加在 `IP-CIDR` 规则末尾。当一个请求是以域名形式发起时，如果遇到带 `no-resolve` 的 IP 规则，小火箭会直接跳过它而不去触发本地 DNS 解析，直到真正匹配到 `GEOIP,CN` 时才解析，既提速又防 DNS 泄露。
- **`ipv6 = false`**：国内家庭宽带和蜂窝网络普遍开启了 IPv6，但大量机场落地机只支持 IPv4 或 IPv6 路由极差。在小火箭里关闭隧道内 IPv6，能瞬间解决一大半「明明连上了节点但网页一直转圈」的疑难杂症。
- **Telegram 的 IP-CIDR 规则**：Telegram 客户端大量连接直接走裸 IP 而不走域名，如果不把它的官方段加进规则，很容易出现「发文字正常、图片视频永远转圈」。

### 3.4 节点测速的真相：为什么「延迟最低」的节点反而打不开网页？

小火箭首页的「连通性测试」默认有三种方式（在「设置」→「延迟测试方法」中切换）：
1. **TCP**：只测手机到机场中转入口服务器的 TCP 握手时间。中转机在国内，所以即便落地机已经炸了、或者出口 IP 被墙了，TCP 延迟依然可能显示 `35ms` 绿色。**TCP 延迟只能看你到入口的通不通，完全不能代表节点可用。**
2. **CONNECT / HTTP（推荐选 CONNECT）**：让流量真正穿过代理节点去访问测试 URL（如 `http://www.gstatic.com/generate_204`），返回 204 状态码才算通。虽然测出的数字会比 TCP 大（比如 120ms~220ms），但它是真实可用的端到端响应时间。

### 3.5 按需连接（On-Demand）与链式代理实战

**按需连接（自动重连，不断流核心设置）**：
进入「设置」→「按需连接」：
- 打开「按需连接」开关。
- 「连接类型」选择「始终连接」（或者在「不启用 Wi-Fi」里填入你家里已经部署了旁路由软路由的 Wi-Fi 名称，这样回家连 Wi-Fi 自动关小火箭、出门切 5G 自动开小火箭，极其丝滑）。
- 在「设置」→「代理」中打开 **「按需连接时自动切换」** 或保持默认；同时在「设置」→「隧道」里开启 **「包括所有网络」**（视 iOS 版本而定，如果开启后影响 CarPlay 或 AirDrop，请保持关闭，只保留默认路由即可）。

**链式代理（给 ChatGPT / Claude 挂干净落地 IP）**：
如果你手里有一个纯净家宽或静态住宅落地节点（比如单独买的静态美区 Socks5/VLESS），但直连它很慢，可以在小火箭里用机场的高速专线中转它：
1. 在节点列表找到你的「纯净落地节点」，点击右侧的 `i` 图标进入编辑。
2. 往下滑找到 **「代理通过（Proxy）」** 选项，点击进入并选择你的「高速机场中转节点」。
3. 保存后直接连接这个落地节点，流量链路就变成了：`iPhone -> 机场高速专线 -> 纯净落地 IP -> ChatGPT/Claude`。关于 AI 服务的风控特征与住宅 IP 选择，可以进一步看 [AI 专用机场与 ChatGPT/Claude/Gemini 网络环境配置](/guides/ai-airport-chatgpt-claude-gemini/)。

---

## 四、Stash（iOS 端 Clash / Mihomo 生态）深度实战

如果你在 Windows 或 macOS 上用惯了 Clash Verge Rev、FlClash 或 Mihomo，转到 iOS 上看小火箭的 `.conf` 语法往往会觉得割裂。**Stash** 本质上就是专为 iOS / iPadOS / macOS 打造的原生 Clash 规范客户端，它直接吃标准 Clash YAML 订阅，支持 `Mihomo`（原 Clash Meta）的新协议与规则集语法，还能通过 **覆写（Override）** 功能做到「机场随便更新订阅，我自己的自定义分流永远不被冲掉」。

### 4.1 导入机场订阅与策略组架构

1. 在机场后台复制 **Clash 订阅链接**（通常带有 `clash` 或 `meta` 标识）。
2. 打开 Stash，点击首页底部的「设置」→「配置文件」→「从 URL 下载」，粘贴订阅链接并保存。
3. 选中刚下载的配置文件后，回到首页点「启动」。
4. 切到 **「策略」** 标签页，你会看到机场预设的策略组：
   - `自动选择（url-test）`：每隔几分钟自动测速并切到延迟最低的节点。
   - `故障转移（fallback）`：按顺序检测，主节点挂了才切下一个，比自动选择更稳，适合怕频繁换 IP 导致登录态掉线的场景。
   - `AI / 流媒体分组`：通常需要手动锁定在支持解锁的美国、日本或新加坡节点上。

### 4.2 核心杀手锏：用「覆写（Override）」无损改造机场订阅

直接改机场下载下来的 YAML 文件有个致命缺点：下次一键更新订阅，你辛辛苦苦写的规则全会被覆盖清空。Stash 的 **覆写（Override）** 机制完美解决了这个问题——它像一层透明滤镜一样叠加在机场订阅之上，每次更新订阅后自动重新生效。

下面是一个非常实用的 Stash 覆写模板，专门用来**给任何机场订阅强制注入 AI 独立分流规则、修复国内 DNS 与关闭容易出问题的 IPv6**：

在 Stash 中进入「覆写」→ 右上角 `+` →「新建本地覆写」，粘贴以下 YAML 并启用：

```yaml
name: "AI分流与稳定性优化覆写"
desc: "强制拆分 OpenAI/Claude/Gemini 流量，优化国内直连与 DNS 解析"

# 1. 基础网络参数修正
ipv6: false
allow-lan: false
mode: rule
log-level: warning

# 2. DNS 精细化配置（Fake-IP 模式兼顾响应速度与防泄露）
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  # 必须跳过 Fake-IP 的系统与国内核心域名，防止局域网和推送异常
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.srv.nintendo.net"
    - "+.stun.playstation.net"
    - "stun.*.*"
    - "time.*.com"
    - "ntp.*.com"
    - "+.pool.ntp.org"
    - "captive.apple.com"
    - "dns.msftncsi.com"
    - "www.msftconnecttest.com"
    - "+.weixin.qq.com"
    - "short.weixin.qq.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  fallback:
    - https://1.1.1.1/dns-query
    - https://dns.google/dns-query
  fallback-filter:
    geoip: true
    geoip-code: CN
    ipcidr:
      - 240.0.0.0/4

# 3. 规则前置插入（prepend-rules 会插在机场原有规则最前面，优先级最高）
prepend-rules:
  # 强制让国内银行与政务 App 直连，避免触发风控
  - DOMAIN-SUFFIX,cmbchina.com,DIRECT
  - DOMAIN-SUFFIX,icbc.com.cn,DIRECT
  - DOMAIN-SUFFIX,ccb.com,DIRECT
  - DOMAIN-SUFFIX,abchina.com,DIRECT
  - DOMAIN-SUFFIX,gov.cn,DIRECT
  # 强制将核心 AI 服务指向手动指定的策略组（注意：名称需与你机场订阅里的组名一致，如 🇺🇸 美国节点 或 PROXY）
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,chatgpt.com,PROXY
  - DOMAIN-SUFFIX,oaistatic.com,PROXY
  - DOMAIN-SUFFIX,oaiusercontent.com,PROXY
  - DOMAIN-SUFFIX,anthropic.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,gemini.google.com,PROXY
  - DOMAIN-SUFFIX,aistudio.google.com,PROXY
  - DOMAIN-SUFFIX,cursor.sh,PROXY
  - DOMAIN-SUFFIX,cursor.com,PROXY
```

**避坑提示**：`prepend-rules` 里最后一段的策略组名称（上面写的是 `PROXY`）必须严格对应你当前机场配置文件里实际存在的组名（比如有些机场叫 `🚀 节点选择`，有些叫 `Proxy`）。你可以先在 Stash 的「策略」页看一眼主选择组的准确名字（包括 emoji 和空格），再原样填进去。

### 4.3 Fake-IP vs Redir-Host：解决微信推送延迟与局域网访问异常

Stash 默认启用 `fake-ip` 模式。它的原理是：当 App 请求解析 `www.google.com` 时，Stash 不等远程 DNS 返回真实 IP，立刻先塞给系统一个 `198.18.x.x` 的假 IP，等 App 把数据包发进虚拟网卡后，Stash 再根据假 IP 反查域名进行分流。好处是**响应速度极快、零 DNS 泄露**；坏处是极少数依赖真实 IP 校验的应用（如某些企业 VPN、内网 NAS、微信语音通话 STUN 打洞）遇到 `198.18.x.x` 会犯迷糊。

遇到这类问题，不需要彻底放弃 Fake-IP，只需要把对应域名加进上面覆写里的 `fake-ip-filter` 列表中即可。只有在遇到大面积局域网物联网设备（如米家、HomeKit 桥接）无法发现时，再考虑临时将 `enhanced-mode` 改为 `redir-host`。

---

## 五、Quantumult X（圈 X）四段式配置与高阶分流

Quantumult X 的定位和前两者不太一样：它不仅是个苹果机场客户端，更像是一台装在 iPhone 里的**可视化网络流量路由器 + 轻量级抓包重写引擎**。如果你的需求包含「把 YouTube、Netflix、ChatGPT、Telegram、Apple 服务拆成十几个带自定义图标的策略组，同时顺手屏蔽掉某些 App 的开屏广告和弹窗」，圈 X 的体验几乎没有对手。

### 5.1 看懂圈 X 的四段式架构

打开圈 X 底部右下角的风车图标 →「配置文件」→「编辑」，你会发现整个配置围绕四个远程模块展开：

1. **`[server_remote]`（远程节点订阅）**：放机场的订阅链接。
2. **`[filter_remote]`（远程分流规则）**：决定什么域名走哪个策略组。
3. **`[rewrite_remote]`（远程重写规则）**：修改 HTTP/HTTPS 请求头或响应体（用于去广告、重定向等）。
4. **`[policy]`（策略组定义）**：把节点按地区（香港、台湾、日本、新加坡、美国）自动正则筛选出来，供分流规则调用。

### 5.2 订阅导入与「资源解析器」解决格式不兼容

很多机场后台只提供了 Clash 或通用 Base64 订阅，直接填进 Quantumult X 的 `[server_remote]` 会提示无法解析或丢掉 VLESS/Trojan 参数。解决办法是配置社区维护的 **资源解析器（Resource Parser）**：

1. 在圈 X 设置页找到「其他设置」→「资源解析器」，填入可靠的开源解析器脚本 URL（例如经典维护的 `resource-parser.js`）。
2. 进入「节点」→「引用（订阅）」→ 点击右上角 `+` 号。
3. 填入机场订阅链接，并勾选 **「资源解析器」** 开关。
4. 勾选「更新时自动移除无效节点」，点击保存。

圈 X 会在后台自动把机场的 Clash 或 V2Ray 订阅实时翻译成原生 QX 节点格式。不过需要注意一个现实限制：**Quantumult X 对部分极新的传输协议（如 Hysteria2、AnyTLS、部分 VLESS Reality 参数）支持度不如 Shadowrocket 和 Stash**。如果你主力机场已经全面转向 Hysteria2 或 Reality 节点，建议在圈 X 里测试确认节点能正常握手再决定是否作为主力，否则直接用 Shadowrocket 或 Stash 会少踩很多坑。

### 5.3 实用的地区正则自动分组与 AI 策略配置

在圈 X 的 `[policy]` 与 `[filter_remote]` 区块中，可以通过 `img-url` 和正则过滤把所有机场节点自动归类，哪怕以后换机场也不用重配分流：

```ini
[policy]
# 主代理选择组：优先走自动测速或手选地区
static=🚀 节点选择, ♻️ 自动选择, 🇭🇰 香港节点, 🇯🇵 日本节点, 🇸🇬 狮城节点, 🇺🇸 美国节点, direct
# 专门给 ChatGPT / Claude / Gemini 用的独立组，排除香港节点避免触发地区封锁
static=🤖 AI 服务, 🇺🇸 美国节点, 🇯🇵 日本节点, 🇸🇬 狮城节点
# 按节点名称关键词自动筛选的延迟优选组
url-latency-benchmark=♻️ 自动选择, server-tag-regex=(?!.*(剩余|到期|官网|重置)).*, check-interval=600, tolerance=50
url-latency-benchmark=🇭🇰 香港节点, server-tag-regex=(香港|HK|HongKong|🇭🇰), check-interval=600, tolerance=50
url-latency-benchmark=🇯🇵 日本节点, server-tag-regex=(日本|JP|Japan|东京|大阪|🇯🇵), check-interval=600, tolerance=50
url-latency-benchmark=🇸🇬 狮城节点, server-tag-regex=(新加坡|狮城|SG|Singapore|🇸🇬), check-interval=600, tolerance=50
url-latency-benchmark=🇺🇸 美国节点, server-tag-regex=(美国|US|United States|洛杉矶|硅谷|圣何塞|🇺🇸), check-interval=600, tolerance=50

[filter_local]
# 手动置顶高优先级 AI 规则，确保不被其他海外规则截胡
host-suffix, openai.com, 🤖 AI 服务
host-suffix, chatgpt.com, 🤖 AI 服务
host-suffix, oaistatic.com, 🤖 AI 服务
host-suffix, oaiusercontent.com, 🤖 AI 服务
host-suffix, anthropic.com, 🤖 AI 服务
host-suffix, claude.ai, 🤖 AI 服务
host-suffix, gemini.google.com, 🤖 AI 服务
host-suffix, aistudio.google.com, 🤖 AI 服务
# 强制直连与兜底
geoip, cn, direct
final, 🚀 节点选择
```

### 5.4 MITM 与重写脚本的安全边界

很多新手刚装上圈 X 就喜欢到处找「全网最强去广告合集」往 `[rewrite_remote]` 里塞，然后顺手在系统「设置」→「通用」→「关于本机」→「证书信任设置」里信任了自签名 CA 证书。这里必须提醒两点：

1. **只针对必要域名开启 `hostname` 解密**：绝对不要在 `[mitm]` 的 `hostname` 里写泛匹配 `*` 或银行、支付、密码管理器域名。MITM 本质是本地中间人解密 HTTPS 流量，开启范围越大，越容易触发金融 App 的证书锁定（SSL Pinning）报错，甚至带来不必要的隐私风险。
2. **控制重写数量保内存**：每多一条带复杂正则和 JavaScript 脚本的重写规则，都会直接吃掉 `NEPacketTunnelProvider` 宝贵的 50MB 内存配额。日常使用建议只保留 2~3 条经过社区长期验证的核心规则，千万别贪多。

---

## 六、iOS / iPadOS 高频故障排查与进阶调优手册

用苹果手机挂代理最让人头疼的，往往不是完全连不上，而是那些间歇性的「玄学故障」。下面按高频程度逐一给出根因和确定性的修复动作。更广泛的底层网络排查（如 DNS 污染、TLS 握手失败、运营商 QoS）可以结合 [代理网络排错手册](/guides/network-troubleshooting-handbook/) 一起对照。

### 6.1 症状一：锁屏几分钟或刷着刷着，状态栏 VPN 图标突然消失

**根因**：90% 是触发了 iOS 的 50MB 后台扩展内存限制（OOM Crash），剩下 10% 是机场节点 TCP 长连接被运营商防火墙超时掐断且未开启自动重连。

**排查与修复清单**：
1. **瘦身规则集**：检查你的配置里是不是引用了动辄 5 万~10 万行的巨型广告拦截列表（例如某些全量 hosts 广告库）。在移动端，广告规则建议控制在 1 万条以内，分流规则用精简版（总规则数压在 2 万条以下）。
2. **关闭重型日志和抓包**：在 Shadowrocket 的「数据」页关闭「开启日志记录」，在 Stash 中将 `log-level` 设为 `warning` 或 `error`，在 Quantumult X 中关闭平时用不到的 MITM 开关。
3. **开启「按需连接」**：让 iOS 系统在检测到隧道扩展意外退出时，自动在几百毫秒内拉起恢复连接。
4. **验证是否真的 OOM**：进入 iPhone「设置」→「隐私与安全性」→「分析与改进」→「分析数据」，搜索 `PacketTunnel` 或 `JetsamEvent`。如果里面出现大量带 `Shadowrocket` / `Stash` / `Quantumult` 字样的崩溃日志且标注 `per-process-limit`，那就是铁证如山的内存超限，必须精简规则。

### 6.2 症状二：微信发图片转圈、支付宝/网银提示「当前网络存在风险」

**根因**：
- 全局路由误开成了「代理（全局）」，导致国内 App 的流量全部跑到境外节点出口，触发银行风控。
- 开启了某些过于激进的广告拦截规则，把微信 CDN 或银行风控校验接口误杀了。
- 走了海外 DNS 去解析国内域名，返回了海外 CDN 节点 IP（比如把你导到了新加坡的腾讯机房）。

**修复动作**：
1. 确认路由模式处于「配置 / 规则模式」。
2. 打开客户端的「实时请求日志 / 抓包记录」，复现一次 App 报错，直接看哪条域名被标红（`REJECT`）或被分流到了境外节点（`PROXY`）。
3. 把该域名及其主域名添加到本地规则最顶部的 `DIRECT` 列表里。
4. 检查 DNS 配置：国内直连解析必须优先走 `223.5.5.5`、`119.29.29.29` 或对应 DoH，避免用 `8.8.8.8` 解析国内域名。

### 6.3 症状三：Wi-Fi 切 5G 或进出电梯后彻底断网，必须手动开关 VPN 才恢复

**根因**：网络接口切换（Network Path Change）时，旧的底层 socket 已经失效，但部分协议（尤其是传统 WebSocket 或未开启心跳保活的 TCP 隧道）会卡在半开状态等待系统超时。

**修复动作**：
- 在 Shadowrocket 中进入「设置」→「隧道」，确认开启了网络切换自动重置连接的相关选项（如「自动重连」/「按需连接」）。
- 优先使用支持连接迁移或快速握手的协议节点：例如基于 UDP 的 **Hysteria2**、**TUIC**，或轻量级的 **VLESS Reality**，它们在蜂窝与 Wi-Fi 切换时的恢复速度远胜于老旧的 VMess + WS + TLS。
- 如果机场节点同时提供了多组入口，优先选择支持 **IEPL / IPLC 专线** 或高质量 BGP 中转的线路，减少移动网络丢包导致的隧道假死。

### 6.4 症状四：iPhone 开个人热点给电脑/平板用，如何共享代理流量？

出差或没有 Wi-Fi 时，很多人会开 iPhone 个人热点给 MacBook、Windows 笔记本或 Switch 联网，但默认情况下连热点的设备**不会**走 iPhone 里的代理客户端。你可以用下面的方法打通：

1. **在 iPhone 客户端开启局域网共享**：
   - **Shadowrocket**：进入底部「设置」→「代理」→「代理共享」，打开 **「启用共享」**，记下页面显示的端口（默认通常是 `1082`）。
   - **Stash**：进入「设置」→ 开启 **「允许局域网连接」**（或覆写里 `allow-lan: true`），记下 HTTP/Mixed 端口（默认 `7890`）。
2. **连上 iPhone 个人热点后，在电脑/另一台设备上配置代理**：
   - iPhone 个人热点的默认网关 IP 几乎固定为 `172.20.10.1`（可以在连上热点的设备 Wi-Fi 详情里看「路由器 / 网关」地址确认）。
   - 在 macOS / Windows / iPad 的 Wi-Fi 详情页里找到「配置代理」→ 选择「手动」→ 服务器填 `172.20.10.1`，端口填刚才记下的 `1082`（小火箭）或 `7890`（Stash）。
3. **注意事项**：使用完毕断开热点后，记得把电脑/平板上的手动代理关掉，否则连上别的 Wi-Fi 会无法上网；同时热点共享代理期间，保持 iPhone 代理客户端运行且电量充足。

### 6.5 症状五：iPadOS 与 Apple Silicon Mac 的配置同步

如果你手里同时有 iPhone、iPad 甚至 M 芯片的 MacBook：
- **Shadowrocket** 支持在「设置」→「iCloud」里开启同步，自动把订阅列表、自建节点、自定义配置文件同步到同一 Apple ID 下的 iPad 上，省去重复配置。
- **Stash** 除了支持 iCloud 同步配置文件与覆写脚本外，还提供独立的 macOS 版本（或 iPad 版在 M 系列 Mac 上运行），适合想要全苹果全家桶统一 Clash 规则体验的用户。
- 注意区分多设备同时在线的限制：大部分机场对同时在线设备数（IP 数）有限制，如果你家宽带下手机、平板、电脑共用同一个公网出口 IP，通常只算 1 个 IP；但如果你在公司、家里、移动 5G 多端同时跑，下单前务必看清套餐的在线设备限制，也可以到 [机场优惠码与套餐汇总](/coupons/) 对比各家在多设备并发上的政策。

---

## 七、总结：不同需求用户的最终配置落地方案

回到最实际的选择问题，不要被网上各种花哨的配置教程带偏，按你的日常使用习惯对号入座即可：

- **追求省心、省电、全协议通吃**：直接上 **Shadowrocket（小火箭）**。订阅选「打开时更新」，全局路由固定「配置」，换一份精简清晰的 `.conf` 分流规则，测速改用 `CONNECT`，打开「按需连接」，基本可以做到装完一年不用管。
- **桌面端重度 Clash / Mihomo 用户**：直接上 **Stash**。导入 Clash 订阅后，用一份几十行的本地 `Override` 覆写管住自己的 AI 规则、国内银行直连和 `fake-ip-filter`，以后换机场只需要换一条 URL，整个手机端的分流体验无缝迁移。
- **需要极致分流可视化与轻量重写去广告**：选择 **Quantumult X**。利用资源解析器接入订阅，用正则自动按地区建好策略组，严格克制 MITM 解密域名范围和重写脚本数量，既能玩出花样又能稳稳压在 50MB 内存红线之下。

如果你手里还有 Android 备用机或者 Linux 开发机，接下来可以继续查看 [Android 机场客户端实战（v2rayNG / Clash Meta / FlClash / sing-box）](/guides/android-clients-v2rayng-clash-flclash/) 与 [Linux 代理客户端与 systemd / Docker 实战指南](/guides/linux-proxy-clients-singbox-mihomo/)，把全平台的代理体验彻底拉齐。
