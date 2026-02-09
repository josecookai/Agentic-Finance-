# 00 — Product brief

## 目标

给每个 AI agent 提供“最简单接入”的支付层：

- **Crypto**：为 agent 生成/管理钱包（Base/EVM + Solana），支持 USDC/ETH/SOL 转账与收款。
- **Fiat**：先实现“**raise payment → 人工/策略批准**”闭环；为后续接入真正的 virtual card issuing（expiry/CVV 可直接支付）预留抽象。
- **API/Skill**：既能作为 HTTP API 被任何 agent 调用，也能提供 tools/skills 封装，做到一两次函数调用完成支付/转账。

## 典型场景

### 场景 1：订机票 / 定酒店 / 订餐厅

1. Agent 搜索并确认可选项（航班/酒店/餐厅）。
2. Agent 创建 `payment_request`（merchant=travel/restaurant）并附带理由/明细（行程、入住日期、取消政策、总价）。
3. Policy 引擎评估：金额、商户、白名单规则、是否需要人工批准。
4. 人工批准后，系统返回“可支付产物”（PoC 使用支付链接/checkout；Phase 2 可替换为 issuing 直接刷卡）。

> PoC 提供一个极简 GUI（onboarding + approvals）用于人类审阅与批准。

### 场景 2：OpenRouter 购买更多 token

1. Agent 检测剩余额度不足。
2. 创建 `payment_request`（merchant=openrouter/topup）并给出消耗预测与所需充值金额。
3. 批准后得到支付链接，完成充值并回写状态。

### 场景 3：Crypto 钱包打赏另一个地址或 agent（例：5 USDC）

1. Agent 发起 `transfer`：asset=USDC，amount=5，to=<address>
2. Policy 判断（白名单地址/限额/强制人工批准）。
3. 若需要批准：状态进入 `pending_approval`；批准后提交链上交易并记录 `tx_hash`。

## 非目标（PoC 不做）

- 完整的 KYC / AML / 税务报表
- 争议/退款/chargeback 全流程
- 复杂风控模型（PoC 只做最小 policy + human approval）
