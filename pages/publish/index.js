const { saveDish, uploadImage } = require('../../utils/dishStore')

Page({
  data: {
    form: { name: '', canteen: '', stall: '', price: '', tags: '', intro: '' },
    imageList: []
  },

  onInput(event) {
    const { field } = event.currentTarget.dataset
    this.setData({ [`form.${field}`]: event.detail.value })
  },

  chooseImage() {
    wx.chooseMedia({
      count: 3,
      mediaType: ['image'],
      success: (res) => {
        const imageList = res.tempFiles.map(item => item.tempFilePath)
        this.setData({ imageList })
      }
    })
  },

  async submitForm() {
    const app = getApp()
    if (!app.globalData.hasLogin) {
      wx.showToast({ title: '请先去我的页面登录', icon: 'none' })
      return
    }

    const { form, imageList } = this.data
    if (!form.name || !form.canteen || !form.stall) {
      wx.showToast({ title: '请先补全名称、食堂和档口', icon: 'none' })
      return
    }

    try {
      wx.showLoading({ title: '上传图片中…' })

      // 先上传图片到云端
      const urls = []
      for (const path of imageList) {
        const url = await uploadImage(path)
        urls.push(url)
      }

      wx.showLoading({ title: '发布中…' })
      await saveDish({ ...form, imageList: urls })
      wx.hideLoading()
      wx.showToast({ title: '发布成功', icon: 'success' })
      this.setData({
        form: { name: '', canteen: '', stall: '', price: '', tags: '', intro: '' },
        imageList: []
      })
      setTimeout(() => wx.switchTab({ url: '/pages/home/index' }), 300)
    } catch (err) {
      console.error('发布失败', err)
    }
  }
})
