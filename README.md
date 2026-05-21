> **声明：本项目代码由 deepseek-v4-pro 生成**

# Code Review Bot — 前端面板

> Code Review Bot 的 Web 管理面板，提供审查统计仪表盘、历史记录查询和详情查看。

## 技术栈

| 技术 | 用途 |
|------|------|
| Vue 3 (Composition API + `<script setup>`) | UI 框架 |
| Vite 5 | 构建工具与开发服务器 |
| Vue Router 4 | 前端路由 |
| Chart.js + vue-chartjs | 趋势图表可视化 |
| dayjs | 日期处理与格式化 |

## 项目结构

```
code-review-ui/
├── index.html                    # HTML 入口
├── package.json                  # 依赖与脚本
├── vite.config.js                # Vite 配置（含 /api 代理）
└── src/
    ├── main.js                   # Vue 应用入口
    ├── App.vue                   # 根组件
    ├── router/index.js           # 路由配置
    ├── api/review.js             # 后端 API 封装
    ├── views/
    │   ├── Dashboard.vue         # 仪表盘（统计卡片 + 趋势图）
    │   ├── ReviewList.vue        # 审查记录列表（分页表格）
    │   └── ReviewDetail.vue      # 审查详情（文件卡片 + 问题列表）
    ├── components/
    │   ├── AppLayout.vue         # 全局布局（侧边栏 + 顶栏 + 内容区）
    │   ├── StatCard.vue          # 统计卡片组件（5 色主题）
    │   ├── TrendChart.vue        # Chart.js 趋势折线图封装
    │   └── IssueList.vue         # 问题列表（安全/性能/规范分类）
    └── styles/
        └── main.css              # 全局样式 + Design System
```

## 路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | Dashboard | 统计卡片 + 30 天质量趋势折线图 |
| `/reviews` | ReviewList | 审查记录分页列表 |
| `/reviews/:id` | ReviewDetail | 单次审查详情（逐文件问题卡片） |

## 启动

```bash
# 安装依赖
npm install

# 开发模式（热更新，端口 3000）
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## API 代理

`vite.config.js` 中配置了 `/api` 反向代理到后端 `http://localhost:8099`，开发时无需处理跨域：

```js
proxy: {
  '/api': {
    target: 'http://localhost:8099',
    changeOrigin: true
  }
}
```

## 组件说明

| 组件 | 职责 |
|------|------|
| **AppLayout** | 深色侧边栏 + 白色内容区布局；显示当前项目、导航切换仪表盘/审查记录 |
| **Dashboard** | 6 个统计卡片（总数/阻断/严重/警告/建议/平均耗时）+ Chart.js 趋势图 |
| **ReviewList** | 分页表格，展示 Commit、分支、各严重度计数、耗时、状态，点击进入详情 |
| **ReviewDetail** | 严重度徽标 + 问题统计栏 + 逐文件卡片，问题按安全/性能/规范分组 |
| **StatCard** | 通用统计卡片，支持蓝/红/绿/黄/紫 5 色主题 |
| **TrendChart** | 三条线（严重/警告/建议），平滑曲线 + 区域填充，30 天趋势 |
| **IssueList** | 解析 JSON 格式问题数据，严重度着色左边框，显示行号 + 描述 + 修复建议 |
