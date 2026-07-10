# 去水印微信小程序 — 极简版

抖音 / 快手 / 小红书 / B站 短视频去水印解析下载工具。

**功能：粘贴链接 → 一键解析 → 保存到相册**

## 项目结构

```
pages/index/    首页（唯一页面，极简设计）
utils/
  config.js      API 地址配置
  request.js     请求封装
  clipboard.js   剪贴板工具
  util.js        工具函数
```

## 使用方式

1. 复制抖音/快手/小红书/B站视频分享链接
2. 打开小程序 → 自动粘贴（或手动粘贴）
3. 点击「解析」→ 预览视频
4. 点击「保存到相册」或「复制链接」

## 本地开发

1. 在微信开发者工具中导入本项目
2. 修改 `utils/config.js` 中的 `baseURL` 为你的后端地址
3. 开启「不校验合法域名」进行本地调试

## 配套后端

https://github.com/luluszyd24101-sudo/media-parser

## 部署文档

详见后端仓库的 [DEPLOY.md](https://github.com/luluszyd24101-sudo/media-parser/blob/starter/DEPLOY.md)

## License

MIT
