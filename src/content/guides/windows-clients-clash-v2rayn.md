---
title: "Windows 机场客户端实战指南：Clash Verge Rev 与 v2rayN 安装、订阅、TUN 模式与排错全解"
seoTitle: "Windows机场客户端教程：Clash Verge Rev与V2RayN怎么添加订阅、TUN模式及端口排错 | TIMULU"
description: "专为 Windows 10/11 用户与开发者编写的代理客户端实战教程：深度对比 Clash Verge Rev 与 v2rayN 选型，完整演示订阅导入、Service Mode 与 TUN 虚拟网卡、WSL2 镜像代理、以及防火墙、端口冲突与断网残留排错。"
category: "客户端教程"
layoutStyle: "tutorial"
osTag: "Windows"
publishedAt: "2026-12-22"
updatedAt: "2026-12-22"
primaryKeyword: "Windows机场客户端"
keywords:
  - "Windows机场客户端"
  - "Windows机场"
  - "Clash Verge Rev"
  - "V2RayN机场"
  - "V2RayN怎么添加订阅"
  - "Windows系统代理与TUN模式"
  - "防火墙与端口冲突排查"
relatedGuides:
  - "clash-complete-guide"
  - "ai-airport-chatgpt-claude-gemini"
  - "macos-clients-clash-stash-singbox"
  - "network-troubleshooting-handbook"
featured: false
faqs:
  - question: "Windows 上到底选 Clash Verge Rev 还是 v2rayN？"
    answer: "如果你使用的是提供标准 Clash/Mihomo 订阅的主流机场，且需要给 ChatGPT、Claude、流媒体和国内网站做精细化多策略组分流，优先选 Clash Verge Rev，界面直观且规则覆写极其方便。如果你经常导入单条 VLESS/VMess/Shadowsocks/Hysteria2 节点链接、喜欢轻量绿色免安装压缩包，或者需要自由切换 Xray-core 与 sing-box 内核，v2rayN 是无可替代的利器。很多开发者电脑上会同时装这两个软件，平时开一个，另一个备用。"
  - question: "v2rayN 解压后双击没反应，或者提示缺少 .NET 运行时怎么办？"
    answer: "第一，下载时务必认准 GitHub Releases 里带 With-Core（含内核）的完整压缩包，否则缺少 Xray/sing-box 核心无法启动代理；第二，v2rayN 依赖 .NET 8 Desktop Runtime，如果是全新安装的精简版 Windows 10/11，按弹窗提示从微软官方下载安装 .NET Desktop Runtime x64 即可；第三，绝对不要把 v2rayN 解压到 C:\\Program Files 等受权限保护的系统目录，也不要放在含特殊字符的深层路径下，推荐放在 D:\\Tools\\v2rayN。"
  - question: "为什么在 Windows 上开启了系统代理，微软商店、PowerShell、Git 和游戏还是连不上？"
    answer: "Windows 系统代理基于 WinINet 接口，主要对 Chrome、Edge、Firefox 等浏览器生效。PowerShell、CMD、WSL2、UWP 微软商店应用以及绝大多数桌面游戏都不会读取 WinINet 系统代理。解决办法是在 Clash Verge Rev 中安装 Service Mode 后开启 TUN 模式，或在 v2rayN 中以管理员身份开启 Enable Tun，用虚拟网卡直接接管全系统流量。"
  - question: "退出代理软件后，整个 Windows 突然上不了网了（连国内网站都打不开）怎么恢复？"
    answer: "这是因为代理软件异常崩溃、被任务管理器强杀或直接关机时，没来得及把 Windows 注册表里的系统代理开关还原，导致浏览器还在傻傻地往已经关闭的 127.0.0.1:7897 或 10809 发请求。打开 Windows 设置 -> 网络和 Internet -> 代理 -> 手动设置代理 -> 点击编辑并关闭“使用代理服务器”，一秒即可恢复联网。"
  - question: "Clash Verge Rev 或 v2rayN 提示端口被占用（bind: address already in use），但找不到是哪个程序占用的？"
    answer: "在 Windows 10/11 上，除了其他代理软件占用外，最常见的隐形元凶是 Hyper-V、WSL2 和 Docker Desktop 触发的 Windows 动态保留端口段（Excluded Port Range）。在管理员 PowerShell 中运行 netsh interface ipv4 show excludedportrange protocol=tcp，如果 7897 或 10808 落在了保留段里，把客户端监听端口改到 20000 以上的冷门端口（例如 27897）即可永久解决。"
  - question: "Windows Defender 提示检测到木马把 xray.exe 或 mihomo.exe 删了怎么办？"
    answer: "开源代理内核因为具备加密隧道和流量转发特征，偶尔会被 Windows Defender 或第三方国产安全软件误报。只要确认你是从官方 GitHub Releases 下载的正版安装包，在 Windows 安全中心 -> 病毒和威胁防护 -> 排除项中将软件安装目录添加为文件夹排除项，再恢复或重新解压内核即可。"
