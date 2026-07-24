# CloudBase 云函数

客户端的 CloudBase 调用入口已经集中在
`miniprogram/services/cloud.ts`，函数名与
`docs/chi-huo-v1-data-api.md` 保持一致。

当前客户端会先使用本地演示数据和本地存储，方便直接预览完整 UI 与点餐流程。
下一阶段部署云端时，在此目录依照数据接口文档分别创建云函数，并在
`miniprogram/config/cloud.ts` 填写正式环境 ID。

