export interface KeywordEntry {
  keyword: string;
  cluster:
    | '核心关键词'
    | '商业关键词'
    | '线路关键词'
    | 'IP关键词'
    | '协议关键词'
    | 'Windows关键词'
    | 'Mac关键词'
    | 'Android关键词'
    | 'iOS关键词'
    | 'Linux关键词'
    | 'AI关键词'
    | '流媒体关键词'
    | '长尾问题';
  targetUrl: string;
  intent: '导航/榜单' | '商业转化' | '信息科普' | '教程实操' | '故障排查';
}

export const KEYWORD_MATRIX: KeywordEntry[] = [
  // 11.1 核心关键词
  { keyword: '机场推荐', cluster: '核心关键词', targetUrl: '/', intent: '导航/榜单' },
  { keyword: '2026机场推荐', cluster: '核心关键词', targetUrl: '/', intent: '导航/榜单' },
  { keyword: '2027机场推荐', cluster: '核心关键词', targetUrl: '/', intent: '导航/榜单' },
  { keyword: '机场排行榜', cluster: '核心关键词', targetUrl: '/rankings/', intent: '导航/榜单' },
  { keyword: '机场排名', cluster: '核心关键词', targetUrl: '/rankings/', intent: '导航/榜单' },
  { keyword: '梯子推荐', cluster: '核心关键词', targetUrl: '/rankings/', intent: '导航/榜单' },
  { keyword: '梯子排行榜', cluster: '核心关键词', targetUrl: '/rankings/', intent: '导航/榜单' },
  { keyword: '机场评测', cluster: '核心关键词', targetUrl: '/reviews/', intent: '商业转化' },
  { keyword: '机场对比', cluster: '核心关键词', targetUrl: '/compare/', intent: '商业转化' },
  { keyword: '机场导航', cluster: '核心关键词', targetUrl: '/airports/', intent: '导航/榜单' },
  { keyword: '机场大全', cluster: '核心关键词', targetUrl: '/airports/', intent: '导航/榜单' },
  { keyword: '稳定机场', cluster: '核心关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '靠谱机场', cluster: '核心关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '好用的机场', cluster: '核心关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '稳定梯子', cluster: '核心关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '好用梯子', cluster: '核心关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '性价比机场', cluster: '核心关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '高速机场', cluster: '核心关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '便宜机场', cluster: '核心关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },

  // 11.2 商业关键词
  { keyword: '便宜机场推荐', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '一元机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '信息科普' },
  { keyword: '一分机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '信息科普' },
  { keyword: '低价机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '老牌机场', cluster: '商业关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: '专线机场', cluster: '商业关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '低延迟机场', cluster: '商业关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '大流量机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '月付机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '季付机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '年付机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '不限时机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '永久流量机场', cluster: '商业关键词', targetUrl: '/guides/budget-airport-pricing/', intent: '商业转化' },
  { keyword: '多设备机场', cluster: '商业关键词', targetUrl: '/guides/stable-airport-guide/', intent: '商业转化' },
  { keyword: 'AI机场', cluster: '商业关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: '流媒体机场', cluster: '商业关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '商业转化' },
  { keyword: '机场优惠码', cluster: '商业关键词', targetUrl: '/coupons/', intent: '商业转化' },
  { keyword: '机场折扣', cluster: '商业关键词', targetUrl: '/coupons/', intent: '商业转化' },
  { keyword: '机场价格对比', cluster: '商业关键词', targetUrl: '/compare/', intent: '商业转化' },

  // 11.3 线路关键词
  { keyword: '中转机场', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: 'BGP机场', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '直连机场', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: 'IEPL机场', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: 'IPLC机场', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '中转线路', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: 'BGP线路', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '直连线路', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: 'IEPL和IPLC区别', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '机场线路怎么选', cluster: '线路关键词', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },

  // 11.4 IP关键词
  { keyword: '原生IP机场', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '家宽IP机场', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '住宅IP机场', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '原生IP节点', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '静态住宅IP', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: 'ISP IP', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '机房IP', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '住宅IP与机房IP区别', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '如何判断IP类型', cluster: 'IP关键词', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },

  // 11.5 协议关键词
  { keyword: 'SS机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'SSR机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'V2Ray机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'Trojan机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'Shadowsocks机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'VMess机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'VLESS机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'Hysteria2机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'TUIC机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },
  { keyword: 'sing-box机场', cluster: '协议关键词', targetUrl: '/guides/proxy-protocols-ss-vless-trojan-hysteria2/', intent: '信息科普' },

  // 11.6 Windows关键词
  { keyword: 'Windows机场', cluster: 'Windows关键词', targetUrl: '/guides/windows-clients-clash-v2rayn/', intent: '教程实操' },
  { keyword: 'Windows机场客户端', cluster: 'Windows关键词', targetUrl: '/guides/windows-clients-clash-v2rayn/', intent: '教程实操' },
  { keyword: 'Clash Windows机场', cluster: 'Windows关键词', targetUrl: '/guides/clash-complete-guide/', intent: '教程实操' },
  { keyword: 'Clash for Windows机场', cluster: 'Windows关键词', targetUrl: '/guides/clash-complete-guide/', intent: '教程实操' },
  { keyword: 'Clash Verge Rev机场', cluster: 'Windows关键词', targetUrl: '/guides/windows-clients-clash-v2rayn/', intent: '教程实操' },
  { keyword: 'Clash Meta机场', cluster: 'Windows关键词', targetUrl: '/guides/clash-complete-guide/', intent: '教程实操' },
  { keyword: 'V2RayN机场', cluster: 'Windows关键词', targetUrl: '/guides/windows-clients-clash-v2rayn/', intent: '教程实操' },
  { keyword: 'Windows机场订阅教程', cluster: 'Windows关键词', targetUrl: '/guides/windows-clients-clash-v2rayn/', intent: '教程实操' },

  // 11.7 Mac关键词
  { keyword: 'Mac机场', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'macOS机场', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'Mac机场客户端', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'Clash Mac', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'Clash Verge Rev Mac', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'Stash Mac', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'sing-box Mac', cluster: 'Mac关键词', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },

  // 11.8 Android关键词
  { keyword: 'Android机场', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: '安卓机场', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: '安卓机场客户端', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: 'v2rayNG机场', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: 'Clash Meta安卓', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: 'FlClash机场', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: 'sing-box安卓', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: '安卓订阅导入', cluster: 'Android关键词', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },

  // 11.9 iOS关键词
  { keyword: 'iOS机场', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: 'iPhone机场', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: '苹果机场客户端', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: 'Shadowrocket机场', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: '小火箭机场', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: 'Quantumult X机场', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: 'Stash机场', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: 'iOS订阅导入', cluster: 'iOS关键词', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },

  // 11.10 Linux关键词
  { keyword: 'Linux机场', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'Linux机场客户端', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'Linux代理客户端', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'sing-box Linux', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'Clash Linux', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'Mihomo Linux', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'Ubuntu代理客户端', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: 'Linux订阅导入', cluster: 'Linux关键词', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },

  // 11.11 AI关键词
  { keyword: 'AI机场推荐', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: 'ChatGPT机场推荐', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: 'Claude机场推荐', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: 'Gemini机场推荐', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: 'Codex机场推荐', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: 'AI稳定机场', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '商业转化' },
  { keyword: 'ChatGPT连接失败', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '故障排查' },
  { keyword: 'Claude无法访问', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '故障排查' },
  { keyword: 'Gemini连接问题', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '故障排查' },
  { keyword: 'AI出口IP', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '信息科普' },
  { keyword: 'AI网络环境', cluster: 'AI关键词', targetUrl: '/guides/ai-airport-chatgpt-claude-gemini/', intent: '信息科普' },

  // 11.12 流媒体关键词
  { keyword: 'Netflix机场', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '商业转化' },
  { keyword: 'Disney+机场', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '商业转化' },
  { keyword: 'YouTube机场', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '商业转化' },
  { keyword: 'TikTok机场', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '商业转化' },
  { keyword: '流媒体解锁机场', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '信息科普' },
  { keyword: '流媒体节点', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '信息科普' },
  { keyword: '流媒体地区限制', cluster: '流媒体关键词', targetUrl: '/guides/streaming-unlock-netflix-youtube-tiktok/', intent: '信息科普' },

  // 11.13 长尾问题
  { keyword: '机场推荐哪个比较稳定？', cluster: '长尾问题', targetUrl: '/guides/stable-airport-guide/', intent: '信息科普' },
  { keyword: '2026年机场推荐怎么选？', cluster: '长尾问题', targetUrl: '/guides/stable-airport-guide/', intent: '信息科普' },
  { keyword: '机场年付套餐值得买吗？', cluster: '长尾问题', targetUrl: '/guides/budget-airport-pricing/', intent: '信息科普' },
  { keyword: '机场流量倍率是什么意思？', cluster: '长尾问题', targetUrl: '/faq/', intent: '信息科普' },
  { keyword: '机场1倍倍率是什么意思？', cluster: '长尾问题', targetUrl: '/faq/', intent: '信息科普' },
  { keyword: '机场节点是什么意思？', cluster: '长尾问题', targetUrl: '/guides/network-basics-and-vpn-difference/', intent: '信息科普' },
  { keyword: '机场订阅怎么导入？', cluster: '长尾问题', targetUrl: '/guides/clash-complete-guide/', intent: '教程实操' },
  { keyword: 'Clash订阅地址怎么使用？', cluster: '长尾问题', targetUrl: '/guides/clash-complete-guide/', intent: '教程实操' },
  { keyword: '小火箭怎么添加机场？', cluster: '长尾问题', targetUrl: '/guides/ios-shadowrocket-stash-quantumultx/', intent: '教程实操' },
  { keyword: 'V2RayN怎么添加订阅？', cluster: '长尾问题', targetUrl: '/guides/windows-clients-clash-v2rayn/', intent: '教程实操' },
  { keyword: '安卓机场怎么使用？', cluster: '长尾问题', targetUrl: '/guides/android-clients-v2rayng-clash-flclash/', intent: '教程实操' },
  { keyword: 'Mac机场客户端哪个好？', cluster: '长尾问题', targetUrl: '/guides/macos-clients-clash-stash-singbox/', intent: '教程实操' },
  { keyword: 'Linux如何导入订阅？', cluster: '长尾问题', targetUrl: '/guides/linux-proxy-clients-singbox-mihomo/', intent: '教程实操' },
  { keyword: '机场晚高峰为什么会卡？', cluster: '长尾问题', targetUrl: '/guides/network-troubleshooting-handbook/', intent: '故障排查' },
  { keyword: '机场节点连接失败怎么办？', cluster: '长尾问题', targetUrl: '/guides/network-troubleshooting-handbook/', intent: '故障排查' },
  { keyword: '机场订阅失效怎么办？', cluster: '长尾问题', targetUrl: '/guides/network-troubleshooting-handbook/', intent: '故障排查' },
  { keyword: '机场支持多少设备？', cluster: '长尾问题', targetUrl: '/faq/', intent: '信息科普' },
  { keyword: '机场和VPN有什么区别？', cluster: '长尾问题', targetUrl: '/guides/network-basics-and-vpn-difference/', intent: '信息科普' },
  { keyword: 'BGP和IEPL有什么区别？', cluster: '长尾问题', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '中转和直连有什么区别？', cluster: '长尾问题', targetUrl: '/guides/airport-lines-iepl-iplc-bgp/', intent: '信息科普' },
  { keyword: '家宽IP和原生IP有什么区别？', cluster: '长尾问题', targetUrl: '/guides/native-residential-isp-ip-guide/', intent: '信息科普' },
  { keyword: '优惠码怎么使用？', cluster: '长尾问题', targetUrl: '/coupons/', intent: '教程实操' },
  { keyword: '机场年付套餐怎么计算折扣？', cluster: '长尾问题', targetUrl: '/coupons/', intent: '信息科普' },
  { keyword: '不限时流量套餐是什么意思？', cluster: '长尾问题', targetUrl: '/guides/budget-airport-pricing/', intent: '信息科普' },
];
