---
title: "macOS 机场客户端实战指南：Clash Verge Rev、Stash 与 sing-box 安装、权限与终端代理全解"
seoTitle: "Mac机场客户端推荐与教程：Clash Verge Rev Mac、Stash、sing-box与Apple Silicon终端代理配置 | TIMULU"
description: "专为 macOS 与 Apple Silicon（M1–M4）用户编写的机场客户端实战手册：深度对比 Clash Verge Rev、Stash 与 sing-box 选型，解决 Gatekeeper 报错、网络扩展授权、AirDrop/iCloud 冲突与 Zsh/Homebrew/SSH/OrbStack 终端代理配置。"
category: "客户端教程"
layoutStyle: "tutorial"
osTag: "macOS"
publishedAt: "2026-12-22"
updatedAt: "2026-12-22"
primaryKeyword: "Mac机场客户端"
keywords:
  - "Mac机场客户端"
  - "Mac机场"
  - "macOS机场"
  - "Clash Mac"
  - "Clash Verge Rev Mac"
  - "Stash Mac"
  - "sing-box Mac"
  - "Apple Silicon 权限与终端代理配置"
relatedGuides:
  - "clash-complete-guide"
  - "ai-airport-chatgpt-claude-gemini"
  - "windows-clients-clash-v2rayn"
  - "network-troubleshooting-handbook"
featured: false
faqs:
  - question: "Mac 上选免费的 Clash Verge Rev 还是付费的 Stash，或者开源极客向的 sing-box？"
    answer: "如果你想要免费开源、配置灵活且和 Windows/Linux 操作体验完全一致，首选 Clash Verge Rev（基于 Rust/Tauri 与 Mihomo 内核）。如果你追求极致原生 macOS 界面、低功耗、支持 iCloud 与 iPhone/iPad 无缝同步配置，且愿意一次付费省心，Stash Mac 体验非常出色。如果你偏好 App Store 一键安装或极简低内存 CLI 守护进程，且熟悉 JSON 规则集，sing-box（SFM / Homebrew CLI）是极佳选择。"
  - question: "在 Apple Silicon（M1/M2/M3/M4）Mac 上安装 Clash Verge Rev 提示“已损坏，无法打开，你应该将它移到废纸篓”怎么办？"
    answer: "这并非安装包真的损坏，而是开源软件未经过 Apple 付费开发者公证（Notarization），触发了 macOS Gatekeeper 隔离属性拦截。确认安装包来自官方 GitHub Releases 且选对了 aarch64.dmg 后，打开终端执行 sudo xattr -rd com.apple.quarantine \"/Applications/Clash Verge.app\" 即可正常打开。"
  - question: "为什么开了 Mac 代理后，AirDrop 隔空投送、通用控制、接力或 iCloud 私有中继变慢甚至失效？"
    answer: "两个常见原因：第一，如果开了 TUN 模式且未把 *.local、apple.com 本地发现与私有中继域名妥善处理，虚拟网卡会干扰局域网 Bonjour/mDNS 广播和点对点直连；第二，iCloud 私有中继（Private Relay）本质上是苹果自带的双跳加密代理，和第三方机场代理叠在一起极易产生冲突。日常使用代理时，建议在系统设置中关闭 iCloud 私有中继，并在 Clash/Stash 中保留局域网跳过与 fake-ip-filter 白名单。"
  - question: "macOS 系统升级（例如升级到新的大版本）后，原本正常的 TUN 模式突然打不开或没流量了怎么修？"
    answer: "macOS 每次大版本更新往往会重置网络扩展权限或变动系统签名校验。排查步骤：第一，把 Clash Verge Rev、Stash 或 SFM 升级到最新版本；第二，去系统设置 -> 隐私与安全性（或 VPN 与设备管理）里重新允许被拦截的系统扩展/后台登录项；第三，在 Clash Verge Rev 里卸载并重新安装 Service Mode（特权辅助工具）后再开 TUN。"
  - question: "Mac 终端里的 brew install、git clone、curl、Claude Code 和 Codex 为什么不走系统代理？"
    answer: "macOS 的系统代理配置（networksetup）主要作用于 Safari、Chrome、Electron 应用等遵循 CFNetwork/系统代理的图形软件，而 Zsh 终端里的 Homebrew、Git、SSH、curl、Python、Node.js 默认不会自动读取系统代理。解决办法是在 ~/.zshrc 中配置 proxy_on / proxy_off 环境变量快捷函数，或者直接在客户端开启 TUN / 增强模式接管全系统流量。"
  - question: "退出 Clash Mac 客户端后，Safari 和 Chrome 连国内网站也打不开了怎么一键恢复？"
    answer: "说明异常退出导致系统网络接口上的 HTTP/HTTPS/SOCKS 代理开关残留。可以在系统设置 -> 网络 -> Wi-Fi -> 详细信息 -> 代理里手动关闭三个开关，也可以直接在终端运行 networksetup -setwebproxystate Wi-Fi off && networksetup -setsecurewebproxystate Wi-Fi off && networksetup -setsocksfirewallproxystate Wi-Fi off 一秒清理干净。"
