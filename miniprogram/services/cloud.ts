import { CLOUD_ENV_ID } from '../config/cloud';

type CloudFunctionName =
  | 'authLogin'
  | 'saveProfile'
  | 'getMenu'
  | 'getCart'
  | 'saveCart'
  | 'listMyOrders'
  | 'createOrder'
  | 'updateOrder'
  | 'cancelOrder'
  | 'deleteOrder'
  | 'getFavorites'
  | 'toggleFavorite';

export async function callCloud<T>(
  name: CloudFunctionName,
  data: Record<string, unknown> = {}
): Promise<CloudResult<T>> {
  if (!wx.cloud) {
    return { ok: false, error: '当前基础库不支持云开发' };
  }

  try {
    const result = await wx.cloud.callFunction({
      name,
      data,
      config: CLOUD_ENV_ID ? { env: CLOUD_ENV_ID } : undefined
    });
    return { ok: true, data: result.result as T };
  } catch (error) {
    const message = error instanceof Error ? error.message : '云函数调用失败';
    return { ok: false, error: message };
  }
}

export const cloudApi = {
  login: () => callCloud<IUserProfile>('authLogin'),
  saveProfile: (profile: Pick<IUserProfile, 'nickname' | 'avatarUrl'>) =>
    callCloud<IUserProfile>('saveProfile', profile),
  getMenu: () => callCloud<{ categories: unknown[]; products: Product[] }>('getMenu'),
  getCart: () => callCloud<{ items: CartLine[] }>('getCart'),
  saveCart: (items: CartLine[]) => callCloud<{ items: CartLine[] }>('saveCart', { items }),
  listMyOrders: () => callCloud<{ orders: OrderRecord[] }>('listMyOrders'),
  createOrder: (items: CartLine[]) => callCloud<OrderRecord>('createOrder', { items }),
  updateOrder: (orderId: string, items: CartLine[]) =>
    callCloud<OrderRecord>('updateOrder', { orderId, items }),
  cancelOrder: (orderId: string) =>
    callCloud<OrderRecord>('cancelOrder', { orderId }),
  deleteOrder: (orderId: string) =>
    callCloud<{ deleted: boolean }>('deleteOrder', { orderId }),
  getFavorites: () => callCloud<{ productIds: string[] }>('getFavorites'),
  toggleFavorite: (productId: string) =>
    callCloud<{ productIds: string[] }>('toggleFavorite', { productId })
};
