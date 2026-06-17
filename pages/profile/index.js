const { request } = require('../../utils/request')
const { getMyPosts, getMyComments, getFavoriteList } = require('../../utils/dishStore')

Page({
  data: {
    userInfo: {
      nickName: '点餐小助手',
      avatarUrl: 'https://ui-avatars.com/api/?name=User&size=120&background=eaeaea&color=999'
    },
    hasLogin: false,
    myFavorites: [],
    myPosts: [],
    myComments: []
  },

  async onShow() {
    const app = getApp()
    this.setData({ hasLogin: app.globalData.hasLogin })

    if (app.globalData.userInfo) {
      this.setData({ userInfo: app.globalData.userInfo })
    }

    if (app.globalData.hasLogin) {
      try {
        const [favorites, posts, comments] = await Promise.all([
          getFavoriteList().catch(() => []),
          getMyPosts().catch(() => []),
          getMyComments().catch(() => [])
        ])
        this.setData({ myFavorites: favorites, myPosts: posts, myComments: comments })
      } catch (err) {
        console.error('加载个人数据失败', err)
      }
    }
  },

  handleLogin() {
    // 开发登录（真机登录需要正式注册的小程序，沙箱测试号不支持）
    request('/auth/dev-login', {
      method: 'POST',
      data: { openid: 'mock_openid_admin' }
    }).then(data => {
      wx.setStorageSync('campusFoodToken', data.token)

      const userInfo = {
        nickName: data.user.nickName || '当前用户',
        avatarUrl: data.user.avatarUrl || 'https://ui-avatars.com/api/?name=Me&size=120&background=dff3e3&color=5b8c61'
      }

      const app = getApp()
      app.globalData.hasLogin = true
      app.globalData.userInfo = userInfo
      app.globalData.userId = data.user.id

      this.setData({ hasLogin: true, userInfo })
      wx.showToast({ title: '登录成功', icon: 'success' })
      this.onShow()
    }).catch(err => {
      console.error('登录失败', err)
      wx.showToast({ title: '登录失败，请确保后端已启动', icon: 'none' })
    })
  },

  handleLogout() {
    wx.removeStorageSync('campusFoodToken')

    const userInfo = {
      nickName: '点餐小助手',
      avatarUrl: 'https://ui-avatars.com/api/?name=User&size=120&background=eaeaea&color=999'
    }

    const app = getApp()
    app.globalData.hasLogin = false
    app.globalData.userInfo = null
    app.globalData.userId = null

    this.setData({
      hasLogin: false,
      userInfo,
      myFavorites: [],
      myPosts: [],
      myComments: []
    })

    wx.showToast({ title: '已退出登录', icon: 'success' })
  },

  goDetail(event) {
    const { id } = event.currentTarget.dataset
    wx.navigateTo({ url: `/pages/detail/index?id=${id}` })
  }
})
