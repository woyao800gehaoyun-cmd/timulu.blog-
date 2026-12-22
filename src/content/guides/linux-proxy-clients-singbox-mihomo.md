---
title: "Linux 代理客户端实战指南：Mihomo 与 sing-box 订阅部署、systemd 守护进程及终端/Docker 全链路代理配置"
seoTitle: "Linux机场客户端教程：Ubuntu/Linux代理(Mihomo/Clash/sing-box)订阅导入、systemd服务与Docker终端代理"
description: "面向开发者与 Linux 桌面/服务器用户的代理实战手册：涵盖 Ubuntu 桌面端（Clash Verge Rev / FlClash）与无头服务器（Mihomo / sing-box）的选型、订阅自动拉取与校验、systemd 守护进程与 TUN 透明接管，以及终端、Git、SSH、APT 与 Docker 拉镜像全链路代理配置与排错。"
category: "客户端教程"
layoutStyle: "tutorial"
osTag: "Linux / Ubuntu"
publishedAt: "2026-12-22"
updatedAt: "2026-12-22"
primaryKeyword: "Linux机场客户端"
keywords:
  - "Linux机场客户端"
  - "Linux机场"
  - "Linux代理客户端"
  - "sing-box Linux"
  - "Clash Linux"
  - "Mihomo Linux"
  - "Ubuntu代理客户端"
  - "Linux如何导入订阅"
  - "systemd 守护进程与终端/Docker代理配置"
relatedGuides:
  - "clash-complete-guide"
  - "android-clients-v2rayng-clash-flclash"
  - "ios-shadowrocket-stash-quantumultx"
  - "network-troubleshooting-handbook"
  - "ai-airport-chatgpt-claude-gemini"
featured: false
faqs:
  - question: "在 Ubuntu 上打开了 Clash Verge Rev 或 FlClash 的「系统代理」，为什么终端里的 git clone、curl 和 docker pull 依然连不上？"
    answer: "桌面环境的「系统代理」只写入 GNOME/KDE 的图形化配置（如 gsettings），主要被 Chrome、Firefox 等浏览器读取。Linux 终端命令（curl、wget、git、pip）只认 Shell 环境变量（http_proxy/https_proxy/all_proxy），而 docker pull 由后台 root 权限的 dockerd 守护进程发起，完全不读用户 Shell 变量。解决办法要么给终端和 dockerd 单独配置代理，要么直接开启客户端的 TUN 虚拟网卡模式接管三层流量。"
  - question: "Linux 服务器（无图形界面）部署代理客户端，选 Mihomo 还是 sing-box 更好？"
    answer: "如果你的机场直接提供 Clash YAML 订阅，且习惯用 Web 面板（如 Metacubexd / Yacd）在浏览器里随时切节点、看实时流量连接，Mihomo（原 Clash.Meta）最省心；如果你追求极致的低内存占用、原生兼容最新协议且机场支持 sing-box JSON 订阅，或者需要把代理和 WireGuard/Tailscale 路由写进同一套现代 JSON 规则里，sing-box 是更纯粹的工程选择。"
  - question: "在远程 Linux 服务器上运行 Mihomo/sing-box 时，直接开启 TUN 模式会导致 SSH 断开吗？"
    answer: "如果配置不当确实可能断联。当 TUN 接管了全局默认路由且没有正确排除局域网网段、服务器公网 IP 或 SSH 回程路由时，外部发往服务器 22 端口的 SSH 回包会被错误塞进代理隧道，导致管理连接瞬间假死。在远程服务器上，除非明确配好了策略路由与白名单，否则更推荐使用「端口代理（mixed-port）+ 环境变量 / Docker daemon 代理」，既安全又不会把自己锁在服务器外面。"
  - question: "Linux 下使用 sudo apt update 时，为什么明明 export 了 http_proxy 却不生效？"
    answer: "出于安全机制，sudo 默认会重置环境变量（env_reset），你在普通用户 Shell 里设置的 http_proxy 不会传递给 root 下的 apt 进程。你可以临时执行 sudo -E apt update 保留当前环境变量，或者更规范地在 /etc/apt/apt.conf.d/99proxy.conf 中写入 Acquire::http::Proxy 配置。"
  - question: "Docker 配置代理时，改了 ~/.docker/config.json 为什么 docker pull 还是超时？"
    answer: "这是最常见的概念混淆。~/.docker/config.json 里的 proxies 字段只作用于容器内部（docker run 和 docker build 阶段），而 docker pull 拉取镜像是由宿主机后台的 dockerd 守护进程执行的。要让 docker pull 走代理，必须给 systemd 下的 docker.service 添加 drop-in 配置文件（/etc/systemd/system/docker.service.d/http-proxy.conf），并重载重启 docker 服务。"
  - question: "Windows 里的 WSL2（Ubuntu）需要单独在 Linux 里再装一套机场客户端吗？"
    answer: "在较新版本的 Windows 11 上完全不需要。只需在 Windows 用户目录的 .wslconfig 文件中配置 networkingMode=mirrored（镜像网络模式）和 autoProxy=true，WSL2 就会直接共享 Windows 宿主机的网络栈与代理端口，无需在 WSL2 里重复维护订阅和客户端。"