---

在 Windows 平台上折腾代理客户端，最让人头疼的往往不是“软件不会点”，而是各种系统特有的怪脾气：

刚把订阅导入进去，提示端口被 Hyper-V 保留段占了；明明右下角开着系统代理，Chrome 能打开 YouTube，结果终端里的 `git push`、`pip install`、Codex CLI 和微软商店全在报超时；好不容易开了 TUN 模式，结果昨天还正常的电脑一觉醒来被 Windows Defender 悄悄删了内核；更经典的是某次没正常退出软件直接关机，第二天开机连百度都打不开了。

这篇指南就是为 Windows 10 / Windows 11 桌面用户和开发者写的**一站式避坑手册**。我们聚焦目前 Windows 生态里最靠谱的两款开源主力——**Clash Verge Rev** 与 **v2rayN**，从正版获取、订阅导入、TUN 虚拟网卡权限、WSL2 开发者适配，到防火墙与端口冲突排查，全部给出可直接照抄的实战操作。

---

## 一、Windows 机场客户端选型：Clash Verge Rev vs v2rayN 怎么选？

在已停更的 Clash for Windows 彻底退出历史舞台后，Windows 端的开源代理生态已经非常收敛，基本就是 **Clash Verge Rev**（Clash / Mihomo 阵营）与 **v2rayN**（Xray / sing-box 阵营）两强并立。

| 对比维度 | Clash Verge Rev | v2rayN |
| --- | --- | --- |
| **底层内核** | Mihomo（Clash Meta） | 多内核自由切换（Xray-core、sing-box、Mihomo 等） |
| **最擅长的订阅格式** | 标准 Clash YAML 订阅（自带完整策略组与分流规则） | V2Ray Base64 通用订阅、单条分享链接（`vless://`、`vmess://`、`ss://`、`hy2://`）、也兼容 Clash 转换 |
| **分流管理体验** | **极佳**。按地区/业务拆分策略组非常直观，适合同时给 ChatGPT、Claude、Gemini、日常浏览做独立固定分流 | 偏向节点列表管理 + 路由规则集（绕过大陆/全局/自定义路由），单节点切换、测真连接延迟非常顺手 |
| **安装包形态** | 标准安装版（`.exe` / `.msi`）或便携版，Rust + Tauri 界面现代流畅 | 绿色免安装 `.zip` 压缩包，解压即用，老牌极客最爱 |
| **TUN 模式体验** | 支持安装系统服务（Service Mode），一次授权后日常无需每次弹 UAC 管理员框 | 支持直接开启 Tun 模式（基于 sing-box 内核），需要管理员权限运行 |
| **典型适用人群** | 绝大多数商业机场用户、AI 重度分流用户、前 Clash for Windows 迁移用户 | 自建 VPS + 机场混用用户、喜欢极简轻量绿色软件的用户、需要调试 Xray/sing-box 协议细节的开发者 |

