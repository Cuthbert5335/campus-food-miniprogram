const { getDishList, searchDishList, toggleFavorite, toggleLike } = require('../../utils/dishStore')

Page({
  data: {
    quickFilters: ['一食堂', '二食堂', '盖饭', '面食'],
    activeFilter: '',
    hotList: [],
    dishList: []
  },

  onShow() {
    this.loadDishList()
  },

  async loadDishList() {
    try {
      const all = await getDishList()
      const hotList = [...all].sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, 3)
      this.setData({ dishList: all, hotList })
    } catch (err) {
      console.error('加载菜品列表失败', err)
    }
  },

  goSearch() {
    wx.switchTab({ url: '/pages/search/index' })
  },

  async onQuickFilterTap(event) {
    const { keyword } = event.currentTarget.dataset
    if (this.data.activeFilter === keyword) {
      this.setData({ activeFilter: '' })
      this.loadDishList()
      return
    }
    try {
      const list = await searchDishList(keyword)
      this.setData({ activeFilter: keyword, dishList: list })
    } catch (err) {
      console.error('筛选失败', err)
    }
  },

  resetDishList() {
    this.setData({ activeFilter: '' })
    this.loadDishList()
  },

  async onToggleFav(event) {
    const { id } = event.currentTarget.dataset
    try {
      const res = await toggleFavorite(id)
      const list = this.data.dishList.map(item => {
        if (item.id == id) return { ...item, isFavorited: res.favorited }
        return item
      })
      this.setData({ dishList: list })
    } catch (err) {
      console.error('收藏失败', err)
    }
  },

  async onToggleLike(event) {
    const { id } = event.currentTarget.dataset
    try {
      await toggleLike(id)
      this.loadDishList()   // 点赞后刷新列表获取最新计数
    } catch (err) {
      console.error('点赞失败', err)
    }
  },

  goDetail(event) {
    const { id } = event.currentTarget.dataset
    wx.navigateTo({ url: `/pages/detail/index?id=${id}` })
  },

  onPullDownRefresh() {
    this.loadDishList()
    wx.stopPullDownRefresh()
  }
})
