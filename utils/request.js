// 开发用本地，演示用 Vercel
const BASE_URL = 'http://localhost:3000/api'
// const BASE_URL = 'https://campus-food-server.vercel.app/api'

function request(url, options = {}) {
  const token = wx.getStorageSync('campusFoodToken')
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      success(res) {
        if (res.statusCode === 401) {
          wx.removeStorageSync('campusFoodToken')
          const app = getApp()
          if (app) {
            app.globalData.hasLogin = false
            app.globalData.userInfo = null
          }
          wx.showToast({ title: '请重新登录', icon: 'none' })
          reject(new Error('未登录'))
          return
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          const msg = (res.data && res.data.error) || '请求失败'
          wx.showToast({ title: msg, icon: 'none' })
          reject(new Error(msg))
        }
      },
      fail(err) {
        console.error('网络请求失败:', err)
        wx.showToast({ title: '网络错误，请检查后端是否启动', icon: 'none' })
        reject(err)
      }
    })
  })
}

module.exports = { request, BASE_URL }
