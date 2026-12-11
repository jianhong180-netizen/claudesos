# 说明与披露（NOTICE）

## 1. 独立性与数据边界
- **非官方资料**：[ClaudeSOS (claudesos.com)](https://claudesos.com) 为独立第三方中文知识站与环境自检工具集，与 Anthropic PBC、Apple Inc. 无隶属、授权或官方合作关系。
- **统计边界**：站内提到的实测封号率与 KYC 触发率源自合作环境与社区样本复盘，并非 Anthropic 官方统计数据，仅作前置环境对照参考；**任何个人或服务商均无法保证 100% 不封号**。详见 [docs/data/sources.md](docs/data/sources.md)。
- **合规提示**：根据 Anthropic 官方 [Supported Regions](https://www.anthropic.com/legal/supported-regions) 与 [Consumer Terms](https://www.anthropic.com/legal/consumer-terms)，中国大陆及香港不在 Claude 直接支持地区列表中，跨区使用与外区支付的相关条款与账号风险由使用者自行评估并承担。

## 2. 商业链接与推广返佣披露（AFF）
- 文档与网站中提到的部分基础设施服务商链接（包含 **NodeMach**、**CliProxy**、**DMIT**、**搬瓦工 / BandwagonHost**）带有推广返佣参数（Affiliate Links）。
- 推荐排序与适用边界严格依据一线实测表现制定（例如明确标注「开号第一步勿用 CliProxy，仅作预算有限且日常跑 Pro 的备选」），不会因返佣关系隐瞒缺陷或做无条件担保。

## 3. 第三方引用与商标说明
- 文中引用的 Anthropic、Claude、Claude Code、Apple、App Store、PayPal、Stripe、Persona、IPQS、Scamalytics、IPPure、TrustIP、BrowserLeaks、UC Davis、Stony Brook、Castle、Fingerprint 等名称、商标及论文均归原权利人所有。
- 技术研究论文及行业报告均以超链接形式指向原出处，便于读者自行核对原文。

## 4. 安全与开源审计
- 本地体检脚本 [`skills/claudesos/scripts/diagnose.py`](skills/claudesos/scripts/diagnose.py) 源码全量公开且仅使用 Python 标准库执行只读检测：不读取本地凭据文件、不上传系统环境变量、不修改任何网络或账号配置。