---

如果你刚从 Windows 换到 MacBook，或者手里已经用着一台 M1/M2/M3/M4 芯片的 Apple Silicon Mac 每天写代码、跑 AI、做设计，你会很快发现：**macOS 的代理客户端生态比 Windows 精致得多，但苹果的权限机制和系统网络栈也“拧巴”得多。**

刚从 GitHub 下载完安装包，双击就弹窗说“应用已损坏，移到废纸篓”；好不容易装上了，开了代理发现终端里 `brew update` 纹丝不动、`git push` 卡死超时；一开 TUN 模式，AirDrop 传文件变慢、接力失灵，甚至系统升级完直接整个虚拟网卡挂掉。

这篇实战教程专门针对 macOS（以 Apple Silicon 为主，兼顾 Intel Mac）编写。我们把目前 Mac 端最值得用的三套方案——**Clash Verge Rev Mac**、**Stash Mac** 与 **sing-box（SFM / CLI）**——从安装避坑、订阅导入、权限授权，到苹果生态冲突排查和 Zsh 开发者工具链代理配置，一次性理顺。

---

## 一、macOS 代理生态全景：免费开源与商业原生怎么选？

macOS 上早已不需要去找停更的 ClashX 或 Clash for Windows。目前真正活跃、适配最新 macOS 系统安全模型和现代协议（VLESS Reality、Hysteria2、TUIC v5、AnyTLS）的客户端，清晰地分成三个阵营：

| 客户端 | 收费模式 | 底层内核 | 核心优势 | 适合哪类 Mac 用户 |
| --- | --- | --- | --- | --- |
| **Clash Verge Rev** | 免费开源 | Mihomo（Clash Meta） | 跨平台体验统一、支持覆写脚本与 Merge、社区生态最活跃、Rust + Tauri 轻量高效 | 预算零门槛、Windows/Mac 双持、喜欢深度折腾规则和 AI 独立策略组的用户 |
| **Stash Mac** | 商业付费（买断/订阅制，与 iOS 分开或套装） | 自研兼容 Clash 引擎 | **100% 原生 SwiftUI**、极低功耗不掉电、iCloud 自动同步 iPhone/iPad/Mac 配置、支持原生 Network Extension、支持 MITM 与脚本重写 | 苹果全家桶用户、追求极致优雅原生体验、不想折腾命令行权限与系统服务的职场/开发者 |
| **sing-box（SFM / CLI）** | 免费开源（App Store 版免费） | sing-box | 极简原生、内存占用极低、`.srs` 二进制规则集性能极强、同时支持 App Store 图形版（SFM）与 Homebrew 命令行后台运行 | 极客开发者、服务器/Mac Mini 长期挂机用户、习惯自维护 JSON 配置的高级玩家 |
| **Mihomo Party** | 免费开源 | Mihomo | 开箱即用预设丰富，内置覆写、内核切换与分流向导 | 想要比 Clash Verge Rev 更“保姆级”可视化配置项的开源用户 |

**选型建议**：
- 想**免费且功能一步到位** -> 直接上 **Clash Verge Rev Mac**；
- 想**苹果全家桶一劳永逸、省电省心** -> 上 **Stash Mac**；
- 在 Mac Mini / Mac Studio 上跑后台服务或追求**极致轻量** -> 选 **sing-box**。

无论选哪款客户端，底层的线路质量和节点干净度都取决于你接入的机场。如果你还在挑选支持标准 Clash / sing-box 订阅的 IEPL 专线机场，可以先对照本站的 [2026—2027 年度机场推荐榜](/rankings/) 或 [多品牌横向对比](/compare/)，例如明确提供 IEPL 专线与多周期套餐的 [光年梯](/airports/guangnianti/) 和 [极连云](/airports/jilianyun/)，先用低门槛月付在本地网络验证稳定度。

