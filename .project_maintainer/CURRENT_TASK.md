# 当前任务

## 任务理解

- 用户现在希望接入云开发。
- 本次实现云开发骨架和统一云函数，但默认保持本地模拟模式，避免未配置云环境时小程序不可用。

## 当前状态

- 状态：已完成云开发骨架接入，等待用户配置云环境并部署云函数。
- 最近进展：新增 `cloudConfig`、`cloudService`、统一云函数 `api`；`dataService` 支持云端异步调用并失败回退本地；大屏支持监听 `votes` 集合变化并保留定时刷新兜底。
- 阻塞项：已写入正式 AppID；还需要用户在微信开发者工具中重新打开项目、开通云开发、填写云环境 ID、创建数据库集合、上传部署云函数。

## 验证计划

- 已做：Node 按 UTF-8 成功解析 16 个 JSON 文件；检查 9 个页面文件齐全；所有 JS 文件和云函数通过 `node --check`；确认 `cloudfunctionRoot` 为 `cloudfunctions/`。
- 待做：在微信开发者工具 GUI 中点击“编译”，再检查模拟器页面和真机预览能力。

## 交接备注

- AppID 已配置为 `wx9b1861b15a6afefa`。
- 启用云开发前，按 `docs/CLOUD_SETUP.md` 填写 `miniprogram/config/cloudConfig.js` 并部署 `cloudfunctions/api`。
- 管理员权限正式版已走云函数和 `adminUsers` 集合；本地 `adminService` 只作为未启用云开发时的模拟。