**实战建议**：如果你购买的是提供标准 Clash 订阅的 IEPL 专线机场（比如本站编辑推荐榜中的 [光年梯](/airports/guangnianti/)、[极连云](/airports/jilianyun/)，或其他在 [年度推荐榜](/rankings/) 中列出的多端兼容品牌），**首选 Clash Verge Rev**，因为它的策略组和多规则覆写能把 AI 节点和日常节点管理得井井有条；同时电脑里备一个解压好的 **v2rayN** 作为第二梯队工具，用来测试单节点真延迟或应急切通用订阅，几乎覆盖了 Windows 下的所有网络场景。

---

## 二、Clash Verge Rev Windows 完整部署实战

### 2.1 认准官方安装包与架构选择

下载 Clash Verge Rev 时，请直接前往其官方 GitHub Releases 页面（`clash-verge-rev/clash-verge-rev`），切勿在第三方中文软件下载站下载来路不明的 repack 版本。

在 Releases 文件列表中，常规 Intel / AMD 处理器的 Windows 电脑认准 **`x64-setup.exe`**（例如 `Clash.Verge_2.x.x_x64-setup.exe`）；如果你用的是高通骁龙芯片的 Windows ARM 笔记本（如 Surface Pro ARM），则下载 `arm64-setup.exe`。

安装过程直接一路下一步即可。安装目录建议保持默认或放在无中文、无空格的路径下（如 `D:\Apps\Clash Verge`）。

### 2.2 导入机场订阅与激活配置

1. 打开 Clash Verge Rev，在左侧栏点击 **「订阅（Profiles）」**。
2. 去你的机场后台复制 **Clash 订阅链接**，粘贴进顶部输入框，点击 **「导入（Import）」**。
3. 导入成功后，**单击选中新生成的订阅卡片**使其处于激活状态。
4. 切到左侧 **「代理（Proxies）」** 页面，顶部确认处于 **「规则（Rule）」** 模式，点击各策略组右侧的测速图标检查节点连通性。关于 Rule/Global/Direct 模式与策略组的高级玩法，可以直接参考 [Clash 订阅与分流完全指南](/guides/clash-complete-guide/)。

### 2.3 开启系统代理 vs 安装 Service Mode + TUN 模式

切到左侧 **「设置（Settings）」** -> **「系统设置」**：

- **仅需浏览器上网**：直接打开 **「系统代理（System Proxy）」** 开关即可。此时托盘图标会高亮变色，默认监听端口通常为 `7897`（可在下方「Clash 设置」->「端口设置」里查看或修改）。
- **需要终端、游戏、AI CLI、微软商店全量接管（强烈推荐开发者开启）**：
  1. 在「系统设置」中找到 **「服务模式（Service Mode）」**，点击旁边的盾牌图标，点击 **安装（Install）**，在弹出的 Windows UAC 权限框中点“是”。
  2. 服务安装成功并显示为绿色激活状态后，再打开上方的 **「虚拟网卡模式（TUN Mode）」** 开关。
  3. 此时去 Windows「控制面板 -> 网络连接」里，你会看到多了一张名为 `Mihomo` 的虚拟网卡，这意味着本机三层流量已经被 Clash 规则引擎无缝接管。

> **为什么一定要装 Service Mode 而不是每次“以管理员身份运行”软件？**
> 一方面，安装了系统服务后，你可以正常开启“开机自启”，不用每次开机都被 Windows UAC 弹窗拦在外面；另一方面，GUI 界面依然运行在普通用户权限下，只有底层的 Mihomo 内核通过特权服务操作虚拟网卡，安全边界更清晰，也避免了拖拽文件或调用浏览器时出现权限隔离问题。

---

## 三、v2rayN 完整安装与订阅配置指南（V2RayN 怎么添加订阅）

很多机场同时提供 V2Ray 通用订阅，或者你手里有一些自建节点链接，这时候 **v2rayN** 就是 Windows 上最好用的瑞士军刀。

### 3.1 下载完整包与解压避坑

前往 v2rayN 官方 GitHub Releases（`2dust/v2rayN`），重点看清文件名：
- **新手与常规用户务必下载 `v2rayN-windows-64-With-Core.zip`**（包含 `Xray-core`、`sing-box`、`mihomo` 等核心文件）；
- 不要错下体积很小的纯壳版 `v2rayN-windows-64.zip`，那个版本里面没有内核，导入节点后点了代理也没法通网。

