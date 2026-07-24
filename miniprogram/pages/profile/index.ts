import { getProfile, saveProfile } from '../../utils/storage';

Page({
  data: {
    avatarUrl: '',
    nickname: ''
  },
  onShow() {
    const profile = getProfile() || { avatarUrl: '', nickname: '' };
    this.setData({ avatarUrl: profile.avatarUrl || '', nickname: profile.nickname || '' });
    const tabBar = this.getTabBar && this.getTabBar();
    if (tabBar) tabBar.setData({ selected: 4, cartCount: getApp<IAppOption>().globalData.cartCount });
  },
  chooseAvatar(event: WechatMiniprogram.CustomEvent) {
    this.setData({ avatarUrl: event.detail.avatarUrl });
  },
  changeNickname(event: WechatMiniprogram.Input) {
    this.setData({ nickname: event.detail.value });
  },
  saveProfile() {
    const nickname = this.data.nickname.trim();
    if (!this.data.avatarUrl || !nickname) {
      wx.showToast({ title: '请完善头像和昵称', icon: 'none' });
      return;
    }
    const profile = { avatarUrl: this.data.avatarUrl, nickname, role: 'user' };
    saveProfile(profile as IUserProfile);
    wx.showToast({ title: '已保存', icon: 'success' });
  }
});
