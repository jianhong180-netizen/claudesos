const GUIDES = [
  {
    slug: "appeal",
    title: "Claude 账号被封英文申诉模板与实测建议",
    category: "封号自救",
    updated: "2026-12-11",
    url: "https://claudesos.com/appeal/",
    keywords: ["申诉", "appeal", "封号", "disabled", "restricted", "导出数据"],
    summary: "提供可直接修改的英文申诉模板；账号受限后可先登录 claude.ai/restricted 导出历史聊天记录，干净环境误封建议只提交一次简明复核。",
    content: `## Claude 账号被封英文申诉模板（2026 实测）
- **先导出数据**：账号被禁用后通常仍可登录 https://claude.ai/restricted 导出历史对话记录，再通过页面申诉入口提交复核。
- **是否值得申诉**：固定住宅家宽、单机单号正常使用被误杀的账号值得申诉（约 3-7 个工作日）；公共机场/黑卡代充导致的封禁通过率极低，建议直接走 Apple 退款并清场重开。
- **英文申诉模板**：
Subject: Appeal for Disabled Claude Account

Hi Anthropic Trust & Safety Team,

My Claude account ([your-email@example.com]) was recently disabled. I use Claude strictly for legitimate software development, learning, and personal productivity, and I believe this flag may have been triggered in error.

Could you please review my account status? I am happy to verify my identity or provide any additional information if needed.

Thank you for your time and assistance.

来源：https://claudesos.com/appeal/`
  },
  {
    slug: "apple-refund",
    title: "Claude 被封号后 Apple 内购订阅费退款教程",
    category: "封号自救",
    updated: "2026-12-10",
    url: "https://claudesos.com/apple-refund/",
    keywords: ["退款", "apple", "refund", "内购", "paypal", "礼品卡"],
    summary: "通过 reportaproblem.apple.com 申请退款；美区 PayPal 付款原路退回，礼品卡付款退回 Apple ID 余额。",
    content: `## Apple 内购订阅退款步骤
1. 打开 https://reportaproblem.apple.com 并登录订阅用的美区 Apple ID。
2. 选择「请求退款（Request a refund）」，原因选「App 或内容未按预期工作」，勾选 Claude 订单提交。
3. 24-48 小时出结果：美区 PayPal 付款直接退回 PayPal；美区礼品卡付款退回 Apple ID 余额。

来源：https://claudesos.com/apple-refund/`
  },
  {
    slug: "kyc",
    title: "Claude 弹出手机号验证或 Persona KYC 怎么处理",
    category: "开号与订阅",
    updated: "2026-12-11",
    url: "https://claudesos.com/kyc/",
    keywords: ["kyc", "persona", "手机", "手机号", "验证", "指纹浏览器", "身份核验"],
    summary: "注册弹手机号说明环境不干净建议直接弃号；弹 KYC 建议换号换家宽，或更换干净家宽静置 24 小时后再认证；不要用指纹浏览器。",
    content: `## 手机号验证与 Persona KYC 处理策略
- **注册时弹手机号验证**：说明当前 IP 或设备环境已被标记，直接弃号换干净环境重开，不要强行接码。
- **弹出 Persona KYC**：最稳方案是清场换号、改用纯净住宅家宽 + 老 Google 号重开免 K 号；不想换号则先换干净家宽 IP 静置 24 小时后再试。
- **避坑**：不要用指纹浏览器注册 Claude，其伪造特征比真实电脑更明显。

来源：https://claudesos.com/kyc/`
  },
  {
    slug: "ip",
    title: "Claude 住宅家宽 IP 选型与中转配置",
    category: "环境与防封",
    updated: "2026-12-10",
    url: "https://claudesos.com/ip/",
    keywords: ["家宽", "ip", "中转", "nodemach", "cliproxy", "dmit", "搬瓦工", "vps"],
    summary: "推荐「DMIT / 搬瓦工中转 + NodeMach 住宅家宽固定出口」双层架构，预算紧可选 CliProxy。",
    content: `## 住宅家宽与中转推荐架构
- **拓扑**：国内 → 优质中转 VPS（只做加速，不当出口）→ 固定住宅家宽出口 → Anthropic。
- **主力家宽**：NodeMach（极少弹 KYC，开号与长期主力首选）：https://www.nodemach.com/welcome?vcd=2e10a430
- **备选家宽**：CliProxy（价格更低，预算紧仅用 Pro 可试）：https://share.cliproxy.com/share/hnjxim7ot
- **中转线路**：首选 DMIT（https://www.dmit.io/aff.php?aff=31820），备选搬瓦工（https://bwh81.net/aff.php?aff=86537）。

来源：https://claudesos.com/ip/`
  },
  {
    slug: "cleanup",
    title: "Claude 换新号前彻底清理电脑与 Claude Code 本地残留命令",
    category: "封号自救",
    updated: "2026-12-10",
    url: "https://claudesos.com/cleanup/",
    keywords: ["清理", "cleanup", "残留", "换号", "缓存", "mac", "windows"],
    summary: "提供 macOS / Linux 与 Windows PowerShell 一键清理 Claude Code、桌面端缓存与系统凭据命令，防止新号连坐。",
    content: `## 换号前清场命令
### macOS / Linux
rm -rf ~/.claude ~/.claude.json
rm -rf ~/Library/Application\\ Support/Claude
rm -rf ~/Library/Caches/com.anthropic.claudefordesktop
rm -rf ~/Library/Preferences/com.anthropic.claudefordesktop.plist

### Windows PowerShell
Remove-Item -Recurse -Force "$env:USERPROFILE\\.claude" -ErrorAction SilentlyContinue
Remove-Item -Force "$env:USERPROFILE\\.claude.json" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:APPDATA\\Claude" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\\AnthropicClaude" -ErrorAction SilentlyContinue

同时清理浏览器 claude.ai / anthropic.com Cookie 与系统钥匙串/凭据管理器旧条目。

来源：https://claudesos.com/cleanup/`
  },
  {
    slug: "gift-card",
    title: "美区 Apple 礼品卡安全购买渠道与黑卡避坑",
    category: "开号与订阅",
    updated: "2026-12-10",
    url: "https://claudesos.com/gift-card/",
    keywords: ["礼品卡", "gift card", "美区", "黑卡", "apple pay", "72小时"],
    summary: "第三方平台集中断货，当前推荐 Apple Store App + Apple Pay 小额试买，严禁闲鱼/低价代充黑卡。",
    content: `## 美区 Apple 礼品卡渠道实测
- **推荐**：官方 Apple Store App + Apple Pay 购买（先小额试水）。
- **断货预警**：Pockyt Shop、SEAGM、币安等第三方渠道自 12 月 4 日起集中断货。
- **严禁**：闲鱼、淘宝低于汇率的低价卡/代充（易混黑卡导致整个美区 Apple ID 停用）。
- **72 小时限制**：不要连续重复点购买，等待 24-72 小时或联系美区 Apple 客服解除。

来源：https://claudesos.com/gift-card/`
  },
  {
    slug: "claude-code-errors",
    title: "Claude Code 常见报错（403 / 429 / 代理不一致）速查手册",
    category: "开发者手册",
    updated: "2026-12-11",
    url: "https://claudesos.com/claude-code-errors/",
    keywords: ["claude code", "403", "429", "报错", "login", "resume", "anthropic_api_key"],
    summary: "排查 403 / 429 / 无限 /login：核对 status.claude.com、检查 ANTHROPIC_API_KEY 环境变量覆盖、避免 --resume 旧令牌，并用 curl -4 ipinfo.io 核对出口。",
    content: `## Claude Code 403 / 429 / 登录死循环排查
1. **先查是否为平台故障**：访问 https://status.claude.com 确认无 Cloudflare 403 全局波动。
2. **检查环境变量覆盖**：CLI 内输入 /status，若存在旧的 ANTHROPIC_API_KEY 会覆盖 Pro/Max 登录导致 403，执行 unset ANTHROPIC_API_KEY（PowerShell 用 Remove-Item Env:ANTHROPIC_API_KEY）后 /logout 重登。
3. **避免 --resume 过期令牌**：新开干净会话测试 OAuth 是否正常。
4. **核对终端出口 IP**：执行 curl -4 https://ipinfo.io/json 确认与浏览器出口一致，不一致请开启 Tun 模式并关闭 IPv6。

来源：https://claudesos.com/claude-code-errors/`
  },
  {
    slug: "tun-ipv6",
    title: "为什么使用 Claude 必须开启 Tun 模式并关闭 IPv6",
    category: "环境与防封",
    updated: "2026-12-10",
    url: "https://claudesos.com/tun-ipv6/",
    keywords: ["tun", "ipv6", "泄漏", "webrtc", "dns", "代理"],
    summary: "开启 Tun 接管终端与桌面端三层流量；关闭系统与代理内核 IPv6 防止本地公网 IPv6 绕过代理直连触发风控。",
    content: `## Tun 必开、IPv6 必关原因
- **Tun 模式**：普通系统代理只管浏览器，Claude Code 终端和 Electron 桌面端常绕过代理直连。开 Tun 才能保证整机流量走同一固定家宽出口。
- **关闭 IPv6**：国内宽带默认分配公网 IPv6，若代理只接管 IPv4，访问 claude.ai 时会走本地 IPv6 裸奔出海，瞬间触发跨区风控。

来源：https://claudesos.com/tun-ipv6/`
  }
];