解压时记住两条铁律：
1. **不要解压到 `C:\Program Files\` 或桌面**：系统盘受保护目录会导致 v2rayN 无法写入配置文件和更新 GeoIP/GeoSite 数据库，推荐直接解压到 **`D:\Tools\v2rayN`**。
2. 如果双击 `v2rayN.exe` 弹窗提示缺少 `.NET Desktop Runtime`，按提示下载安装微软官方的 **.NET 8 Desktop Runtime (x64)** 即可。

### 3.2 v2rayN 怎么添加订阅？（标准四步）

1. **打开订阅分组设置**：启动 v2rayN，点击顶部菜单栏的 **「订阅分组」->「订阅分组设置」**。
2. **添加机场订阅**：
   - 点击弹窗左上角的 **「添加」**；
   - **别名（Remarks）**：随便填一个好辨认的名字，比如 `光年梯-主力` 或 `极连云-备用`；
   - **可选地址（Url）**：把从机场后台复制过来的通用订阅链接粘贴进去；
   - **启用更新**：保持勾选，确认点击 **「确定」** 保存并关闭窗口。
3. **拉取节点列表**：回到主界面，点击顶部菜单 **「订阅分组」->「更新全部订阅（不通过代理）」**。等待底部日志栏提示更新完成后，主界面就会刷出所有可用节点。
   - *小技巧*：如果你当前本地网络直连拉取订阅超时，可以先连上另一个可用节点，然后点 **「更新全部订阅（通过代理）」**。
4. **选定活动节点并开启代理**：
   - 全选节点（`Ctrl + A`），按 `Ctrl + R` 执行 **「测试服务器真连接延迟」**（比普通 Tcping 准确得多，能直接筛出假在线的死节点）；
   - 在你想用的节点上点击鼠标右键 -> **「设为活动服务器」**（或选中后直接按 `Enter` 回车），节点左侧会出现高亮标记；
   - 看软件最底部的状态栏：将 **「系统代理」** 下拉框设为 **「自动配置系统代理」**，将 **「路由」** 设为 **「绕过大陆（Bypass Mainland）」**（或者使用你导入的自定义规则集）。

### 3.3 v2rayN 端口说明与开启 TUN 模式

- **默认监听端口**：在 v2rayN 最底部状态栏可以看到类似 `本地混合: 10808`（新版本合并为单一混合端口，同时支持 SOCKS5 和 HTTP；老版本常见 `socks: 10808`、`http: 10809`）。记住你界面底部实际显示的端口号，后面给终端配代理要用。
- **在 v2rayN 中开启 TUN 模式**：点击底部的 **「启用 Tun」** 开关（软件会自动请求以管理员权限重启，并调用内置的 `sing-box` 内核拉起虚拟网卡）。开启后，v2rayN 同样可以接管全系统终端、游戏和 UWP 应用流量。

### 3.4 在 v2rayN 里给 AI 或特定域名加自定义路由规则

如果你用 v2rayN 访问 ChatGPT、Claude 或 Gemini，想防止某些域名误走直连或强行指定走代理：
1. 点击顶部 **「设置」->「路由设置」**；
2. 选中当前启用的「绕过大陆」规则集，点击 **「编辑」**；
3. 新增一条规则：出站标签选 `proxy`，域名列表填入 `domain:openai.com,domain:chatgpt.com,domain:anthropic.com,domain:claude.ai,domain:gemini.google.com,domain:googleapis.com`，然后把这条规则**上移到顶部**保存并重启核心即可。

---

## 四、Windows 系统代理与 TUN 模式深度拆解

理解 Windows 网络栈的这两层机制，以后遇到“为什么 A 软件能通、B 软件不通”时，你 5 秒就能判断出根因。

### 4.1 WinINet 系统代理的“盲区”

当你打开「系统代理」时，客户端其实只是修改了 Windows 注册表里的 `HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings` 键值（把 `ProxyEnable` 设为 `1`，`ProxyServer` 设为 `127.0.0.1:7897`）。

它的局限性非常明显：
- **Chrome / Edge / Firefox**：完全遵守，开箱即用；
- **UWP 应用（微软商店、Xbox、OneNote UWP、Copilot 系统组件）**：Windows 出于沙盒安全策略，默认禁止 UWP 应用访问本机回环地址 `127.0.0.1`。如果你只开系统代理不开 TUN，微软商店就会一直转圈连不上。在 Clash Verge Rev 的「设置 -> 系统设置」里点击 **「UWP 工具（Enable Loopback）」**，一键勾选需要放行的 UWP 应用并保存，就能解除回环限制；
- **终端与命令行（PowerShell / CMD / Git / Python / Node / Winget）**：默认全部无视 WinINet 注册表设置。

### 4.2 TUN 模式虚拟网卡的优势与注意事项

开启 TUN 模式后，虚拟网卡会在 Windows 路由表中注入高优先级的路由条目（通常接管所有非局域网流量），直接把数据包从内核层拉进代理引擎：
- **彻底抹平应用差异**：UWP 应用、Steam/Xbox 客户端、PowerShell、Codex CLI、Claude Code、各种冷门桌面软件全部无缝享受分流；
- **支持 UDP 转发**：像 Discord 语音、Telegram 通话、QUIC（HTTP/3）以及部分联机游戏依赖 UDP，普通 HTTP 系统代理完全管不到 UDP，而 TUN 模式可以完整接管 UDP 流量（前提是你的机场节点本身开启了 UDP 转发支持）；
- **唯一需要注意的冲突场景**：如果你使用某些国产游戏加速器（如 UU、雷神等）或公司传统 VPN（EasyConnect、AnyConnect），它们同样会修改路由表或拉起虚拟网卡。**同一时间不要把两个 TUN/虚拟网卡工具叠在一起开**，打国服游戏或连公司 VPN 时，先顺手关掉代理客户端的 TUN 模式即可。

---

## 五、Windows 开发者专属：终端、Git、WSL2 与 Docker 代理适配

如果你平时在 Windows 上写代码、跑 AI Agent 或用 WSL2 开发，下面这几段配置建议直接收藏。

### 5.1 PowerShell 快捷代理开关（不开 TUN 时使用）

如果你因为公司内网原因不方便开 TUN，可以执行 `notepad $PROFILE` 打开你的 PowerShell 配置文件，粘贴以下函数（假设使用 Clash Verge Rev 默认端口 `7897`，v2rayN 用户改成 `10808` 或 `10809`）：

```powershell
function Set-Proxy {
    param([int]$Port = 7897)
    $env:HTTP_PROXY  = "http://127.0.0.1:$Port"
    $env:HTTPS_PROXY = "http://127.0.0.1:$Port"
    $env:ALL_PROXY   = "socks5://127.0.0.1:$Port"
    $env:NO_PROXY    = "localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
    Write-Host "[Proxy] 已启用 -> 127.0.0.1:$Port" -ForegroundColor Green
}