---

在 Windows 或 macOS 上配好代理，打开浏览器、终端、IDE 基本都能直接跑起来；但一换到 Ubuntu 桌面或 Debian / Arch 服务器，画风就立刻变了：你在右上角明明点开了「系统代理」，Chrome 打开 Google 飞快，结果切回终端敲一行 `git clone`、`pip install`、`apt update` 或者 `docker pull`，进度条死死卡在 `0%` 一动不动。

原因很简单——Linux 从设计哲学上就没有「全局强制接管所有进程网络」的默认开关。图形桌面（GNOME / KDE）的系统代理只是一套给浏览器看的环境变量建议；Shell 里的 CLI 工具只认 `http_proxy` / `https_proxy`；`sudo` 会默认抹掉普通用户的环境变量；而 `dockerd` 作为 `systemd` 托管的独立守护进程，压根不看你终端里 `export` 了什么。

这篇指南就是为真实使用 Linux 干活的人写的：从 Ubuntu 桌面端开箱即用的 GUI 客户端讲起，重点拆解无头环境（Headless Server / 开发机）如何用 **Mihomo（Clash Meta）** 和 **sing-box** 配合 `systemd` 跑成稳如磐石的系统服务、如何安全自动化更新机场订阅，最后给出 **终端、Git、SSH、APT、Docker 与 WSL2** 的全链路代理配置模板。

---

## 一、Linux 代理客户端选型：桌面 GUI vs 无头 CLI 守护进程

在 Linux 上选工具，先看你的机器有没有桌面环境、以及你希望以哪种方式维护配置。

### 主流 Linux 代理方案横向对比

| 评估维度 | Clash Verge Rev / FlClash（GUI） | Mihomo CLI + systemd | sing-box CLI + systemd |
| :--- | :--- | :--- | :--- |
| **适用环境** | Ubuntu / Fedora / Arch 桌面版 | 服务器、无头开发机、软路由、极简桌面 | 服务器、无头开发机、嵌入式与容器宿主机 |
| **订阅兼容性** | 直接导入 Clash YAML 订阅，支持覆写 | 直接使用 Clash YAML 订阅（配合脚本定时更新） | 需 sing-box JSON 订阅（或机场 `flag=singbox`） |
| **Web 管理面板** | 自带完整桌面图形界面 | 支持外接 Metacubexd / Yacd 静态 Web UI | 支持 Clash API 兼容模式接入 Web UI |
| **内存占用** | 约 120MB ~ 250MB（含桌面渲染框架） | 约 30MB ~ 70MB（极轻） | 约 20MB ~ 50MB（极致轻量） |
| **TUN 透明接管** | 界面一键安装 Service Mode 后开启 | 配置文件开启 `tun`，systemd 赋权即可 | 配置文件开启 `tun` 入站，原生路由性能极强 |
| **推荐场景** | 日常把 Linux 当主力桌面电脑使用的用户 | 熟悉 Clash 生态的服务器/终端开发者 | 追求现代统一架构、极低开销或透明网关的工程师 |

如果你还没有选定长期稳定的节点服务，建议先浏览 [机场综合排行榜](/rankings/) 与 [多维线路协议对比](/compare/)，确认机场是否支持标准 Clash / Mihomo 或 sing-box 订阅，以及是否包含针对开发与 AI 接口稳定的美国/日本/新加坡节点（详见 [AI 专用机场与 ChatGPT/Claude/Gemini 网络环境配置](/guides/ai-airport-chatgpt-claude-gemini/)）。

---

## 二、Linux 桌面端（Ubuntu / Arch）快速上手：Clash Verge Rev 与 FlClash

如果你用的是 Ubuntu Desktop、Linux Mint、Fedora Workstation 或 Arch Linux 带桌面环境，最省心的方案是直接安装开源的 **Clash Verge Rev** 或 **FlClash**（两者底层均搭载 Mihomo 内核，支持 VLESS Reality、Hysteria2、TUIC、AnyTLS 等全部主流新协议）。

### 2.1 Ubuntu 24.04 安装与常见依赖避坑

在 GitHub 官方 Releases 页面下载对应架构的安装包（PC 通常选 `amd64` / `x86_64`，树莓派或 ARM 笔记本选 `arm64`）：

- **方式一：安装 `.deb` 包（Ubuntu / Debian 首选）**
  ```bash
  sudo apt update
  sudo apt install -y ./Clash.Verge_*.deb
  # 或 FlClash
  sudo apt install -y ./FlClash-*-linux-amd64.deb
  ```
