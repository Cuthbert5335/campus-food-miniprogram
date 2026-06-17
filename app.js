App({
  globalData: {
    userInfo: null,
    hasLogin: false
  },

  onLaunch() {
    const token = wx.getStorageSync('campusFoodToken')
    this.globalData.hasLogin = !!token
  }
})
