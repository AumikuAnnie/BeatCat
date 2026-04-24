# Beatcat

Beatcat 是一个黑白像素风节奏跳跃小游戏。玩家根据鼓点辅助提示点击或按空格，让小猫在两侧平台之间跳跃，并通过判定获得分数和连击。

## 功能

- Phaser + Vite + TypeScript 实现的网页小游戏
- 鼓点辅助方块提示
- 分数、Combo、Energy、命中判定统计
- 右侧 Top 10 榜单区域
- 上榜后输入名称，支持“确定”和“取消”
- 榜单支持滚轮 / 拖动查看更多信息
- 榜单记录保存在本地后端 JSON 数据库中，不依赖浏览器缓存

## 操作方式

- 点击屏幕：跟随当前鼓点跳跃
- Space：跟随当前鼓点跳跃
- 结算页 Retry：重新开始游戏

## 计分规则

Score 来自累计跳跃高度：

- Perfect / Great / Good 会增加分数和 Combo
- Miss 会中断 Combo
- MAXcombo 会记录本局最高连击
- Energy 降到 0 或歌曲结束时进入结算页

## Top 10 榜单

榜单展示：

- 名称
- Score
- MAXcombo
- 时间

当本局成绩进入 Top 10 时，结算页会显示名称输入框：

- 点击“确定”：使用输入名称记录成绩
- 点击“取消”：使用 `匿名用户` 记录成绩
- 空名称也会记录为 `匿名用户`

榜单数据由后端保存到：

```text
server/data/leaderboard.json
```

因此清理浏览器缓存或 localStorage 后，榜单不会消失。

## 安装

```bash
npm install
```

## 开发运行

```bash
npm run dev
```

该命令会同时启动：

- Vite 前端服务：`http://localhost:5173`
- 榜单后端服务：`http://localhost:3001`

前端通过 `/api/leaderboard` 访问后端，Vite 会在开发环境中代理到后端服务。

## 单独启动后端

```bash
npm run server
```

后端接口：

- `GET /api/leaderboard`：获取 Top 10 榜单
- `POST /api/leaderboard`：提交成绩
- `DELETE /api/leaderboard`：清空榜单

## 构建

```bash
npm run build
```

构建输出在 `dist/`。

## 清空榜单

开发时可以调用后端接口清空：

```bash
curl -X DELETE http://localhost:3001/api/leaderboard
```

也可以手动将 `server/data/leaderboard.json` 改回：

```json
[]
```
