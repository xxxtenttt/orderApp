import { getCart, saveCart, getOrders, saveOrders } from '../../utils/storage';
import { money, optionText } from '../../utils/format';

Page({
  data: {
    lines: [] as any[],
    totalQuantity: 0,
    totalText: money(0)
  },
  onShow() {
    this.refresh();
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ selected: 2, cartCount: getApp<IAppOption>().globalData.cartCount });
  },
  refresh() {
    const lines = getCart();
    const totalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
    this.setData({
      lines: lines.map(line => ({
        ...line,
        optionText: optionText(line.options),
        lineTotalText: money(line.unitPriceCents * line.quantity)
      })),
      totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
      totalText: money(totalCents)
    });
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ cartCount: getApp<IAppOption>().globalData.cartCount });
  },
  changeQuantity(event: WechatMiniprogram.TouchEvent) {
    const lines = getCart();
    const line = lines.find(item => item.lineId === event.currentTarget.dataset.id);
    if (!line) return;
    line.quantity += Number(event.currentTarget.dataset.delta);
    saveCart(lines.filter(item => item.quantity > 0));
    this.refresh();
  },
  deleteLine(event: WechatMiniprogram.TouchEvent) {
    saveCart(getCart().filter(item => item.lineId !== event.currentTarget.dataset.id));
    this.refresh();
  },
  submitOrder() {
    const lines = getCart();
    if (!lines.length) return;
    const now = Date.now();
    const orders = getOrders();
    orders.unshift({
      id: `order_${now}`,
      orderNo: `CH${now}`,
      status: 'normal',
      createdAt: now,
      items: lines,
      totalAmountCents: lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0)
    });
    saveOrders(orders);
    saveCart([]);
    wx.showToast({ title: '点单已提交', icon: 'success' });
    setTimeout(() => wx.switchTab({ url: '/pages/orders/index' }), 500);
  },
  goMenu() {
    wx.switchTab({ url: '/pages/menu/index' });
  }
});