function Clear-Proxy {
    Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY, Env:NO_PROXY -ErrorAction SilentlyContinue
    Write-Host "[Proxy] 已关闭" -ForegroundColor Yellow
}
```

保存重启 PowerShell 后，需要拉包或跑 Codex/Claude Code 时敲一句 `Set-Proxy`，用完敲 `Clear-Proxy`，干净利落。

### 5.2 Git / npm / pip 常见代理避坑

- **Git 走 HTTPS 克隆仓库**：如果你开了 TUN 模式，不需要给 Git 配代理；如果没开 TUN，可以单独设置：
  ```powershell
  git config --global http.proxy http://127.0.0.1:7897
  git config --global https.proxy http://127.0.0.1:7897
  # 取消命令：
  # git config --global --unset http.proxy
  # git config --global --unset https.proxy
  ```
- **Git 走 SSH（`git@github.com`）卡死**：SSH 默认走 22 端口，某些宽带或代理配置下会超时。最简单的解法是在 `C:\Users\<你的用户名>\.ssh\config` 里改走 GitHub 的 443 端口（或配合 `connect.exe` 走本地代理）：
  ```sshconfig
  Host github.com
    Hostname ssh.github.com
    Port 443
    User git
  ```
- **别忘了清理陈旧的全局环境变量**：很多开发者早年为了修某个工具，在 Windows「系统环境变量」里写死了 `HTTP_PROXY=http://127.0.0.1:7890`，后来换了 Clash Verge Rev（默认 `7897`）或关了代理，结果 `pip`、`npm`、Python 全线报 `ProxyError`。遇到莫名其妙的代理报错，先在 PowerShell 里敲 `Get-ChildItem Env:*PROXY*` 查一眼是不是有历史残留。