- **方式二：运行 `.AppImage`（免安装）**
  Ubuntu 22.04 / 24.04 默认移除了老版 `libfuse2`，直接双击或终端运行 AppImage 会报错 `dlopen(): error loading libfuse.so.2`。需要先补装依赖并赋予执行权限：
  ```bash
  # Ubuntu 24.04 使用 libfuse2t64；Ubuntu 22.04 使用 libfuse2
  sudo apt install -y libfuse2t64
  chmod +x ./Clash.Verge_*.AppImage
  ./Clash.Verge_*.AppImage
  ```
- **Arch Linux / Manjaro**：可直接通过 AUR 助手安装（如 `yay -S clash-verge-rev-bin` 或 `yay -S flclash-bin`）。

### 2.2 桌面端订阅导入与 TUN 模式授权

1. 打开客户端，进入 **「订阅（Profiles）」**，粘贴机场提供的 Clash 订阅链接并点击导入。
2. 确认运行模式处于 **「规则（Rule）」**，在代理页测速并选好常用节点或策略组。
3. **开启系统代理（System Proxy）**：此时 Chrome、Firefox、Electron 类桌面应用（如 VS Code、Cursor）会自动走代理端口（默认混合端口 `7897` 或 `7890`）。
4. **开启 TUN 虚拟网卡模式（强烈推荐用于桌面开发）**：
   - 在桌面版里，如果你不想给每个终端和软件单独配代理，进入「设置」→ 先点击安装 **「服务模式（Service Mode）」**（会弹出一次 `sudo` 密码框授权后台提权服务），安装成功后打开 **「虚拟网卡模式（TUN Mode）」**。
   - 开启 TUN 后，内核会自动创建一张虚拟网卡并接管整机三层 IP 流量，终端里的 `git`、`curl`、`ping`、`ssh` 甚至多数容器流量都会直接按 Clash 规则分流，无需额外折腾环境变量。

---

## 三、无头服务器与极客部署（一）：Mihomo + systemd 守护进程

在没有桌面的 Linux 服务器、NAS、构建机或习惯纯终端工作流的开发机上，直接运行原生 **Mihomo（Clash Meta）** 二进制文件并用 `systemd` 托管，是最干净、内存占用最低的方案。关于 Clash/Mihomo 配置文件的完整字段语法，也可以配合阅读 [Clash 完全配置指南](/guides/clash-complete-guide/)。

### 3.1 安装 Mihomo 二进制文件

先确认你的 Linux CPU 架构（`x86_64` 对应 `amd64`，`aarch64` 对应 `arm64`）：

```bash
uname -m
```

从 Mihomo 官方 GitHub Releases 下载对应压缩包（以 `amd64-compatible` 为例，兼容所有老旧与新款 x86_64 CPU），解压并放到 `/usr/local/bin/`：

```bash
# 创建配置目录与前端面板目录
sudo mkdir -p /etc/mihomo/ui

# 解压已下载的 mihomo 二进制并赋予可执行权限（请替换为实际下载的文件名）
gunzip mihomo-linux-amd64-compatible-v*.gz
sudo mv mihomo-linux-amd64-compatible-v* /usr/local/bin/mihomo
sudo chmod +x /usr/local/bin/mihomo

# 验证版本
mihomo -v
```

### 3.2 编写「带校验」的订阅安全更新脚本（核心防炸机实践）

千万不要直接用 `curl URL > /etc/mihomo/config.yaml` 覆盖生产配置文件！一旦某天机场订阅接口临时 502、或者返回了一段 HTML 验证页，直接覆盖会把你正在运行的代理服务瞬间搞挂。

规范的工程做法是：**先下载到临时文件 → 注入本机必需的控制面板与端口参数 → 用 `mihomo -t` 校验语法是否合法 → 确认无误再原子替换并平滑重载**。

新建更新脚本 `/usr/local/bin/update-mihomo-sub.sh`：

```bash
#!/usr/bin/env bash
set -euo pipefail

# 替换为你的机场 Clash/Mihomo 订阅链接
SUB_URL="https://your-airport-domain.com/api/v1/client/subscribe?token=YOUR_TOKEN"
CONFIG_DIR="/etc/mihomo"
TMP_FILE="/tmp/mihomo-sub-test.yaml"

echo "[1/4] 正在拉取最新订阅..."
# 伪装 Clash Verge / Mihomo 的 User-Agent，确保机场下发完整新协议（Reality/Hysteria2）
curl -fsSL --connect-timeout 15 --max-time 30 \
  -A "clash-verge/v2.0.0" \
  "$SUB_URL" -o "$TMP_FILE"

# 检查文件非空且不是 HTML 错误页
if [[ ! -s "$TMP_FILE" ]] || grep -qi "<html" "$TMP_FILE"; then
  echo "错误：下载内容为空或返回了 HTML 页面，中止更新！"
  rm -f "$TMP_FILE"
  exit 1
fi

echo "[2/4] 使用 mihomo 内核校验配置合法性..."
if ! /usr/local/bin/mihomo -t -d "$CONFIG_DIR" -f "$TMP_FILE"; then
  echo "错误：配置文件语法校验失败，保留旧配置不变！"
  rm -f "$TMP_FILE"
  exit 1
fi

echo "[3/4] 备份旧配置并原子替换..."
if [[ -f "$CONFIG_DIR/config.yaml" ]]; then
  cp "$CONFIG_DIR/config.yaml" "$CONFIG_DIR/config.yaml.bak"
fi
mv "$TMP_FILE" "$CONFIG_DIR/config.yaml"
chmod 600 "$CONFIG_DIR/config.yaml"

echo "[4/4] 重启 mihomo 服务使配置生效..."
systemctl restart mihomo
echo "订阅更新成功！"
```

