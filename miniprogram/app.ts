import { cartCount, getProfile } from './utils/storage';
import { CLOUD_ENV_ID } from './config/cloud';

App<IAppOption>({
  globalData: {
    cartCount: 0,
    user: null,
    cloudReady: false
  },
  onLaunch() {
    this.globalData.cartCount = cartCount();
    this.globalData.user = getProfile();
    if (wx.cloud) {
      try {
        wx.cloud.init({
          traceUser: true,
          env: CLOUD_ENV_ID || undefined
        });
        this.globalData.cloudReady = true;
      } catch (_) {
        this.globalData.cloudReady = false;
      }
    }
  }
});