### 5.3 WSL2 完美复用宿主机代理（Windows 11 必看）

早年 WSL2 默认用 NAT 虚拟交换机，每次重启宿主机 IP 都会变，还要在 Clash 里开“允许局域网连接”加 Windows 防火墙放行，极其折腾。

在 **Windows 11 22H2 及以上版本** 中，直接打开 `C:\Users\<你的用户名>\.wslconfig`（没有就新建一个），写入：

```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
dnsTunneling=true
```

然后在 PowerShell 中运行 `wsl --shutdown` 重启 WSL2。启用镜像网络模式（`mirrored`）后：
1. WSL2 直接共享 Windows 的回环地址，Ubuntu 里直接连 `127.0.0.1:7897` 就能访问宿主机代理；
2. 宿主机开启 Clash Verge Rev 的 TUN 模式时，WSL2 里的 `apt`、`curl`、`docker`、Claude Code 和 Codex 会自动无缝走代理分流，彻底告别防火墙折磨。

> **小提示**：如果你同时安装了 Docker Desktop，在 Docker Desktop -> Settings -> Resources -> Proxies 里确认没有填错陈旧端口；拉取海外镜像超时时，直接开启宿主机 TUN 模式或在 Docker 代理里填 `http://host.docker.internal:7897` 即可。

### 5.4 与公司 VPN（EasyConnect / AnyConnect / GlobalProtect）和游戏加速器共存

很多 Windows 办公本用户每天都要面临一个两难：白天需要连公司内网 VPN 查 Jira、看 GitLab、连测试环境数据库，同时又得开着 ChatGPT / Claude / Google 查文档。如果两个软件都去抢 Windows 的默认路由，结果往往是连上公司 VPN 后外网全断，或者开了 TUN 模式后公司内网全挂。

实操中最稳妥的共存方案分三种情况：

1. **优先方案：连公司 VPN 时关闭 TUN，仅保留“系统代理” + 内网直连规则**
   - 公司 VPN 接管的是三层虚拟网卡路由，而 Clash Verge Rev / v2rayN 的系统代理工作在应用层（WinINet）。
   - 关闭 TUN 模式后，公司内网的数据库客户端（DataGrip / Navicat）、SSH、内网远程桌面直接走公司 VPN 虚拟网卡；
   - 浏览器走系统代理，在你的 Clash Merge 覆写里把公司内网域名后缀（如 `DOMAIN-SUFFIX,corp.company.com,DIRECT`）和内网私网段（`IP-CIDR,10.0.0.0/8,DIRECT,no-resolve`、`IP-CIDR,172.16.0.0/12,DIRECT,no-resolve`）置顶设为 `DIRECT`，这样浏览器访问公司内网照样走公司 VPN，访问 ChatGPT 和 Google 则走你的机场节点，两边互不打架。
2. **如果公司 VPN 强制开启了全局路由劫持（把所有流量包括公网都拉回公司出口）**：
   - 这种情况下，你可以通过给浏览器装一个轻量代理切换插件（如 SwitchyOmega / ZeroOmega），专门把海外与 AI 流量指向 `127.0.0.1:7897`，同时确保你的机场入口服务器 IP 不被公司防火墙屏蔽。
