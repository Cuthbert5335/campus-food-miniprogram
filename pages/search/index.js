const { getDishList, searchDishList, toggleFavorite, toggleLike } = require('../../utils/dishStore')

const HISTORY_KEY = 'campusFoodSearchHistory'
const MAX_HISTORY = 8

Page({
  data: {
    keyword: '',
    historyList: [],
    hotList: ['鸡排饭', '盖饭', '拌面'],
    resultList: [],
    hasSearched: false
  },

  onShow() {
    this.loadHistory()
    this.loadResultList()
  },

  async loadResultList() {
    try {
      const list = await getDishList()
      this.setData({ resultList: list, hasSearched: false })
    } catch (err) {
      console.error('加载搜索结果失败', err)
    }
  },

  loadHistory() {
    try {
      const data = wx.getStorageSync(HISTORY_KEY)
      this.setData({ historyList: (data && Array.isArray(data)) ? data : [] })
    } catch (e) {}
  },

  saveHistory(keyword) {
    if (!keyword) return
    let list = this.data.historyList.filter(item => item !== keyword)
    list.unshift(keyword)
    if (list.length > MAX_HISTORY) list = list.slice(0, MAX_HISTORY)
    this.setData({ historyList: list })
    wx.setStorageSync(HISTORY_KEY, list)
  },

  onKeywordInput(event) {
    this.setData({ keyword: event.detail.value })
  },

  async doSearch(event) {
    const keyword = (event.currentTarget.dataset.keyword || this.data.keyword || '').trim()
    if (!keyword) return
    this.saveHistory(keyword)
    try {
      const resultList = await searchDishList(keyword)
      this.setData({ keyword, resultList, hasSearched: true })
    } catch (err) {
      console.error('搜索失败', err)
    }
  },

  clearKeyword() {
    this.setData({ keyword: '' })
    this.loadResultList()
  },

  clearHistory() {
    wx.removeStorageSync(HISTORY_KEY)
    this.setData({ historyList: [] })
  },

  async onToggleFav(event) {
    const { id } = event.currentTarget.dataset
    try {
      const res = await toggleFavorite(id)
      const resultList = this.data.resultList.map(item => {
        if (item.id == id) return { ...item, isFavorited: res.favorited }
        return item
      })
      this.setData({ resultList })
    } catch (err) {}
  },

  async onToggleLike(event) {
    const { id } = event.currentTarget.dataset
    try {
      await toggleLike(id)
      // 重新搜一次获取最新计数
      const keyword = this.data.keyword
      const resultList = keyword ? await searchDishList(keyword) : await getDishList()
      this.setData({ resultList })
    } catch (err) {}
  },

  goDetail(event) {
    const { id } = event.currentTarget.dataset
    wx.navigateTo({ url: `/pages/detail/index?id=${id}` })
  }
})