赋予执行权限并测试运行一次：
```bash
sudo chmod +x /usr/local/bin/update-mihomo-sub.sh
sudo /usr/local/bin/update-mihomo-sub.sh
```

如果需要每天凌晨 4 点自动刷新订阅，用 `sudo crontab -e` 加一行定时任务即可：
```cron
0 4 * * * /usr/local/bin/update-mihomo-sub.sh >> /var/log/mihomo-update.log 2>&1
```

### 3.3 检查关键字段与安全暴露 Web 面板

确保 `/etc/mihomo/config.yaml` 顶部包含以下基础监听参数（如果机场订阅里没有，可以手动补充或用脚本合并）：

```yaml
mixed-port: 7890
allow-lan: false
bind-address: 127.0.0.1
mode: rule
log-level: info
ipv6: false

# 仅监听本机回环地址！切勿设为 0.0.0.0:9090 暴露在公网
external-controller: 127.0.0.1:9090
secret: "请替换为你自己的高强度随机密钥"
external-ui: /etc/mihomo/ui
```

> **安全红线**：永远不要把 `external-controller` 设为 `0.0.0.0:9090` 且不设 `secret` 直接挂在公网服务器上！全网扫描器会在几分钟内扫到你的控制端口，通过 API 修改你的规则或窃取你的全部机场节点信息。
>
> 正确的远程管理方式是让它只监听 `127.0.0.1:9090`，需要切节点时，在自己本地电脑终端执行一条 **SSH 端口转发**：
> ```bash
> ssh -N -L 9090:127.0.0.1:9090 user@你的Linux服务器IP
> ```
> 然后直接打开本地浏览器访问 `http://127.0.0.1:9090/ui`（或官方在线版 `metacubexd` 指向 `http://127.0.0.1:9090`），全程走 SSH 加密隧道，既安全又方便。

### 3.4 编写生产级 `systemd` 服务单元

新建 `/etc/systemd/system/mihomo.service`：

```ini
[Unit]
Description=Mihomo (Clash Meta) Proxy Daemon
Documentation=https://wiki.metacubex.one/
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
User=root
# 如果仅使用 mixed-port 代理而不开 TUN，可改为非 root 专用用户并降低权限
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo -f /etc/mihomo/config.yaml
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target
```

启用服务并检查运行状态与实时日志：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo

# 查看实时运行日志，排查节点握手或规则报错
sudo journalctl -u mihomo -f -n 50
```

最后用 `curl` 验证 7890 端口是否已经正常工作：
```bash
curl -I -x http://127.0.0.1:7890 https://www.google.com
```
只要返回 `HTTP/1.1 200 OK` 或 `HTTP/2 200`，说明 Mihomo 守护进程已经稳稳跑起来了。

---

## 四、无头与生产级部署（二）：sing-box Linux 原生部署

如果你的机器内存非常吃紧（比如 512MB 内存的轻量开发机或树莓派），或者你的机场已经提供原生 sing-box JSON 订阅，直接部署 **sing-box** 会带来极佳的资源利用率和配置严谨度。

### 4.1 安装 sing-box 并启用 systemd 守护

Debian / Ubuntu / Fedora 均可以通过官方发布包安装，最直接的方式是下载官方 `.deb` 或二进制包（官方 `.deb` 会自动为你注册好 `/usr/lib/systemd/system/sing-box.service`）：

```bash
# 示例：使用下载好的官方 deb 包安装
sudo dpkg -i sing-box_*_linux_amd64.deb

# 每次修改 /etc/sing-box/config.json 后，务必先做语法检查！
sudo sing-box check -c /etc/sing-box/config.json