---

## 二、Clash Verge Rev Mac 版完整配置实战

### 2.1 Apple Silicon 与 Intel 架构安装包千万别下错

前往 Clash Verge Rev 官方 GitHub Releases（`clash-verge-rev/clash-verge-rev`）下载 `.dmg` 安装包时，务必先点屏幕左上角苹果图标 ->「关于本机」确认芯片类型：
- **M1 / M2 / M3 / M4 系列（Apple Silicon）**：必须下载带 **`aarch64.dmg`** 后缀的安装包（例如 `Clash.Verge_2.x.x_aarch64.dmg`）。原生 ARM64 运行速度极快且发热量极低，千万别错下 `x64` 去走 Rosetta 2 转译。
- **老款 Intel 芯片 Mac**：下载带 **`x64.dmg`** 后缀的安装包。

### 2.2 解决“已损坏，无法打开”的 Gatekeeper 拦截

把 `.dmg` 里的 `Clash Verge.app` 拖进 `Applications（应用程序）` 文件夹后，首次双击极有可能弹出警告：**“Clash Verge”已损坏，无法打开。你应该将它移到废纸篓。**

不要慌，这是因为开源项目没有每年向苹果缴纳开发者公证费，macOS 给从浏览器下载的文件打上了 `com.apple.quarantine` 隔离标签。打开「终端（Terminal）」，执行下面这行命令解除隔离属性即可（输入密码时屏幕不显示星号，输完直接按回车）：

```bash
sudo xattr -rd com.apple.quarantine "/Applications/Clash Verge.app"
```

再次双击 `Clash Verge.app` 就能顺利启动。

### 2.3 导入机场订阅与开启系统代理 / TUN 模式

1. **导入订阅**：点击左侧「订阅（Profiles）」-> 粘贴机场后台的 Clash 订阅链接 -> 点击「导入」-> **单击选中**新生成的订阅卡片。关于 Rule/Global/Direct 模式与策略组划分，可同步参考 [Clash 订阅与分流完全指南](/guides/clash-complete-guide/)；重度使用 ChatGPT/Claude/Gemini 的用户强烈建议配合 [AI 机场与专用分流指南](/guides/ai-airport-chatgpt-claude-gemini/) 加入 AI 独立策略组覆写。
2. **开启系统代理**：点击左侧「设置」-> 打开 **「系统代理（System Proxy）」**，即可让 Safari、Chrome、Arc、Telegram 等桌面应用立刻走分流。默认混合端口通常为 `7897`。
3. **开启 TUN 虚拟网卡模式（全系统接管）**：
   - 在「设置 -> 系统设置」中找到 **「服务模式（Service Mode）」**，点击安装特权服务并输入 Mac 开机密码（或按 Touch ID）授权；
   - 服务模式显示激活后，打开 **「虚拟网卡模式（TUN Mode）」**；
   - 此时 macOS 会在底层拉起一张 `utun` 虚拟网卡，终端里的 `brew`、`git`、Codex CLI、Claude Code、Python、Docker/OrbStack 将自动走分流规则。

---

## 三、Stash Mac 深度配置指南：为什么苹果老用户偏爱它？

如果你用过 iOS 上的 Shadowrocket 或 Stash，切到 macOS 上用 **Stash Mac** 会有一种“终于回到原生世界”的丝滑感。它完全兼容 Clash YAML 订阅格式，但做了大量针对 macOS 系统特性的深度优化。

### 3.1 Stash 的四大原生杀手锏

1. **苹果原生 Network Extension（网络扩展）接管**：不同于开源客户端需要安装后台特权守护进程（Helper/Daemon），Stash 直接调用 macOS 官方的 `NEPacketTunnelProvider` 网络扩展接口实现类似 TUN 的透明代理。在系统「设置 -> VPN」中清晰可见，休眠唤醒后重连极快，几乎不出现僵尸进程或电量偷跑。
2. **iCloud 全家桶配置无缝同步**：在 Mac 上调教好一套带 AI 策略组、覆写规则和机场订阅的配置，打开 iCloud 同步，你手里的 iPhone 和 iPad 上的 Stash 会自动拿到一模一样的策略与规则。
3. **优雅的覆写（Override）机制**：Stash 支持订阅远程或本地的 `.stoverride` 文件，你可以把“AI 域名置顶分流”、“公司内网直连”、“广告屏蔽”拆成多个模块化覆写开关，随时一键启用或关闭，完全不污染机场原始订阅。
4. **低功耗与菜单栏极简控制**：原生 SwiftUI + 内存控制非常克制，在 MacBook Air 上挂一整天对续航几乎零感知；顶部菜单栏可以直接看实时网速、切换策略组节点和一键复制终端代理命令。