3. **打国服或外服游戏使用 UU / 雷神等游戏加速器时**：
   - 商业游戏加速器通常会修改底层 LSP 或拉起独立 TUN/WFP 驱动。开加速器前，**先关闭 Clash Verge Rev 或 v2rayN 的 TUN 模式**（可以保留系统代理方便切屏查攻略），避免双重虚拟网卡嵌套导致游戏延迟暴增或掉线。

### 5.5 便携版（Portable）部署与多台 Windows 电脑无缝迁移

如果你经常在公司台式机、家里台式机和随身轻薄本之间切换，不想每台机器都重新配一遍 AI 规则覆写和 DNS 设置：

- **v2rayN 天然就是绿色便携版**：所有订阅、路由规则和设置都保存在解压目录的 `guiConfigs` 文件夹里。把整个 `D:\Tools\v2rayN` 文件夹打包拷到 U 盘或同步盘（注意别把带订阅 Token 的配置传到公开仓库），在另一台电脑解压直接运行即可。
- **Clash Verge Rev 开启便携模式**：在 Clash Verge Rev 下载页面的便携版压缩包解压后，或者在安装目录下新建一个名为 `.config/PORTABLE` 的空文件标记（具体以当前版本官方说明为准），它就会把配置目录从默认的 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev` 转移到程序同级目录下。或者更简单的方式：在客户端「设置 -> 杂项设置」里使用 **WebDAV 备份与恢复** 功能，把配置、覆写脚本和规则一键加密同步到坚果云或自建 WebDAV，换电脑时点击「恢复」，3 秒还原全部工作流。

---

## 六、Windows 高频排错手册：防火墙、端口冲突与断网恢复

这一章建议直接当工具书用，Windows 代理客户端 95% 的疑难故障都在这 5 个场景里。需要跨平台深层网络诊断时，也可以配合查阅 [网络排错与故障诊断实战手册](/guides/network-troubleshooting-handbook/)。

### 6.1 故障一：端口冲突（`bind: address already in use` / `An attempt was made to access a socket in a way forbidden by its access permissions`）

很多时候你明明没有开第二个代理软件，Clash Verge Rev 或 v2rayN 却启动失败，报上面这个权限/占用错误。在管理员 PowerShell 里按下面两步一查便知：

**第一步：查是不是其他进程占用了端口（以 `7897` 为例）**

```powershell
netstat -ano | Select-String ":7897"
# 记下最后一列的 PID，然后查具体进程名：
Get-Process -Id <PID数字>
```

**第二步：查是不是被 Windows Hyper-V / WSL 动态保留端口段吞掉了（最高频元凶！）**

```powershell
netsh interface ipv4 show excludedportrange protocol=tcp
```

你会看到类似下面的一堆端口区间：
```text
开始端口    结束端口
----------  --------
      7800      7899
     10800     10899
