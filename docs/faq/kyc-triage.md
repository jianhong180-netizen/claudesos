# 弹了身份验证（KYC）或被限制，先分清是哪种状态

很多人把终端 403 假封号当成真封号直接弃号，也有人把已停用账号拿去反复折腾。动手前先用 30 秒分清你属于下面哪一类。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/faq-kyc-triage/](https://claudesos.com/faq-kyc-triage/)  
> **栏目：** 常见问题 · **最后核对：** 2026-12-11 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 一、三种受限状态的快速对照表

1. **假封号 / 终端 403 / 429 限流**：网页版 `claude.ai` 还能正常聊天，只有终端 Claude Code 报 403、429 或无限 `/login`。九成不是封号，先查 [Claude Code 报错排查指南](../start/claude-code.md)（优先排查 `status.claude.com`、`ANTHROPIC_API_KEY` 环境变量覆盖与 Tun 代理）。
2. **Persona 身份核验（KYC）**：页面明确弹出 Persona 验证界面要求上传证件与自拍。多由公共机场节点、机房 IP 直连、或短时间跨国家跳变触发。
3. **账号已停用（Account Disabled）**：登录后直接跳转 `claude.ai/restricted` 或收到官方停用邮件，说明已被封禁。

## 二、已经弹了 Persona KYC 怎么处理最稳？

- **如果是新号、还没充大额会员**：最推荐直接放弃换干净环境重开，不要在脏节点下反复提交身份验证。
- **如果已经充了 Max/Ultra 想保号**：先切到固定纯净美国住宅家宽、确保开 Tun 关 IPv6，静置 24 小时后再尝试；若验证不通过或随后停号，第一时间走 [Apple 内购退款](../recovery/apple-refund.md) 止损。

## 三、如果确认已停用，立刻按 4 步止损

1. 第一时间登录 `https://claude.ai/restricted` 导出所有历史对话与项目资料；
2. 前往 [英文申诉信生成器](../recovery/appeal.md) 定制一封不撞模板的英文申诉邮件；
3. 如果是 iPhone 美区 Apple ID 内购，立刻去 `reportaproblem.apple.com` 申请 [Apple 官方退款](../recovery/apple-refund.md)；
4. 准备换新号前，务必先按 [换号清场指南](../recovery/cleanup.md) 删干净旧缓存，避免新号连坐。

---

📎 **在线原文与工具：** [https://claudesos.com/faq-kyc-triage/](https://claudesos.com/faq-kyc-triage/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