### 3.2 Stash Mac 快速上手流程

1. 安装并启动 Stash Mac，点击菜单栏图标打开主窗口；
2. 进入 **「配置文件（Profiles）」** -> 点击右上角 `+` -> 选择「从 URL 下载」，粘贴机场的 Clash 订阅链接，建议开启 **自动更新（例如每 12 小时）**；
3. 首次开启顶部开关（或进入「设置」开启 **「接管流量 / 透明代理」**）时，macOS 会弹出提示“Stash 想要添加 VPN 配置”，点击 **「允许」** 并通过 Touch ID 确认；如果系统提示网络扩展被阻止，前往 **系统设置 -> 隐私与安全性**，拉到最底部点击「允许」；
4. 在 **「策略组（Proxies）」** 页面，将日常组和 AI 组分别选好合适节点，顶部模式保持在 **「规则模式（Rule）」** 即可。
5. **开启“复制终端代理命令”**：点击菜单栏 Stash 图标，可以直接点击「复制终端代理命令」，粘贴到终端就能临时让当前 Shell 走 Stash 的 HTTP/SOCKS 端口（默认一般为 `7890` 或自定义端口）。

### 3.3 Stash Mac 进阶：用 `.stoverride` 模块化覆写管理 AI 与内网规则

Stash 最好用的特性之一，就是把覆写做成独立的 `.stoverride` YAML 文件，挂载在配置上开关自如。下面给出一个专门为 Mac 办公与 AI 场景设计的极简 `.stoverride` 模板，你可以直接保存为本地文件并在 Stash 的「覆写（Override）」里导入启用：

```yaml
name: "Mac 办公与 AI 增强覆写"
desc: "独立锁定 OpenAI / Claude / Gemini 出口，保护 AirDrop 与公司内网直连"

# 1. 补充 DNS 白名单，保护苹果生态本地发现与常见内网
dns:
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.localhost"
    - "time.apple.com"
    - "*.icloud.com"
    - "swscan.apple.com"
    - "mesu.apple.com"

# 2. 置顶精准分流规则（确保在机场默认规则之前命中）
rules:
  # 屏蔽 iCloud 私有中继冲突，让 Safari 正常走 Stash 分流
  - DOMAIN,mask.icloud.com,REJECT
  - DOMAIN,mask-h2.icloud.com,REJECT
  # 强制直连本地与公司内网
  - DOMAIN-SUFFIX,local,DIRECT
  - IP-CIDR,169.254.0.0/16,DIRECT,no-resolve
  # AI 平台强制归入你的 AI 策略组（将「AI专用」改为你订阅里的实际组名）
  - DOMAIN-SUFFIX,openai.com,AI专用
  - DOMAIN-SUFFIX,chatgpt.com,AI专用
  - DOMAIN-SUFFIX,oaiusercontent.com,AI专用
  - DOMAIN-SUFFIX,anthropic.com,AI专用
  - DOMAIN-SUFFIX,claude.ai,AI专用
  - DOMAIN-SUFFIX,gemini.google.com,AI专用
  - DOMAIN-SUFFIX,aistudio.google.com,AI专用
  - DOMAIN-SUFFIX,generativelanguage.googleapis.com,AI专用
```

启用覆写后，即使机场订阅每天自动刷新节点列表，你的 AI 分流和苹果生态保护规则也永远不会丢失。

---

## 四、sing-box（SFM / CLI）在 macOS 上的极简与极客玩法

如果你对 Electron/Tauri 桌面壳无感，或者希望在常年开机的 Mac Mini 上跑一个内存只占二三十 MB、启动毫秒级、原生支持所有现代前沿协议的代理内核，**sing-box** 就是当前开源界的技术天花板。

在 macOS 上使用 sing-box 有两种主流形态：

### 4.1 形态 A：SFM（sing-box for macOS）图形客户端