```
只要你的代理端口（比如 `7890`、`7897`、`10808`）不幸落在了 Windows 保留区间里，系统内核就会直接拒绝任何软件监听它！

- **最快彻底解法**：打开代理客户端设置，把本地混合端口改成 **`27897`** 或 **`37897`**（避开常见低位动态保留段），重启客户端瞬间解决。
- **如果必须使用原端口**：以管理员身份执行 `netsh int ipv4 add excludedportrange protocol=tcp startport=7897 numberofports=1`（需先临时停用 winnat 服务再重启），不过通常直接换高位端口省事一百倍。

### 6.2 故障二：关闭软件后全机断网，连国内网站都打不开

**现象**：浏览器提示 `ERR_PROXY_CONNECTION_FAILED`，微信可能还能发消息但网页全挂。
**原因**：系统代理开关残留在注册表里没有自动关闭。
**一键修复命令（PowerShell 直接运行）**：

```powershell
Set-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" -Name ProxyEnable -Value 0
Write-Host "Windows 系统代理残留已清除，刷新浏览器即可恢复联网。" -ForegroundColor Green
```

或者通过图形界面：`Win + I` 打开设置 -> 网络和 Internet -> 代理 -> 手动设置代理 -> 点「编辑」-> 关闭开关 -> 保存。

### 6.3 故障三：开启局域网共享（Allow LAN）后手机或同事连不上

你想让同一 Wi-Fi 下的手机、PS5、Switch 走电脑上的 Clash Verge Rev 或 v2rayN，开启了「允许局域网连接」却依然连不上。

99% 是被 **Windows Defender 防火墙**拦截了入站流量：
1. 确认当前 Wi-Fi 网络配置文件是 **「专用网络（Private）」** 而不是「公用网络（Public）」（Windows 设置 -> 网络和 Internet -> WLAN -> 当前网络属性）；
2. 在 Windows 防火墙「允许应用通过防火墙」中，确保 `clash-verge.exe`、`verge-mihomo.exe`（或 `v2rayN.exe`、`xray.exe`、`sing-box.exe`）在专用网络下已勾选放行；
3. 或者直接用管理员 PowerShell 放行代理端口（以 `7897` 为例）：
   ```powershell
   New-NetFirewallRule -DisplayName "Allow Local Proxy 7897" -Direction Inbound -Protocol TCP -LocalPort 7897 -Action Allow -Profile Private
   ```

### 6.4 故障四：杀毒软件/Windows Defender 误删内核，导致节点全红叉

如果你前一天用得好好的，第二天开机发现 Clash Verge Rev 提示核心启动失败，或者 v2rayN 底部一直报找不到 `xray.exe`：
1. 打开 **Windows 安全中心 -> 病毒和威胁防护 -> 保护历史记录**，查看是不是昨晚自动扫描时把 `verge-mihomo.exe`、`xray.exe` 或 `sing-box.exe` 隔离了；
2. 确认安装包来自官方 GitHub Releases 后，点击「还原」；
3. 进入 **病毒和威胁防护设置 -> 管理设置 -> 添加或删除排除项 -> 添加文件夹**，把 Clash Verge Rev 或 v2rayN 的程序目录加入白名单，避免后续更新再次误杀。

### 6.5 故障五：系统时间偏差导致 TLS 节点全部握手失败

VMess、VLESS、Trojan 以及 Cloudflare 节点对客户端和服务器的 UTC 时间差有严格限制（通常不能超过 60–90 秒）。如果你是双系统用户（Windows + Ubuntu/macOS 切换后 BIOS 硬件时钟错乱），或者主板电池没电导致系统时间慢了几分钟，所有节点都会瞬间连不上。

右键右下角任务栏时间 -> **调整日期和时间** -> 点击 **「立即同步」**，把系统时间校准到秒级精度，通常立刻恢复。

---

## 七、Windows 用户选购与日常使用总结

Windows 端的代理环境一旦配顺，其实非常稳定，日常记住这四点就能省下无数折腾时间：

1. **软件来源干净**：Clash Verge Rev 与 v2rayN 只从官方 GitHub Releases 下载，远离搜索引擎里的山寨“Clash 官网”。
2. **订阅管理留后手**：主力用 IEPL 专线机场承接日常与 AI 工作流，配一个不限时流量包做热备（可参考 [年度机场推荐榜](/rankings/) 与 [机场横向对比](/compare/) 选出适合自己预算的组合）。
3. **规则与模式合理搭配**：日常 `Rule` 模式 + 独立 `AI` 固定策略组（避免香港节点触发 ChatGPT/Claude 地区拦截，配置脚本详见 [AI 机场与网络环境实战指南](/guides/ai-airport-chatgpt-claude-gemini/)）；开发者优先装好 Service Mode 开 TUN 模式，省去折腾几十个软件代理配置的麻烦。
4. **遇到故障先看三件事**：看客户端「连接/日志」面板 -> 查端口是否被 Hyper-V 保留段占用 -> 查系统代理开关与系统时间是否正常。

如果你同时还有一台 MacBook 需要在苹果生态下保持同样丝滑的开发与 AI 体验，可以继续阅读下一篇专题：[macOS 机场客户端实战指南（Clash Verge Rev、Stash 与 sing-box）](/guides/macos-clients-clash-stash-singbox/)。
