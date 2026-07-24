const CART_KEY = 'chi_huo_cart_v1';
const FAVORITES_KEY = 'chi_huo_favorites_v1';
const ORDERS_KEY = 'chi_huo_orders_v1';
const PROFILE_KEY = 'chi_huo_profile_v1';

export function getCart(): CartLine[] {
  return wx.getStorageSync(CART_KEY) || [];
}

export function saveCart(lines: CartLine[]): void {
  wx.setStorageSync(CART_KEY, lines);
  const app = getApp<IAppOption>();
  app.globalData.cartCount = lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartCount(): number {
  return getCart().reduce((sum, line) => sum + line.quantity, 0);
}

export function addCartLine(next: Omit<CartLine, 'lineId' | 'quantity'>): void {
  const lines = getCart();
  const key = JSON.stringify([next.productId, next.options || null, next.itemNote]);
  const existing = lines.find(line =>
    JSON.stringify([line.productId, line.options || null, line.itemNote]) === key
  );
  if (existing) existing.quantity += 1;
  else lines.push({ ...next, lineId: `${Date.now()}_${Math.random()}`, quantity: 1 });
  saveCart(lines);
}

export function getFavoriteIds(): string[] {
  return wx.getStorageSync(FAVORITES_KEY) || [];
}

export function toggleFavoriteId(id: string): string[] {
  const ids = getFavoriteIds();
  const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
  wx.setStorageSync(FAVORITES_KEY, next);
  return next;
}

export function getOrders(): OrderRecord[] {
  return wx.getStorageSync(ORDERS_KEY) || [];
}

export function saveOrders(orders: OrderRecord[]): void {
  wx.setStorageSync(ORDERS_KEY, orders);
}

export function getProfile(): IUserProfile | null {
  return wx.getStorageSync(PROFILE_KEY) || null;
}

export function saveProfile(profile: IUserProfile): void {
  wx.setStorageSync(PROFILE_KEY, profile);
  getApp<IAppOption>().globalData.user = profile;
}
