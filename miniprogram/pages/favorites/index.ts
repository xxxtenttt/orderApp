import { products } from '../../utils/menu';
import { getFavoriteIds, toggleFavoriteId } from '../../utils/storage';
import { money } from '../../utils/format';

Page({
  data: { items: [] as any[] },
  onShow() {
    const ids = getFavoriteIds();
    this.setData({
      items: products.filter(item => ids.includes(item.id)).map(item => ({
        ...item,
        priceText: item.kind === 'milk_tea'
          ? `中杯 ${money(item.prices!.medium)} · 大杯 ${money(item.prices!.large)}`
          : money(item.priceCents!)
      }))
    });
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ selected: 1, cartCount: getApp<IAppOption>().globalData.cartCount });
  },
  removeFavorite(event: WechatMiniprogram.TouchEvent) {
    toggleFavoriteId(event.currentTarget.dataset.id);
    this.onShow();
  },
  goMenu() {
    wx.switchTab({ url: '/pages/menu/index' });
  }
});
