# 吃惑 V1 数据库与云函数设计

## 1. 技术边界

- 客户端：原生微信小程序 + TypeScript。
- 服务端：CloudBase Node.js 云函数。
- 数据：CloudBase 文档数据库。
- 图片：CloudBase 云存储。
- 身份：微信 OpenID。
- 所有业务写操作通过云函数完成，不允许客户端直接写核心集合。

金额统一保存为整数“分”。所有可信时间使用服务端时间。

## 2. 数据集合

### users

```json
{
  "_id": "openid-or-generated-id",
  "openid": "wx-openid",
  "nickname": "小林",
  "avatarFileId": "cloud://...",
  "role": "user",
  "profileCompleted": true,
  "createdAt": "server-date",
  "updatedAt": "server-date"
}
```

约束：

- `openid` 唯一索引。
- `role` 仅允许 `user` 或 `admin`。
- 管理员角色只能由服务端配置。

### categories

```json
{
  "_id": "category-id",
  "name": "饮品",
  "status": "active",
  "sortOrder": 20,
  "createdAt": "server-date",
  "updatedAt": "server-date"
}
```

枚举：`status` 为 `active` 或 `inactive`。奶茶属性由商品的 `kind` 字段决定，不由分类决定。

### products

普通商品：

```json
{
  "_id": "product-id",
  "categoryId": "category-id",
  "name": "照烧鸡腿饭",
  "description": "微甜照烧汁",
  "imageFileId": "cloud://...",
  "kind": "normal",
  "priceCents": 2600,
  "status": "active",
  "sortOrder": 10,
  "createdAt": "server-date",
  "updatedAt": "server-date"
}
```

奶茶商品：

```json
{
  "_id": "product-id",
  "categoryId": "category-id",
  "name": "珍珠奶茶",
  "description": "红茶奶香与黑糖珍珠",
  "imageFileId": "cloud://...",
  "kind": "milk_tea",
  "prices": {
    "medium": 1200,
    "large": 1500
  },
  "status": "active",
  "sortOrder": 10,
  "createdAt": "server-date",
  "updatedAt": "server-date"
}
```

### carts

每位用户至多一条购物车：

```json
{
  "_id": "openid",
  "userId": "user-id",
  "items": [
    {
      "lineId": "uuid",
      "productId": "product-id",
      "quantity": 2,
      "options": {
        "size": "medium",
        "temperature": "standard_ice",
        "sweetness": "standard_sugar"
      },
      "itemNote": "珍珠少一点"
    }
  ],
  "updatedAt": "server-date"
}
```

购物车不保存可信价格。读取购物车时根据当前商品计算展示金额。

### favorites

每位用户至多一条收藏记录：

```json
{
  "_id": "openid",
  "userId": "user-id",
  "productIds": ["product-id-1", "product-id-2"],
  "updatedAt": "server-date"
}
```

读取收藏时只返回当前存在且允许展示的商品。彻底删除商品时，从收藏数组中移除对应商品 ID。

### orders

```json
{
  "_id": "order-id",
  "orderNo": "CH202607240001",
  "userId": "user-id",
  "userSnapshot": {
    "nickname": "小林",
    "avatarFileId": "cloud://..."
  },
  "items": [
    {
      "productId": "product-id",
      "productSnapshot": {
        "name": "珍珠奶茶",
        "imageFileId": "cloud://...",
        "kind": "milk_tea"
      },
      "quantity": 2,
      "unitPriceCents": 1500,
      "options": {
        "size": "large",
        "temperature": "less_ice",
        "sweetness": "half_sugar"
      },
      "itemNote": "珍珠少一点",
      "lineTotalCents": 3000
    }
  ],
  "totalQuantity": 2,
  "totalAmountCents": 3000,
  "status": "normal",
  "createdAt": "server-date",
  "updatedAt": "server-date",
  "cancelledAt": null
}
```

枚举：

- `status`: `normal`、`cancelled`
- `size`: `medium`、`large`
- `temperature`: `standard_ice`、`hot`、`less_ice`、`no_ice`
- `sweetness`: `standard_sugar`、`less_sugar`、`half_sugar`、`light_sugar`、`no_extra_sugar`

### order_events

```json
{
  "_id": "event-id",
  "orderId": "order-id",
  "orderNo": "CH202607240001",
  "eventType": "created",
  "operatorUserId": "user-id",
  "adminRead": false,
  "notificationStatus": "pending",
  "createdAt": "server-date",
  "readAt": null
}
```

枚举：

- `eventType`: `created`、`updated`、`cancelled`
- `notificationStatus`: `pending`、`sent`、`skipped`、`failed`

### settings

```json
{
  "_id": "global",
  "adminOpenid": "wx-admin-openid",
  "appName": "吃惑",
  "notificationTemplateId": "",
  "updatedAt": "server-date"
}
```

## 3. 推荐索引

- `users.openid`：唯一。
- `categories.status + categories.sortOrder`。
- `products.categoryId + products.status + products.sortOrder`。
- `orders.userId + orders.createdAt`。
- `favorites.userId`：唯一。
- `orders.status + orders.createdAt`。
- `orders.userSnapshot.nickname + orders.createdAt`。
- `order_events.adminRead + order_events.createdAt`。

昵称筛选数据量很小时可先使用前缀或正则查询；若以后数据增长，再单独增加标准化昵称字段。

## 4. 云函数清单

### authLogin

