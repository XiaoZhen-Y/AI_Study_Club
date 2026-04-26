# 项目状态

## 项目概览

- 项目名称：AI研习社微信小程序
- 项目类型：原生微信小程序
- 当前目标：完成 V0，并加入可选云开发骨架；默认本地模拟，配置云环境后可优先走云函数。

## 当前结构

- Git 远端：`https://github.com/XiaoZhen-Y/AI_Study_Club.git`
- `miniprogram/`：小程序源码。
- `miniprogram/services/dataService.js`：V0 唯一业务数据入口。
- `miniprogram/services/cloudService.js`：云开发初始化、云函数调用和大屏监听入口。
- `miniprogram/services/themeService.js`：主题状态入口。
- `miniprogram/services/adminService.js`：V0 本地管理员模拟入口。
- `miniprogram/config/cloudConfig.js`：云开发开关和环境 ID 配置。
- `cloudfunctions/api/`：统一云函数入口，按 action 处理资料、文章、投票、反馈、管理员校验。
- `miniprogram/data/mock.js`：V0 静态示例内容。
- `docs/`：导入、预览和后续接云开发说明。

## 当前状态

- 已完成：项目骨架、页面、组件、本地模拟数据服务、`首页 / 我的` tabBar、NASA 复古未来视觉、管理员控制台入口、云开发配置开关、统一云函数、基础文档。
- 已完成：Git 初始化，首个预览版提交并推送到 GitHub `main`。
- 进行中：等待微信开发者工具 GUI 编译验证和云开发部署。
- 已知问题：已配置正式 AppID；当前 `cloudConfig.enableCloud` 默认关闭；需要云环境 ID、数据库集合和云函数部署后才能使用云端数据。

## 运行与验证

- 运行方式：用微信开发者工具导入 `C:\Users\Administrator\Desktop\wechat_app`。
- 已完成验证：Node 按 UTF-8 成功解析 16 个 JSON 文件；9 个页面的 `.js/.json/.wxml/.wxss` 文件齐全；所有 JS 文件和云函数通过 `node --check`；`project.config.json` 已配置 `cloudfunctionRoot`。
- 已检测到微信开发者工具：`C:\Program Files (x86)\Tencent\微信web开发者工具`。
- 已完成打开验证：项目窗口进程标题显示 `ai-study-club - 微信开发者工具 Stable v2.01.2510290`。
- 未完成验证：CLI 预览命令未返回二维码，真实编译和扫码预览需在微信开发者工具 GUI 中确认。

## 仍然重要的背景

- 用户希望严格任务边界、少做无关优化、中文注释尽量多。
- Windows/Codex 环境中 `rg` 会报 `Access is denied`，默认不要使用 `rg`。
