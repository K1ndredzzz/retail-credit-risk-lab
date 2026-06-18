# Retail Credit Risk Strategy Lab

零售信贷风控策略沙盘。MVP 使用 synthetic applicants、评分卡、规则引擎、额度建议和组合指标，展示消费贷贷前审批策略在通过率、坏账率、收益、损失和风险暴露之间的权衡。

## 本地运行

```bash
npm install
npm run generate:icons
npm run dev
```

默认地址为 `http://127.0.0.1:5280`。开发模式由 Node 服务承载 `/api`，并通过 Vite middleware 提供前端资源。

## AI 策略分析

复制 `.env.example` 为 `.env`，填写 OpenAI 兼容服务配置：

```dotenv
AI_BASE_URL=https://api.example.com/v1
AI_API_KEY=replace-with-server-key
AI_MODEL=replace-with-model-id
PORT=5280
```

`AI_BASE_URL` 应指向服务的 API base URL，服务端会调用其 `/chat/completions`。`AI_API_KEY` 只由 Node 服务读取，不会进入浏览器 bundle。

AI 分析仅接收策略参数、组合指标、基准差异、风险等级、原因码和渠道表现等聚合数据，不发送申请人 ID 或逐笔申请记录。AI 输出只用于 synthetic portfolio simulation 的策略解读，不参与规则、评分卡、额度或审批决策。

未配置上述变量时，现有沙盘功能照常运行；策略实验室会显示明确的“AI 服务未配置”状态。

## 生产运行

```bash
npm run build
npm start
```

## 验证

```bash
npm test
npm run build
npm audit
```

所有申请人和征信特征均为 synthetic data，仅用于教育和作品集模拟，不用于真实信贷审批。
