const { getDishById, appendComment, appendReply, toggleFavorite, toggleLike, deleteComment, deleteReply, uploadImage } = require('../../utils/dishStore')

function formatTime(iso) {
  if (!iso) return ''
  const now = Date.now()
  const t = new Date(iso).getTime()
  const diff = now - t
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
  if (diff < 86400000) return '今天 ' + new Date(iso).toTimeString().slice(0, 5)
  if (diff < 172800000) return '昨天 ' + new Date(iso).toTimeString().slice(0, 5)
  return iso.slice(0, 10)
}

function processComments(comments) {
  return (comments || []).map(c => ({
    ...c,
    time: formatTime(c.time || c.createdAt),
    replies: (c.replies || []).map(r => ({
      ...r,
      createdAt: formatTime(r.createdAt)
    }))
  }))
}

Page({
  data: {
    detail: null,
    favorited: false,
    liked: false,
    likes: 0,
    myUserId: null,
    commentText: '',
    pendingImages: [],
    replyTarget: '',
    replyTargetUser: '',
    replyText: ''
  },

  onLoad(options) {
    this.dishId = options.id || '1'
  },

  onShow() {
    const app = getApp()
    this.setData({ myUserId: app.globalData.userId || null })
    this.loadDetail()
  },

  async loadDetail() {
    try {
      const detail = await getDishById(this.dishId)
      detail.comments = processComments(detail.comments)
      detail.createdAt = formatTime(detail.createdAt)
      this.setData({
        detail,
        favorited: detail.isFavorited || false,
        liked: detail.isLiked || false,
        likes: detail.likes || 0
      })
    } catch (err) {
      console.error('加载详情失败', err)
    }
  },

  async onToggleFav() {
    try {
      const res = await toggleFavorite(this.dishId)
      this.setData({ favorited: res.favorited })
    } catch (err) {}
  },

  async onToggleLike() {
    try {
      await toggleLike(this.dishId)
      this.loadDetail()
    } catch (err) {}
  },

  async onDeleteComment(event) {
    const { commentId } = event.currentTarget.dataset
    wx.showModal({
      title: '删除评论',
      content: '确定删除这条评论吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteComment(commentId)
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadDetail()
          } catch (err) {
            console.error('删除失败', err)
          }
        }
      }
    })
  },

  async onDeleteReply(event) {
    const { commentId, replyIndex } = event.currentTarget.dataset
    wx.showModal({
      title: '删除回复',
      content: '确定删除这条回复吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteReply(commentId, replyIndex)
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadDetail()
          } catch (err) {
            console.error('删除失败', err)
          }
        }
      }
    })
  },

  onReplyTap(event) {
    const { commentId, commentUser } = event.currentTarget.dataset
    if (this.data.replyTarget === commentId) {
      this.setData({ replyTarget: '', replyTargetUser: '', replyText: '' })
    } else {
      this.setData({ replyTarget: commentId, replyTargetUser: commentUser || '', replyText: '' })
    }
  },

  onReplyInput(event) {
    this.setData({ replyText: event.detail.value })
  },

  async submitReply() {
    const text = this.data.replyText.trim()
    if (!text) {
      wx.showToast({ title: '先写点内容再发送', icon: 'none' })
      return
    }
    try {
      await appendReply(this.dishId, this.data.replyTarget, text)
      this.setData({ replyTarget: '', replyTargetUser: '', replyText: '' })
      wx.showToast({ title: '回复成功', icon: 'success' })
      this.loadDetail()
    } catch (err) {
      console.error('回复失败', err)
    }
  },

  onCommentInput(event) {
    this.setData({ commentText: event.detail.value })
  },

  async submitComment() {
    const text = this.data.commentText.trim()
    if (!text) {
      wx.showToast({ title: '先写点内容再提交', icon: 'none' })
      return
    }
    try {
      wx.showLoading({ title: '上传图片中…' })

      const urls = []
      for (const path of (this.data.pendingImages || [])) {
        const url = await uploadImage(path)
        urls.push(url)
      }

      wx.showLoading({ title: '提交中…' })
      await appendComment(this.dishId, text, urls)
      wx.hideLoading()
      wx.showToast({ title: '评论提交成功', icon: 'success' })
      this.setData({ commentText: '', pendingImages: [] })
      this.loadDetail()
    } catch (err) {
      console.error('评论失败', err)
    }
  },

  chooseImage() {
    wx.chooseMedia({
      count: 3,
      mediaType: ['image'],
      success: (res) => {
        const pendingImages = res.tempFiles.map(item => item.tempFilePath)
        this.setData({ pendingImages })
        wx.showToast({ title: '图片已选中', icon: 'success' })
      }
    })
  }
})
