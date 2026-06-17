const { request } = require('./request')
const { BASE_URL } = require('./request')

// ========== 图片上传 ==========

function uploadImage(filePath) {
  const token = wx.getStorageSync('campusFoodToken')
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: `${BASE_URL}/upload`,
      filePath,
      name: 'file',
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success(res) {
        try {
          const data = JSON.parse(res.data)
          resolve(data.url)
        } catch (e) {
          reject(new Error('解析上传结果失败'))
        }
      },
      fail: reject
    })
  })
}

// ========== 菜品 ==========

function getDishList() {
  return request('/dishes').then(res => res.list)
}

function searchDishList(keyword) {
  return request(`/dishes?search=${encodeURIComponent(keyword || '')}`).then(res => res.list)
}

function getDishById(id) {
  return request(`/dishes/${id}`)
}

function saveDish(form) {
  return request('/dishes', {
    method: 'POST',
    data: {
      name: form.name,
      canteen: form.canteen,
      stall: form.stall,
      price: form.price,
      desc: form.intro || '',
      tags: (form.tags || '').split(/[、,，\s]+/).filter(Boolean),
      images: (form.imageList || []).slice(0, 3)
    }
  })
}

// ========== 点赞 / 收藏 ==========

function toggleLike(dishId) {
  return request(`/dishes/${dishId}/like`, { method: 'POST' })
}

function toggleFavorite(dishId) {
  return request(`/dishes/${dishId}/favorite`, { method: 'POST' })
}

// ========== 评论 / 回复 ==========

function appendComment(dishId, content, images) {
  return request('/comments', {
    method: 'POST',
    data: { dishId, content, images: images || [] }
  })
}

function appendReply(dishId, commentId, content) {
  return request(`/comments/${commentId}/reply`, {
    method: 'POST',
    data: { content }
  })
}

function deleteComment(commentId) {
  return request(`/comments/${commentId}/delete`, { method: 'POST' })
}

function deleteReply(commentId, replyIndex) {
  return request(`/comments/${commentId}/reply/${replyIndex}/delete`, { method: 'POST' })
}

// ========== 我的数据 ==========

function getFavoriteList() {
  return request('/users/me').then(res => (res.favorites || []).map(f => ({
    id: f.id,
    name: f.name,
    canteen: f.canteen,
    stall: f.stall,
    image: f.image || (f.images && f.images[0]) || 'https://picsum.photos/seed/foodfallback/640/360',
    author: f.author
  })))
}

function getMyPosts() {
  return request('/users/me').then(res => (res.posts || []).map(p => ({
    id: p.id,
    title: p.name,
    status: p.status || '已发布'
  })))
}

function getMyComments() {
  return request('/users/me').then(res => (res.comments || []).map(c => ({
    id: c.id,
    content: `${c.dishName || ''}：${c.content}`,
    time: c.time
  })))
}

module.exports = {
  getDishList,
  searchDishList,
  getDishById,
  saveDish,
  toggleLike,
  toggleFavorite,
  appendComment,
  appendReply,
  getFavoriteList,
  getMyPosts,
  getMyComments,
  deleteComment,
  deleteReply,
  uploadImage
}
