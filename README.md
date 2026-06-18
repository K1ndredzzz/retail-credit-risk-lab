# Retail Credit Risk Strategy Lab

零售信贷风控策略沙盘。MVP 使用 synthetic applicants、评分卡、规则引擎、额度建议和组合指标，展示消费贷贷前审批策略在通过率、坏账率、收益、损失和风险暴露之间的权衡。

## Docker Compose 一键部署

```bash
docker compose up -d
```

打开 `http://127.0.0.1:5280`。Compose 使用固定镜像 `fuzhouxing/retail-credit-risk-lab:1.0.1`，服务健康状态可通过以下命令查看：

```bash
docker compose ps
curl http://127.0.0.1:5280/api/health
```

默认不启用 AI 分析，但组合沙盘功能可正常使用。启用 AI 时，复制 `.env.example` 为 `.env` 并填写：

```dotenv
APP_PORT=5280
AI_BASE_URL=https://api.example.com/v1
AI_API_KEY=replace-with-server-key
AI_MODEL=replace-with-model-id
AI_TIMEOUT_MS=90000
```

`APP_PORT` 可修改宿主机端口；容器内端口固定为 `5280`。更新和停止：

```bash
docker compose pull
docker compose up -d

docker compose down
```

Docker Hub 同时发布 `1.0.1` 和 `latest`。Compose 固定使用 `1.0.1`，避免浮动标签导致部署结果变化。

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
APP_PORT=5280
AI_BASE_URL=https://api.example.com/v1
AI_API_KEY=replace-with-server-key
AI_MODEL=replace-with-model-id
AI_TIMEOUT_MS=90000
PORT=5280
```

`AI_BASE_URL` 应指向服务的 API base URL，服务端会调用其 `/chat/completions`。`AI_API_KEY` 只由 Node 服务读取，不会进入浏览器 bundle。

`AI_TIMEOUT_MS` 控制服务端等待上游 AI 响应的时间，默认 `90000` 毫秒（90 秒），可配置范围为 1000-300000 毫秒。非法值会回退到默认值。

AI 分析仅接收策略参数、组合指标、基准差异、风险等级、原因码和渠道表现等聚合数据，不发送申请人 ID 或逐笔申请记录。分析结果支持安全的轻量 Markdown，原始 HTML、图片和外部链接不会渲染。AI 输出只用于 synthetic portfolio simulation 的策略解读，不参与规则、评分卡、额度或审批决策。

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
