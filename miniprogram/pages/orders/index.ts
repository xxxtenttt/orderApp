import { getOrders, saveOrders, saveCart } from '../../utils/storage';
import { money } from '../../utils/format';

Page({
  data: { orders: [] as any[] },
  onShow() {
    this.refresh();
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ selected: 3, cartCount: getApp<IAppOption>().globalData.cartCount });
  },
  refresh() {
    this.setData({
      orders: getOrders().map(order => ({
        ...order,
        timeText: new Date(order.createdAt).toLocaleString(),
        statusText: order.status === 'cancelled' ? '已取消' : '正常',
        itemsText: order.items.map((item: CartLine) => `${item.name} ×${item.quantity}`).join('、'),
        totalText: money(order.totalAmountCents)
      }))
    });
  },
  cancelOrder(event: WechatMiniprogram.TouchEvent) {
    const orders = getOrders();
    const order = orders.find(item => item.id === event.currentTarget.dataset.id);
    if (!order) return;
    order.status = 'cancelled';
    saveOrders(orders);
    this.refresh();
  },
  deleteOrder(event: WechatMiniprogram.TouchEvent) {
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，管理员也将无法查看。',
      success: result => {
        if (!result.confirm) return;
        saveOrders(getOrders().filter(item => item.id !== event.currentTarget.dataset.id));
        this.refresh();
      }
    });
  },
  reorder(event: WechatMiniprogram.TouchEvent) {
    const order = getOrders().find(item => item.id === event.currentTarget.dataset.id);
    if (!order) return;
    saveCart(order.items.map((item: CartLine) => ({ ...item, lineId: `${Date.now()}_${Math.random()}` })));
    wx.switchTab({ url: '/pages/cart/index' });
  }
});