用途：取得当前 OpenID，创建或读取用户资料，返回角色与资料完成状态。

输入：无可信身份参数。

输出：

```json
{
  "user": {},
  "profileCompleted": false,
  "isAdmin": false
}
```

### saveProfile

用途：保存用户主动填写的头像和昵称。

校验：

- 昵称去除首尾空格后不能为空。
- 昵称长度设置合理上限。
- 头像必须为允许的云存储文件。

### getMenu

用途：返回所有上架分类及其上架商品。

普通用户不能通过参数请求下架数据。

### saveCart

用途：创建或覆盖当前用户购物车。

校验：

- 商品存在。
- 数量为正整数并设置合理上限。
- 奶茶选项属于固定枚举。
- 普通商品不得携带奶茶选项。

### getCart

用途：读取购物车并补充当前商品信息、失效状态和展示金额。

### getFavorites

用途：返回当前用户收藏且仍可展示的商品。

### toggleFavorite

用途：收藏或取消收藏一个商品。

校验：

- 商品存在。
- 收藏时商品和所属分类必须为上架状态。
- 只能修改当前用户自己的收藏。

### createOrder

事务步骤：

1. 读取并验证购物车商品。
2. 拒绝下架、已删除或分类下架的商品。
3. 按服务端当前价格计算每行金额和总金额。
4. 生成订单及完整快照。
5. 创建 `created` 未读事件。
6. 清空购物车。
7. 异步尝试发送管理员订阅消息。

### listMyOrders

用途：分页返回当前用户自己的订单。

不得接受用于冒充其他用户的 `userId`。

### getOrderDetail

用途：返回订单详情。

权限：

- 订单所有者可读。
- 管理员可读。
- 其他用户拒绝。

### updateOrder

校验：

- 当前用户是订单所有者。
- 订单状态为 `normal`。
- 所有商品仍存在且上架。
- 重新计算价格和快照。

成功后覆盖订单项目，更新 `updatedAt`，创建 `updated` 未读事件。

### cancelOrder

校验：

- 当前用户是订单所有者。
- 订单状态为 `normal`。

成功后更新为 `cancelled`，写入 `cancelledAt`，创建 `cancelled` 未读事件。

### deleteOrder

用途：由订单所有者永久删除自己的订单。

校验：

- 当前用户是订单所有者。
- 订单存在。

事务步骤：

1. 删除与该订单关联的全部 `order_events`。
2. 删除订单文档。
3. 不创建新的订单事件，不发送管理员通知。

删除后普通用户和管理员都无法再读取该订单，接口不提供恢复能力。

### reorder

用途：读取历史订单，使用当前菜单信息生成购物车草稿。

失效商品保留为带错误标记的草稿行，客户端必须移除后才能提交。

### adminListOrders

管理员专用。支持：

- `nickname`
- `dateFrom`
- `dateTo`
- `status`
- `page`
- `pageSize`

### adminSaveCategory

管理员专用。新增或编辑分类。

### adminSetCategoryStatus

管理员专用。上架或下架分类。

### adminDeleteCategory

管理员专用。删除分类；存在商品时要求显式传入级联确认标记。

### adminSaveProduct

管理员专用。新增或编辑商品，服务端根据分类类型验证价格字段。

### adminSetProductStatus

管理员专用。上架或下架商品。

### adminDeleteProduct

管理员专用。删除商品，历史订单不联动删除；同时从所有用户收藏中移除该商品 ID。

### adminUnreadSummary

管理员专用。返回未读事件数量及最近事件。

### adminMarkEventsRead

管理员专用。按事件 ID 或订单 ID 标记已读。

## 5. 通用安全规则

- 身份只从云函数执行上下文取得。
- 管理员权限只比较服务端配置的 OpenID。
- 客户端提交的价格、用户 ID、角色和时间全部不可信。
- 查询接口限制分页大小。
- 商品数量、备注和昵称设置长度上限。
- 图片上传限制格式和体积。
- 所有删除操作二次确认。
- 删除订单时同时删除关联订单事件。
- 写订单和订单事件时使用事务或具备补偿逻辑。
- 订阅消息失败不得回滚订单。

## 6. 建议错误码

| 错误码 | 含义 |
|---|---|
| `PROFILE_REQUIRED` | 尚未完成头像昵称 |
| `UNAUTHORIZED` | 未登录或身份无效 |
| `ADMIN_REQUIRED` | 需要管理员权限 |
| `ORDER_FORBIDDEN` | 无权访问该订单 |
| `ORDER_CANCELLED` | 已取消订单不可操作 |
| `ORDER_NOT_FOUND` | 订单不存在或已被删除 |
| `PRODUCT_UNAVAILABLE` | 商品已下架或删除 |
| `CATEGORY_UNAVAILABLE` | 分类已下架或删除 |
| `INVALID_OPTION` | 奶茶选项不合法 |
| `INVALID_QUANTITY` | 数量不合法 |
| `CART_EMPTY` | 购物车为空 |
| `CONFIRM_CASCADE_DELETE` | 删除分类需要确认级联删除 |
| `CONFLICT` | 数据已被其他操作更新 |

## 7. 并发与重复提交

- 创建订单接口接收客户端生成的幂等键。
- 相同用户和幂等键只允许创建一张订单。
- 修改订单携带当前 `updatedAt` 或版本号，防止旧页面覆盖新修改。
- 提交按钮请求中禁用，失败后允许重试。
