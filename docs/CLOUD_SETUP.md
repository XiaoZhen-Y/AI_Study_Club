# 云开发接入步骤

本项目已经加入云开发骨架，但默认仍是本地模拟模式。按下面步骤完成后，文章、资料、投票、反馈和管理员校验会优先走云函数。

## 1. 准备 AppID 和云环境

1. 在微信公众平台准备正式小程序 AppID。
2. 在微信开发者工具中打开本项目。
3. 把 `project.config.json` 里的 `appid` 从 `touristappid` 改为正式 AppID。
4. 点击“云开发”，开通一个云环境。
5. 在云开发控制台复制环境 ID。

## 2. 填写小程序云配置

打开 `miniprogram/config/cloudConfig.js`：

```js
module.exports = {
  enableCloud: true,
  envId: '你的云环境ID'
}
```

如果 `enableCloud` 为 `false` 或 `envId` 为空，小程序会继续使用本地模拟数据。

## 3. 创建数据库集合

在云开发控制台创建这些集合：

- `profiles`：用户资料。
- `articles`：科普内容。
- `polls`：投票问卷。
- `votes`：用户投票记录。
- `feedbacks`：反馈建议。
- `adminUsers`：管理员名单。

`articles` 和 `polls` 可以先不填数据，云函数会在集合为空时返回内置种子内容，方便先跑通流程。

## 4. 上传并部署云函数

在微信开发者工具中：

1. 找到 `cloudfunctions/api`。
2. 右键选择“上传并部署：云端安装依赖”。
3. 等待部署完成。

这个统一云函数支持以下 action：

- `getOpenId`
- `checkAdmin`
- `getProfile` / `saveProfile`
- `getArticles`
- `getPolls`
- `submitVote`
- `getVoteStats` / `getAllVoteStats`
- `submitFeedback` / `getFeedbacks`
- `savePoll`

## 5. 添加管理员

1. 启用云开发后，进入小程序的“我的 / 管理员入口 / 进入管理员控制台”。
2. 页面会显示当前 openid；如果没有权限，也会在提示里显示 openid。
3. 在 `adminUsers` 集合新增一条记录：

```json
{
  "openid": "这里填你的openid",
  "enabled": true,
  "name": "管理员姓名"
}
```

重新进入管理员控制台后，就会通过云函数校验管理员权限。

## 6. 大屏实时说明

大屏页会尝试监听 `votes` 集合变化；如果数据库权限或网络导致监听失败，会继续每 3 秒刷新一次云端统计。

正式活动前建议确认：

- `votes` 集合的小程序端读权限是否允许大屏监听。
- 如果不希望小程序端直接读 `votes`，可以后续增加 `pollStats` 集合，由云函数更新统计，大屏只监听 `pollStats`。