- **获取方式**：直接在外区 Mac App Store 搜索 **`sing-box`**（官方名为 `sing-box VT` / SFM），或者在官方 GitHub Releases（`SagerNet/sing-box`）下载 standalone `.dmg`。
- **特点**：同样基于苹果官方 Network Extension，原生 Swift 界面，非常干净；支持导入远程 JSON 配置文件（如果机场提供原生 sing-box 订阅链接，直接导入即可；如果机场只提供 Clash/通用订阅，可配合开源 `sub-store` 生成标准的 sing-box JSON 与 `.srs` 二进制规则集）。
- **核心优势**：sing-box 放弃了老旧庞大、拖慢内存的文本规则集，全面采用编译后的 **`.srs` 二进制规则集**，即使加载几十万条域名与 IP 规则，内存占用依然极低且匹配速度极快。

### 4.2 形态 B：Homebrew 安装 `sing-box` CLI 作为后台守护服务

对于重度终端开发者或 Mac Mini 软路由/旁路由玩家，直接用 Homebrew 装 CLI 版本更加纯粹：

```bash
# 1. 通过 Homebrew 安装 sing-box
brew install sing-box

# 2. 验证配置文件语法是否正确
sing-box check -c ~/.config/sing-box/config.json

# 3. 前台测试运行（查看实时日志）
sing-box run -c ~/.config/sing-box/config.json

# 4. 确认无误后，作为后台常驻服务启动（开机自启）
brew services start sing-box
```

一个极简的 sing-box 本地入站片段示例（混合端口 `7897` + 开启 sniffing 协议嗅探）：

```json
{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7897,
      "sniff": true,
      "sniff_override_destination": true
    }
  ]
}
```

配合 `launchd` 或 `brew services` 托管之后，你的 Mac 后台就拥有了一个极其稳健、无任何 GUI 内存负担的现代代理核心。

---

## 五、Apple Silicon 权限机制、macOS 网络栈与苹果生态排坑

macOS 独有的安全机制和苹果生态联动功能，经常会和代理软件产生微妙摩擦。下面这 4 个坑几乎每个 Mac 用户都会踩到至少一个，提前处理好能省下大量排查时间。

### 5.1 坑一：AirDrop 隔空投送、通用控制、Handoff 接力变慢或失联

**现象**：开了 TUN 模式之后，iPhone 给 Mac 隔空投送照片一直“等待中”，或者 iPad 随航/通用控制连不上。
**根因**：苹果生态的本地发现高度依赖 **mDNS（`.local`）**、AWDL 点对点直连接口以及局域网组播。如果 TUN 模式把局域网段或 `.local` 域名卷进了 Fake-IP 映射，设备间握手就会失败。
**解法**：
1. 在 Clash / Stash 的 DNS `fake-ip-filter` 中确保包含 `"*.local"`、`"*.lan"`、`"*.apple.com"`（或至少保留 `"time.apple.com"`、`"*.icloud.com"` 相关本地解析规则）；
2. 在客户端的 TUN 设置中，确认开启了 **「自动排除局域网路由（Exclude LAN / Auto Route 默认跳过私有网段）」**，不要把 `169.254.0.0/16`（链路本地地址，苹果设备直连高频使用）和 `224.0.0.0/4`（组播段）塞进代理隧道。

### 5.2 坑二：iCloud 私有中继（Private Relay）与代理双重冲突

**现象**：Safari 打不开网页、频繁提示“无法安全连接”，或者明明切了美国节点但 Safari 访问 AI 网站依然报地区异常。
**根因**：iCloud+ 自带的“私有中继”会接管 Safari 的流量走苹果与 Cloudflare 的双跳加密中继，这会直接和本地代理的规则分流、DNS 劫持打架。
**解法**：打开 **系统设置 -> 顶部 Apple ID -> iCloud -> 私有中继**，将其关闭（或者至少在代理规则中将 `mask.icloud.com` 与 `mask-h2.icloud.com` 设为 `REJECT`，通知 Safari 优雅回退到标准网络通道由你的 Clash/Stash 接管）。

### 5.3 坑三：异常退出导致系统代理残留、全机断网

**现象**：强退软件或更新重启后，Safari 和 Chrome 连国内网站都报错无法连接代理服务器。
**排查与一键修复**：打开终端，用 macOS 自带的 `networksetup` 命令查看当前 Wi-Fi 接口（如果是插网线的 Mac Studio/Mac Mini，把 `"Wi-Fi"` 换成 `"Ethernet"` 或用 `networksetup -listallnetworkservices` 查准确名称）的代理状态并一键关闭：