# 检查通过后启动并设为开机自启
sudo systemctl enable --now sing-box
sudo journalctl -u sing-box -f
```

### 4.2 Linux 端 sing-box 混合端口 + 可选 TUN 入站骨架

如果你在本地 Ubuntu 开发机上既想开放 `127.0.0.1:7890` 给 Docker/终端显式调用，又希望必要时切到 TUN 接管全机流量，sing-box 的 `inbounds` 写法非常干净：

```json
{
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7890,
      "sniff": true
    },
    {
      "type": "tun",
      "tag": "tun-in",
      "interface_name": "singtun0",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "system",
      "sniff": true
    }
  ]
}
```

> **重要提醒**：在**远程云服务器或机房 SSH 托管的机器**上，**不要**盲目把上面那段 `tun` 入站放进去！如果必须做全流量透明代理，请务必在 `route` 中排除服务器自身网段与管理来源 IP，或者在本地先配好定时回滚脚本（例如 `at now + 3 minutes` 自动停掉 sing-box），防止路由表写错后彻底失联。绝大多数服务器开发场景，只保留 `mixed` 入站配合下面的全链路代理配置就已经覆盖 99% 的需求了。

---

## 五、开发者刚需：终端、Git、SSH、APT 与 Docker 全链路代理实战

只要本地的 Mihomo 或 sing-box 已经监听在 `127.0.0.1:7890`（混合端口同时支持 HTTP 和 SOCKS5），接下来花 5 分钟把下面这几个开发组件配齐，你在 Linux 下的开发体验会瞬间丝滑。

### 5.1 终端 Shell 一键开关函数（Bash / Zsh 通用）

不要把 `export http_proxy=...` 死板地写死在开机加载里（否则某天你想临时停掉代理，整个终端连内网都报代理连接拒绝）。最好的习惯是在 `~/.bashrc` 或 `~/.zshrc` 末尾加一组 `proxy_on` / `proxy_off` 快捷函数：

```bash
# === Linux 终端代理快捷开关 ===
proxy_on() {
    local PROXY_HOST="127.0.0.1"
    local PROXY_PORT="7890"
    export http_proxy="http://${PROXY_HOST}:${PROXY_PORT}"
    export https_proxy="http://${PROXY_HOST}:${PROXY_PORT}"
    export all_proxy="socks5h://${PROXY_HOST}:${PROXY_PORT}"
    export HTTP_PROXY="$http_proxy"
    export HTTPS_PROXY="$https_proxy"
    export ALL_PROXY="$all_proxy"
    # 极其关键：排除本地回环与内网私网段，避免访问本机服务和内网 GitLab/数据库走代理报错
    export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
    export NO_PROXY="$no_proxy"
    echo "终端代理已开启 -> http://${PROXY_HOST}:${PROXY_PORT}"
}

proxy_off() {
    unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
    echo "终端代理已关闭"
}
```

保存后执行 `source ~/.bashrc`（或 `source ~/.zshrc`）。注意两个容易被忽略的细节：
1. **`socks5h://` 里的字母 `h`**：代表让代理服务器远程解析域名，而不是在本地做 DNS 解析，能彻底规避本地 DNS 污染。
2. **同时设置小写与大写变量**：老牌 Linux 工具（`curl`、`wget`、`pip`、`npm`、`go`）有的读小写 `https_proxy`，有的读大写 `HTTPS_PROXY`，两边同时 export 最稳妥。

### 5.2 Git 与 SSH 协议代理配置

- **Git 走 HTTPS 仓库**（如 `https://github.com/user/repo.git`）：开启 `proxy_on` 后自动生效；如果想只让 GitHub 走代理而不影响国内 Gitee/内网 GitLab，可以精准配置域名级别代理：
  ```bash
  git config --global http.https://github.com.proxy http://127.0.0.1:7890
  ```
- **Git 走 SSH 协议**（如 `git@github.com:user/repo.git`）：SSH 协议**完全无视** `http_proxy` 环境变量！必须编辑 `~/.ssh/config`，使用 `nc`（OpenBSD netcat）或 `socat` 走本地代理转发：
  ```sshconfig
  Host github.com
      HostName github.com
      User git
      Port 22
      # 通过本地 7890 的 SOCKS5 代理隧道连接 GitHub SSH
      ProxyCommand nc -X 5 -x 127.0.0.1:7890 %h %p
  ```
  如果 `nc` 提示不支持 `-X` 参数（Ubuntu 装的可能是传统版 `netcat-traditional`），安装 `sudo apt install -y netcat-openbsd` 或改用 `socat`：
  ```sshconfig
  ProxyCommand socat - PROXY:127.0.0.1:%h:%p,proxyport=7890
  ```
  测试连通性：`ssh -T git@github.com`，看到 `Hi xxx! You've successfully authenticated` 即大功告成。

### 5.3 APT 包管理器与 `sudo` 环境继承

如 FAQ 中所说，`sudo apt update` 默认不会读取当前用户的 `http_proxy`。有两种规范写法：

- **临时走代理（推荐，按需使用）**：
  ```bash
  proxy_on
  sudo -E apt update && sudo -E apt upgrade
  ```
- **持久化给 APT 配置代理**：新建 `/etc/apt/apt.conf.d/99proxy.conf`：
  ```text
  Acquire::http::Proxy "http://127.0.0.1:7890/";
  Acquire::https::Proxy "http://127.0.0.1:7890/";
  ```
  注意：如果采用持久化方案，必须确保你的 `mihomo` 或 `sing-box` 服务长期处于运行状态，否则停掉代理后 `apt` 会报错无法连接 7890 端口。