const TOOLS = [
  {
    name: "list_guides",
    description: "列出 ClaudeSOS（claudesos.com）全部 Claude 防封、开号、家宽、KYC、申诉与 Claude Code 排查专题目录。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "search_guides",
    description: "按关键词检索 ClaudeSOS 知识库（如 KYC、403、申诉、Apple 退款、家宽、Tun、IPv6、清理命令、礼品卡）。",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "搜索关键词或问题描述" }
      },
      required: ["query"]
    }
  },
  {
    name: "read_guide",
    description: "按专题 slug 读取 ClaudeSOS 对应指南的完整实战内容与出处链接。",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "专题标识：appeal, apple-refund, kyc, ip, cleanup, gift-card, claude-code-errors, tun-ipv6"
        }
      },
      required: ["slug"]
    }
  }
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id",
  "Content-Type": "application/json; charset=utf-8"
};

function jsonRpcResult(id, result) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), {
    status: 200,
    headers: CORS_HEADERS
  });
}

function jsonRpcError(id, code, message) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }), {
    status: 200,
    headers: CORS_HEADERS
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      name: "ClaudeSOS MCP Server",
      version: "1.0.0",
      transport: "Streamable HTTP (JSON-RPC 2.0 POST)",
      endpoint: "https://claudesos.com/api/mcp",
      docs: "https://claudesos.com/mcp/",
      llms_txt: "https://claudesos.com/llms.txt",
      tools: TOOLS.map((t) => t.name)
    }, null, 2),
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonRpcError(null, -32700, "Invalid JSON");
  }

  const { id, method, params } = body || {};

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "claudesos-mcp", version: "1.0.0" }
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "list_guides") {
      const text = GUIDES.map(
        (g) => `- [${g.slug}] ${g.title}（${g.category} · 更新于 ${g.updated}）\n  摘要：${g.summary}\n  链接：${g.url}`
      ).join("\n\n");
      return jsonRpcResult(id, { content: [{ type: "text", text }] });
    }

    if (toolName === "search_guides") {
      const q = String(args.query || "").trim().toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored = GUIDES.map((g) => {
        const hay = `${g.slug} ${g.title} ${g.category} ${g.summary} ${g.keywords.join(" ")} ${g.content}`.toLowerCase();
        let score = 0;
        for (const tk of tokens) {
          if (hay.includes(tk)) score += 1;
          if (g.title.toLowerCase().includes(tk) || g.keywords.some((k) => k.includes(tk))) score += 2;
        }
        return { g, score };
      }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);

      if (!scored.length) {
        return jsonRpcResult(id, {
          content: [{ type: "text", text: `未找到与「${args.query}」直接匹配的专题。可调用 list_guides 查看全部 8 篇指南，或访问 https://claudesos.com/` }]
        });
      }

      const text = scored.slice(0, 4).map(({ g }) => g.content).join("\n\n---\n\n");
      return jsonRpcResult(id, { content: [{ type: "text", text }] });
    }

    if (toolName === "read_guide") {
      const slug = String(args.slug || "").trim().toLowerCase();
      const g = GUIDES.find((x) => x.slug === slug);
      if (!g) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: `未找到 slug="${slug}"。可用值：${GUIDES.map((x) => x.slug).join(", ")}` }]
        });
      }
      return jsonRpcResult(id, { content: [{ type: "text", text: g.content }] });
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