```bash
# 查看当前 Wi-Fi 的网页代理状态
networksetup -getwebproxy "Wi-Fi"

# 一键关闭 HTTP / HTTPS / SOCKS 系统代理残留
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

### 5.4 坑四：macOS 大版本升级后 TUN 失效与 DNS 排查

如果你刚升级完 macOS，发现开了代理却解析不了任何域名，先在终端运行下面两条诊断命令：

```bash
# 查看当前系统生效的所有 DNS 解析器（检查是否残留了失效的 198.18.0.2 或公司旧内网 DNS）
scutil --dns | head -n 40

# 刷新 macOS 系统 DNS 缓存
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

如果 `scutil --dns` 里出现异常残留，先在客户端关闭 TUN -> 卸载并重装 Service Mode（Stash/SFM 用户去系统设置 -> VPN 中删掉旧配置后重开开关），再刷新 DNS 缓存即可彻底恢复。更多全链路故障定位方法，可参阅 [网络排错与故障诊断实战手册](/guides/network-troubleshooting-handbook/)。

### 5.5 扩展坞有线/Wi-Fi 切换与局域网代理共享（给 Apple TV / PS5 / 手机用）

1. **插拔雷电扩展坞（USB-C 有线网卡）导致系统代理失效**：
   macOS 的系统代理开关是按**网络服务接口（Wi-Fi、USB 10/100/1000 LAN、Thunderbolt Bridge）**分别独立的。如果你在纯 Wi-Fi 状态下开了系统代理，回到工位一插雷电扩展坞切到有线网口，新接管流量的有线网口可能还没被自动写入代理设置。
   - **解法**：在 Clash Verge Rev / Stash 里切一下系统代理开关（或直接开 TUN / 增强模式，虚拟网卡接管不受物理网口切换影响）。
2. **用 Mac / Mac Mini 给同局域网的 Apple TV、PS5、Switch 或测试机共享代理**：
   - 在 Clash Verge Rev 设置里打开 **「允许局域网连接（Allow LAN）」**（Stash 在设置中开启「允许来自局域网的连接」）；
   - 去 **系统设置 -> 网络 -> 隐私与安全性 -> 防火墙**，确认防火墙没有拦截 `Clash Verge` / `verge-mihomo` / `Stash` 的入站连接；
   - 查看 Mac 的局域网 IP（终端运行 `ipconfig getifaddr en0` 获取 Wi-Fi IP，通常如 `192.168.1.50`）；
   - 在 PS5、Switch 或测试手机的 Wi-Fi 代理设置中，填入服务器 `192.168.1.50`、端口 `7897`（或 Stash 的 `7890`），即可瞬间共享 Mac 的高速 IEPL 专线与精细分流规则。
   - **安全提醒**：在咖啡厅、机场、酒店等公共 Wi-Fi 环境下，务必**关闭「允许局域网连接」**，防止同一热点下的陌生设备蹭用你的本地代理端口。

---

## 六、macOS 开发者终端与工具链代理全解

对于把 Mac 当主力开发机的程序员来说，配好浏览器只是 30% 的工作，真正每天提效的是终端和工具链的无缝代理。

### 6.1 Zsh 终端一键开关（`~/.zshrc` 必备）

如果你平时只开系统代理、不开 TUN 模式，或者想在需要时精确控制某个终端窗口的出口，把下面这段脚本追加到 `~/.zshrc` 中（以 Clash Verge Rev 默认端口 `7897` 为例；用 Stash 默认 `7890` 的话把 `7897` 改成 `7890`）：

```zsh
# --- macOS 终端代理快捷开关 ---
proxy_on() {
  local port="${1:-7897}"
  export http_proxy="http://127.0.0.1:${port}"
  export https_proxy="http://127.0.0.1:${port}"
  export all_proxy="socks5://127.0.0.1:${port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export NO_PROXY="localhost,127.0.0.1,::1,.local,192.168.0.0/16,10.0.0.0/8,172.16.0.0/12"
  echo "✅ Terminal proxy enabled on 127.0.0.1:${port}"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY NO_PROXY
  echo "🛑 Terminal proxy disabled"
}

proxy_status() {
  echo "HTTPS_PROXY=${HTTPS_PROXY:-<unset>}"
  curl -s --max-time 5 https://ipinfo.io/json || echo "Request failed"
}
```