### 5.4 Docker 全链路代理：区分「拉镜像（Daemon）」与「容器上网（Container）」

这是 Linux 开发者踩坑率最高的地方，务必把两层逻辑彻底分开：

#### 第一层：让 `docker pull` 拉取 Docker Hub / GHCR 镜像走代理（配置 `dockerd`）

`docker pull` 是由 `systemd` 管理的 `dockerd` 进程执行的，必须配置 systemd drop-in 文件：

```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf << 'EOF'
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7890"
Environment="HTTPS_PROXY=http://127.0.0.1:7890"
Environment="NO_PROXY=localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,docker.mirrors.ustc.edu.cn"
EOF

# 重载 systemd 并重启 Docker 守护进程
sudo systemctl daemon-reload
sudo systemctl restart docker

# 验证环境变量是否已注入 dockerd
sudo systemctl show --property=Environment docker
```

验证通过后，执行 `docker pull hello-world` 就会稳稳地经由 7890 端口拉取官方镜像。

#### 第二层：让 `docker build` 或容器内部应用上网

容器内部是一个独立的网络命名空间，在容器里写 `127.0.0.1:7890` 访问的是**容器自己**，而不是宿主机！要打通容器访问宿主机代理，有两种标准做法：

1. **构建阶段直接用宿主机网络（最简单）**：
   ```bash
   docker build --network=host \
     --build-arg http_proxy=http://127.0.0.1:7890 \
     --build-arg https_proxy=http://127.0.0.1:7890 \
     -t my-app .
   ```
2. **桥接容器通过 `docker0` 网桥访问宿主机代理**：
   - 将 Mihomo / sing-box 的监听地址从 `127.0.0.1` 调整为允许内网网桥访问（或开启 `allow-lan: true`，同时用 `ufw` 防火墙**仅放行 `docker0` 接口**的 7890 端口，严禁对公网开放！）：
     ```bash
     # 仅允许来自 docker0 网桥的流量访问宿主机 7890 端口
     sudo ufw allow in on docker0 to any port 7890 proto tcp
     ```
   - 在运行容器时传入宿主机网桥 IP（默认通常为 `172.17.0.1`，可用 `ip addr show docker0` 查看）或使用 `--add-host=host.docker.internal:host-gateway`：
     ```bash
     docker run --rm \
       --add-host=host.docker.internal:host-gateway \
       -e http_proxy=http://host.docker.internal:7890 \
       -e https_proxy=http://host.docker.internal:7890 \
       curlimages/curl -I https://www.google.com
     ```

### 5.5 常见开发工具生态（Python / Node / Go / Rust）与 ProxyChains 补全

即便配置了终端环境变量，不同语言的包管理器和独立工具对代理的读取习惯依然五花八门，把下面几条放进你的初始化备忘录，能省下大量查文档的时间：

- **Python (`pip` / `uv` / `conda`)**：`pip` 和新一代极速包管理器 `uv` 均原生遵循 `http_proxy` / `https_proxy` 环境变量。如果在公司内网或代理环境下遇到 `pip` 报 `Missing dependencies for SOCKS support`，原因通常是 `all_proxy` 设成了 `socks5h://` 而当前 Python 环境缺少 `pysocks` 依赖；最简单的解法是安装 `pip install pysocks`，或者在终端里直接把 `http_proxy` / `https_proxy` 明确指向 HTTP 协议的混合端口（`http://127.0.0.1:7890`），并临时 `unset all_proxy`。
- **Node.js (`npm` / `pnpm` / `yarn`)**：现代版本的 `npm`、`pnpm` 会自动读取环境变量；但如果之前你在 `~/.npmrc` 里写死过失效的 `proxy=` 或 `registry=`，它会覆盖环境变量导致超时。排查时先跑 `npm config list` 确认没有历史残留配置。
- **Go (`go get` / `go mod tidy`)**：Go 工具链默认优先使用 `GOPROXY`（默认 `https://proxy.golang.org,direct`），在开启 `proxy_on` 后可直接通过代理高速拉取官方源；若访问私有 GitHub 仓库，记得配合 `GOPRIVATE` 变量与前文配置好的 Git/SSH 代理一起生效。
- **Rust (`cargo`)**：`cargo` 读取 `https_proxy` 时对格式较敏感，建议在 `~/.cargo/config.toml` 中明确配置 `[http] proxy = "http://127.0.0.1:7890"`，或者在开启 `proxy_on` 后确保 `HTTPS_PROXY` 带有完整的 `http://` 前缀。
- **对付完全不认环境变量的顽固命令行工具（`proxychains4`）**：极少数用 C/C++ 或静态链接编写的老牌 CLI 工具、数据库客户端或自研脚本压根不读取 `http_proxy`。在没有开启全局 TUN 的无头服务器上，可以安装 `proxychains-ng`（Ubuntu 下包名为 `proxychains4`）通过 `LD_PRELOAD` 劫持动态库的 TCP socket 调用：
  ```bash
  sudo apt install -y proxychains4
  # 编辑 /etc/proxychains4.conf，注释掉末尾默认的 socks4 127.0.0.1 9050，改为：
  # socks5 127.0.0.1 7890
  ```
  配置完后，任何想临时强行塞进代理的命令前面加一个 `proxychains4` 即可：
  ```bash
  proxychains4 curl -I https://api.openai.com/v1/models
  ```
  注意：`proxychains4` 对纯静态编译的 Go 二进制程序（不依赖 `libc` 动态链接）通常无效，Go 程序请直接用环境变量或 TUN 模式。

