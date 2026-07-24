Component({
  data: {
    selected: 0,
    cartCount: 0,
    items: [
      { pagePath: '/pages/menu/index', text: '点餐', icon: '/assets/nav-ordering.webp' },
      { pagePath: '/pages/favorites/index', text: '收藏', icon: '/assets/nav-favorites.webp' },
      { pagePath: '/pages/cart/index', text: '购物车', icon: '' },
      { pagePath: '/pages/orders/index', text: '订单', icon: '/assets/nav-orders.webp' },
      { pagePath: '/pages/profile/index', text: '我的', icon: '/assets/nav-profile.webp' }
    ]
  },
  lifetimes: {
    attached() {
      this.setData({ cartCount: getApp<IAppOption>().globalData.cartCount });
    }
  },
  methods: {
    switchTab(event: WechatMiniprogram.TouchEvent) {
      wx.switchTab({ url: event.currentTarget.dataset.path });
    }
  }
});