保存后执行 `source ~/.zshrc`。以后在终端里：
- 敲 `proxy_on` 开启当前窗口代理（也支持传参，例如 `proxy_on 7890` 临时连另一个端口）；
- 敲 `proxy_status` 一眼查看当前终端真实出口 IP、国家和运营商；
- 敲 `proxy_off` 随时恢复直连。

### 6.2 Homebrew / Git / SSH over Proxy 实战配置

1. **Homebrew（`brew install` / `brew update`）**：
   Homebrew 完整尊重 `ALL_PROXY` 和 `HTTPS_PROXY`。只要当前终端执行过 `proxy_on`（或者客户端开了 TUN），`brew` 就会瞬间满速拉取 GitHub 和 Bottle 镜像，不再需要折腾各种第三方国内镜像源导致版本滞后。
2. **Git SSH 走本地 SOCKS5 代理（解决 `git@github.com` 推送卡死）**：
   macOS 自带 BSD 版 `nc`（netcat），不需要额外装任何工具，就能让 SSH 流量精准穿过本地 SOCKS5 代理。编辑 `~/.ssh/config`：

   ```sshconfig
   Host github.com
     HostName ssh.github.com
     User git
     Port 443
     # 通过本地代理端口转发（Clash Verge Rev 默认 7897，Stash 默认 7890）
     ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
   ```

   配完之后测试 `ssh -T git@github.com`，看到 `Hi <username>! You've successfully authenticated` 即大功告成。注意：如果你平时不开代理、只在某些时候连，或者已经开了 TUN 模式，可以把 `ProxyCommand` 注释掉，仅保留 `HostName ssh.github.com` 与 `Port 443` 也能显著提升稳定性。
3. **OrbStack / Docker Desktop 代理适配**：
   在 Apple Silicon Mac 上，强烈推荐用 **OrbStack** 替代笨重的 Docker Desktop。OrbStack 对 macOS 系统代理和 TUN 模式的继承做得非常出色：只要你在宿主机开启了系统代理或 TUN 模式，OrbStack 容器内部拉取 `docker.io`、`ghcr.io`、`gcr.io` 镜像以及访问外部 API 通常开箱即用，无需手动在 Daemon JSON 里硬编码宿主机 IP。如果仍遇到拉取超时，请检查你的 Clash 规则里是否把 `docker.io`、`cloudflarestorage.com` 和 `ghcr.io` 放进了代理组。
4. **Python / Node.js / Claude Code / Codex CLI**：
   配合 `proxy_on` 或 TUN 模式即可稳定运行。特别提醒：如果在本地跑了 Ollama、LM Studio 或本地 MCP Server，一定要保留上面 `proxy_on` 函数里的 `NO_PROXY="localhost,127.0.0.1,::1,..."`，防止本地模型调用被误转进代理端口报 502。更多 AI 工具链的深度排错，请直接查阅 [AI 机场与网络环境实战指南](/guides/ai-airport-chatgpt-claude-gemini/)。

---

## 七、Mac 用户的长期省心配置清单

把 Mac 的网络环境打磨好之后，平时几乎感受不到代理软件的存在，却能时刻享受丝滑的全球研发与 AI 体验。最后给你一份 5 条落地检查清单：

1. **选对芯片原生包**：Apple Silicon（M1–M4）一律认准 `aarch64` / Universal 原生版本，拒绝 Rosetta 2 转译浪费续航。
2. **明确客户端分工**：免费开源选 **Clash Verge Rev**，追求原生省电与 iPhone/iPad iCloud 同步选 **Stash Mac**，极简后台常驻选 **sing-box**。
3. **关掉冲突源**：停用 iCloud 私有中继，给 `fake-ip-filter` 留好 `.local` 和局域网白名单，保护 AirDrop 与通用控制。
4. **打通终端与 AI 分流**：把 `proxy_on` / `proxy_off` 写进 `~/.zshrc`，同时给 ChatGPT、Claude、Gemini 配好独立的 `select` 固定节点策略组，杜绝香港出口回落。
5. **线路架构做双保险**：主力选明确标注 IEPL 专线的服务商，再配一个不限时小流量包做热备（可在 [年度推荐榜](/rankings/) 与 [机场对比工具](/compare/) 中按月付/年付成本自由组合），出差、居家、公司多网络切换都不掉链子。
