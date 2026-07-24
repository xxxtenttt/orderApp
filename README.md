# 吃惑微信小程序

这是“吃惑”的第一版微信小程序客户端。当前已经包含：

- 奶白到淡蜜桃粉的 Kitty 风格点餐首页
- 早饭、午饭、晚饭、饮品四个分类
- 商品收藏、购物车和订单记录
- 奶茶规格、温度、甜度与单品备注弹窗
- 首次进入时选择微信头像并填写昵称
- 自定义五栏底部导航
- CloudBase 接口适配层

## 在微信开发者工具中打开

1. 导入本目录 `D:\programs\orderApp`。
2. 在 `project.config.json` 中将 `touristappid` 换成自己的小程序 AppID。
3. 先使用本地模式预览客户端流程。
4. 创建 CloudBase 环境后，可在
   `miniprogram/config/cloud.ts` 填写环境 ID，并按
   `docs/chi-huo-v1-data-api.md` 部署云函数。

运行本地结构检查：

```powershell
node scripts/check-miniprogram.js
```