---

## 六、透明代理与网关进阶：TUN 与 `nftables` TProxy 的核心边界

当你不止想让这一台 Linux 机器上网，而是打算把一台废旧小主机、树莓派、NanoPi 或局域网里的 Ubuntu 虚拟机改造成全家/整个实验室共享的 **Linux 透明代理旁路由（Gateway）** 时，就需要理解 Linux 内核下两种透明接管方案的取舍：

### 6.1 TUN 模式 vs TProxy 模式：工程选型怎么定？

1. **TUN 虚拟网卡模式（推荐给 95% 的用户）**：
   - **原理**：Mihomo 或 sing-box 通过 `/dev/net/tun` 创建一张三层虚拟网卡（如 `Meta` 或 `singtun0`），自动写入系统路由表和策略路由规则，把需要代理的 IP 数据包拐进用户态内核处理。
   - **优点**：配置极其简单（YAML/JSON 里写几行 `tun:` 即可，无需手写几十行容易出错的 `iptables` / `nftables` 防火墙规则），兼容 TCP 和 UDP，维护成本几乎为零。
   - **缺点**：数据包需要经过一次「内核态 → 用户态 → 内核态」的内存拷贝，在极高吞吐量（例如跑满千兆以上宽带或低端单核 ARM 路由器）时 CPU 占用会比 TProxy 略高；但在现代 x86_64 电脑或主流四核 ARM 板上，跑满几百兆带宽 CPU 占用也微乎其微。
2. **`nftables` + `TProxy` 模式（面向高吞吐软路由与网络工程师）**：
   - **原理**：利用 Linux 内核原生的 `TPROXY`（Transparent Proxy）模块，直接在内核 PREROUTING 链把 TCP/UDP 流量重定向到本机监听的 TProxy 端口（如 `7893`），无需虚拟网卡封装，也不修改目标 IP，是真正意义上的零拷贝四层透明代理。
   - **核心避坑点（防流量死循环）**：自己写 `nftables` / `iptables` 规则做 TProxy 时，新手最容易犯的错误是忘了给代理内核自己发出去的流量打 **路由标记（`routing-mark` / `fwmark`，例如 `255` 或 `0x1`）** 并在规则最前面放行！一旦漏掉放行标记，Mihomo/sing-box 准备发往机场服务器的加密流量会再次被 `TPROXY` 规则抓回来塞回自己，瞬间形成无限死循环，把 CPU 吃满 100% 且彻底断网。

### 6.2 开启 Linux 网关转发前的两项必检内核参数

如果你确实要把一台 Linux 机器当成局域网其他设备的默认网关（旁路由），在开启 TUN 并启用 `allow-lan: true` 之外，必须在 `/etc/sysctl.d/99-proxy-gateway.conf` 中开启 IPv4 转发并关闭容易引起非对称路由丢包的严格反向路径过滤：

```ini
net.ipv4.ip_forward = 1
net.ipv4.conf.all.rp_filter = 0
net.ipv4.conf.default.rp_filter = 0
```

执行 `sudo sysctl --system` 使其立即生效。随后，局域网里的手机、电视盒子或同事的电脑只要把 Wi-Fi 的「网关」和「DNS」指向这台 Linux 主机的局域网 IP，就能免装任何客户端直接享受全自动分流与高速代理。

---

## 七、Linux 代理高频坑点与排错手册

遇到连不上、变慢或系统冲突时，按下面四个高频故障点逐一排查，通常 3 分钟内就能定位。若涉及节点协议握手失败、GFW 干扰或跨境线路抖动，可进一步对照 [代理网络排错手册](/guides/network-troubleshooting-handbook/)。

### 7.1 `systemd-resolved` 与代理 DNS 53 端口冲突

Ubuntu 20.04/22.04/24.04 默认启用了 `systemd-resolved`，它会占用本地 `127.0.0.53:53` 进行 DNS 缓存。当你在 Mihomo 或 sing-box 中配置 `dns.listen: 0.0.0.0:53` 时，服务会直接启动失败并报错 `bind: address already in use`。

