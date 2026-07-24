import { categories, products } from '../../utils/menu';
import {
  addCartLine,
  getFavoriteIds,
  getProfile,
  saveProfile,
  toggleFavoriteId
} from '../../utils/storage';
import { money } from '../../utils/format';

const defaultOptions: MilkTeaOptions = {
  size: 'medium',
  temperature: 'standard_ice',
  sweetness: 'standard_sugar'
};

Page({
  data: {
    activeCategory: 'breakfast' as CategoryKey,
    loginDialog: {
      visible: false,
      avatarUrl: '',
      nickname: ''
    },
    categoryViews: [] as any[],
    productViews: [] as any[],
    temperatureOptions: [
      { value: 'standard_ice', label: '标准冰' },
      { value: 'hot', label: '热' },
      { value: 'less_ice', label: '少冰' },
      { value: 'no_ice', label: '去冰' }
    ],
    sweetnessOptions: [
      { value: 'standard_sugar', label: '标准糖' },
      { value: 'less_sugar', label: '少糖' },
      { value: 'half_sugar', label: '半糖' },
      { value: 'light_sugar', label: '微糖' },
      { value: 'no_extra_sugar', label: '不另外加糖' }
    ],
    milkDialog: {
      visible: false,
      product: {} as Product,
      mediumText: '',
      largeText: '',
      options: { ...defaultOptions },
      itemNote: ''
    }
  },

  onLoad() {
    const profile = getProfile();
    this.setData({
      loginDialog: {
        visible: !profile,
        avatarUrl: profile ? profile.avatarUrl : '',
        nickname: profile ? profile.nickname : ''
      }
    });
    this.refreshMenu();
  },

  chooseLoginAvatar(event: WechatMiniprogram.CustomEvent) {
    this.setData({ 'loginDialog.avatarUrl': event.detail.avatarUrl });
  },

  changeLoginNickname(event: WechatMiniprogram.Input) {
    this.setData({ 'loginDialog.nickname': event.detail.value });
  },

  completeLogin() {
    const avatarUrl = this.data.loginDialog.avatarUrl;
    const nickname = this.data.loginDialog.nickname.trim();
    if (!avatarUrl || !nickname) {
      wx.showToast({ title: '请先选择头像并填写昵称', icon: 'none' });
      return;
    }
    saveProfile({ avatarUrl, nickname, role: 'user' });
    this.setData({ 'loginDialog.visible': false });
  },

  onShow() {
    this.refreshMenu();
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ selected: 0, cartCount: getApp<IAppOption>().globalData.cartCount });
  },

  refreshMenu() {
    const favoriteIds = getFavoriteIds();
    const activeCategory = this.data.activeCategory;
    this.setData({
      categoryViews: categories.map(item => ({ ...item, selected: item.key === activeCategory })),
      productViews: products
        .filter(item => item.category === activeCategory)
        .map(item => ({
          ...item,
          favorite: favoriteIds.includes(item.id),
          priceText: item.kind === 'milk_tea'
            ? `中杯 ${money(item.prices!.medium)} · 大杯 ${money(item.prices!.large)}`
            : money(item.priceCents!)
        }))
    });
  },

  selectCategory(event: WechatMiniprogram.TouchEvent) {
    this.setData({ activeCategory: event.currentTarget.dataset.key as CategoryKey });
    this.refreshMenu();
  },

  toggleFavorite(event: WechatMiniprogram.TouchEvent) {
    toggleFavoriteId(event.currentTarget.dataset.id);
    this.refreshMenu();
  },

  addProduct(event: WechatMiniprogram.TouchEvent) {
    const product = products.find(item => item.id === event.currentTarget.dataset.id);
    if (!product) return;
    if (product.kind === 'milk_tea') {
      this.setData({
        milkDialog: {
          visible: true,
          product,
          mediumText: money(product.prices!.medium),
          largeText: money(product.prices!.large),
          options: { ...defaultOptions },
          itemNote: ''
        }
      });
      return;
    }
    addCartLine({
      productId: product.id,
      name: product.name,
      image: product.image,
      unitPriceCents: product.priceCents!,
      itemNote: ''
    });
    this.afterAdd();
  },

  changeOption(event: WechatMiniprogram.CustomEvent) {
    const field = event.currentTarget.dataset.field;
    this.setData({ [`milkDialog.options.${field}`]: event.detail.value });
  },

  changeNote(event: WechatMiniprogram.Input) {
    this.setData({ 'milkDialog.itemNote': event.detail.value });
  },

  confirmMilkTea() {
    const dialog = this.data.milkDialog;
    const product = dialog.product as Product;
    const options = dialog.options as MilkTeaOptions;
    const unitPriceCents = options.size === 'large' ? product.prices!.large : product.prices!.medium;
    addCartLine({
      productId: product.id,
      name: product.name,
      image: product.image,
      unitPriceCents,
      options,
      itemNote: dialog.itemNote.trim()
    });
    this.closeMilkDialog();
    this.afterAdd();
  },

  afterAdd() {
    const app = getApp<IAppOption>();
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ cartCount: app.globalData.cartCount });
    wx.showToast({ title: '已加入购物车', icon: 'success' });
  },

  closeMilkDialog() {
    this.setData({ 'milkDialog.visible': false });
  },

  noop() {}
});