**正确解决方式**：
- 绝大多数情况下，**不要**去强行卸载 `systemd-resolved`（否则很多桌面网络组件和 VPN 切换会丢 DNS）。
- 在 Mihomo / sing-box 的 DNS 配置中，把本地监听端口改为非 53 端口（如 `127.0.0.1:1053`），靠 TUN 的 `dns-hijack` 自动劫持 53 流量，完全不和 `systemd-resolved` 抢端口。
- 只有搭建专用旁路由/透明网关时，才在 `/etc/systemd/resolved.conf` 中设置 `DNSStubListener=no` 并重启 `systemd-resolved`。

### 7.2 WSL2（Windows 下的 Ubuntu 子系统）如何优雅共享宿主机代理？

以前在 WSL2 里用代理，需要每次查 `/etc/resolv.conf` 里的宿主机动态 IP，再在 Windows 防火墙放行端口，极其繁琐。现在 Windows 11（22H2 及以上）的 WSL2 已经原生支持 **镜像网络模式（Mirrored Networking）**：

在 Windows 宿主机的 `C:\Users\<你的用户名>\.wslconfig` 文件中写入（没有就新建）：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

然后在 PowerShell 中执行 `wsl --shutdown` 重启 WSL2。重启后，WSL2 不仅直接与 Windows 共享 `127.0.0.1` 回环地址（可以直接连 Windows 上 Clash Verge Rev / FlClash 的 `127.0.0.1:7897`），还会自动同步宿主机的系统代理设置，彻底告别折腾。

### 7.3 终端 `curl` 报错 `Proxy CONNECT aborted` 或 `SSL_ERROR_SYSCALL`

按以下顺序排查：
1. **检查代理服务是否存活**：`systemctl status mihomo` 或 `ss -tulnp | grep 7890`，确认端口确实在监听。
2. **检查环境变量协议头是否写错**：如果 `https_proxy` 误写成了 `https://127.0.0.1:7890`（注意多了一个 `s`），很多工具会尝试用 TLS 去连本地明文 HTTP 代理端口，直接报 SSL 握手错误！本地代理地址无论是 `http_proxy` 还是 `https_proxy`，协议头一律写 **`http://127.0.0.1:7890`**。
3. **测试节点本身是否已失效**：通过 `journalctl -u mihomo -n 30` 查看日志，如果是上游节点超时或被墙，切到 Web 面板换一个低延迟节点，或去 [机场优惠与套餐汇总](/coupons/) 准备一条备用线路做灾备。

### 7.4 终端执行 `ping google.com` 不通，但浏览器和 `curl` 正常

这是完全正常的现象，**不要被 `ping` 误导**：
- `ping` 使用的是 ICMP 协议，而 HTTP/SOCKS5 代理端口（如 `7890`）只转发 TCP 和 UDP 流量，**不支持转发 ICMP**。
- 只有开启了 TUN 虚拟网卡模式（且客户端开启了 Fake-IP 响应本地 ICMP）时，`ping` 才会通，而且它测出来的也是你本机到虚拟网卡的 `1ms` 假延迟，没有任何参考价值。
- 在 Linux 终端验证代理是否通畅，唯一靠谱的命令是：
  ```bash
  curl -v -I -x http://127.0.0.1:7890 https://www.google.com/generate_204
  ```
  看到返回 `204 No Content` 并且能看到真实的响应耗时，才代表端到端代理链路真正打通。

---

## 八、总结：Linux 环境下的最优工程实践

在 Linux 体系里折腾代理，最忌讳「桌面点完开关就不管，或者一上来在远程服务器硬开全局 TUN 把自己踢下线」。按不同场景收口成三套稳妥方案：

1. **Ubuntu / Arch 桌面主力机**：直接装 **Clash Verge Rev** 或 **FlClash**，导入机场订阅，安装 Service Mode 开启 **TUN 模式**，浏览器与终端一次性全搞定。
2. **远程服务器 / 无头构建机 / 开发机**：部署原生 **Mihomo** 或 **sing-box** + `systemd` 守护进程，只监听 `127.0.0.1:7890`，用带 `mihomo -t` / `sing-box check` 校验的脚本定时拉取订阅，配合 SSH 端口转发安全访问 Web 面板；同时配好 Shell 的 `proxy_on` / `proxy_off`、`~/.ssh/config` 以及 `dockerd` 的 systemd drop-in 代理配置。
3. **Windows + WSL2 开发环境**：不要在子系统里重复装客户端，直接在 `.wslconfig` 开启 `networkingMode=mirrored` 与 `autoProxy=true`，无缝继承宿主机代理。

如果你还需要把手机端的代理体验一并拉齐，可以继续阅读本系列的移动端教程：[iOS 机场客户端完全实战（Shadowrocket / Stash / Quantumult X）](/guides/ios-shadowrocket-stash-quantumultx/) 与 [安卓机场客户端实战（v2rayNG / Clash Meta / FlClash / sing-box）](/guides/android-clients-v2rayng-clash-flclash/)。
