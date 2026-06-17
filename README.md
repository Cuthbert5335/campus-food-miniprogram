# 校园菜品广场 🍽️

> 一个以校园菜品信息展示、搜索、评价、晒图为核心的微信小程序全栈项目。

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D16-green)](https://nodejs.org)
[![MySQL](https://img.shields.io/badge/mysql-8.0-orange)](https://www.mysql.com)
[![Vercel](https://img.shields.io/badge/deploy-Vercel-black)](https://vercel.com)

---

## 📱 项目简介

这是一个面向校内学生的菜品信息平台。用户可以浏览、搜索校园食堂菜品，查看评价和晒图，登录后参与评论、上传图片、点赞收藏。

项目采用前后端分离架构，小程序端使用原生框架，后端使用 Node.js + Express + MySQL。

### 功能一览

| 页面 | 功能 |
|------|------|
| 🏠 首页 | 热门推荐、分类筛选、菜品信息流、点赞收藏 |
| 🔍 搜索 | 关键词搜索、搜索历史、热门搜索 |
| 📄 详情 | 图片轮播、菜品信息、评论/回复/删除、晒图 |
| ✏️ 发布 | 菜品表单、图片上传至 Cloudinary |
| 👤 我的 | 登录、收藏列表、我的发布、我的评论 |

## 🛠 技术栈

### 小程序端
- 微信小程序原生框架
- async/await 异步请求
- Cloudinary 图片上传

### 后端
- **运行时**：Node.js + Express 4
- **数据库**：MySQL 8.0 + Sequelize ORM
- **认证**：JWT（JSON Web Token）
- **图片**：Multer + Cloudinary
- **部署**：Vercel（Serverless）+ Railway MySQL

### 数据库设计（7 张表）

```
users ──1:N── dishes ──1:N── comments ──1:N── replies(JSON)
  │                │
  ├──1:N── likes    ├──1:N── dish_tags
  └──1:N── favorites└──1:N── dish_images
```

## 🚀 本地运行

### 环境要求
- Node.js ≥ 16
- MySQL 8.0
- 微信开发者工具

### 1. 启动后端

```bash
cd campus-food-server
npm install
# 创建 .env 文件（参考下方配置）
npm run dev
```

### 2. .env 配置

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=campus_food
DB_USER=root
DB_PASS=your_password
JWT_SECRET=your_jwt_secret
WECHAT_APPID=your_appid
WECHAT_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

### 3. 初始化数据库

```bash
node seed.js
```

### 4. 启动小程序

用微信开发者工具打开 `campus-food-miniprogram` 目录。

> 详细部署指南见 `docs/` 目录。

## 📡 线上地址

后端已部署在 Vercel：

```
https://campus-food-server.vercel.app/api
```

## 📁 项目结构

### 小程序端
```
campus-food-miniprogram/
├── app.js / app.json / app.wxss
├── pages/
│   ├── home/       # 首页信息流 + 热门推荐
│   ├── search/     # 搜索
│   ├── publish/    # 发布菜品
│   ├── detail/     # 菜品详情 + 评论
│   └── profile/    # 我的
├── utils/
│   ├── request.js  # HTTP 请求封装
│   └── dishStore.js # 数据适配层
└── docs/           # 部署指南等文档
```

### 后端
```
campus-food-server/
├── index.js          # 入口
├── seed.js           # 初始数据
├── vercel.json       # Vercel 配置
├── src/
│   ├── app.js        # Express 应用
│   ├── config/       # 数据库连接
│   ├── models/       # 7 个 Sequelize 模型
│   ├── routes/       # API 路由
│   ├── middleware/    # JWT 中间件
│   └── utils/        # 工具函数
└── api/              # Vercel Serverless 入口
```

## 📦 API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 微信登录 |
| POST | `/api/auth/dev-login` | 开发登录 |
| GET | `/api/dishes` | 菜品列表（搜索+分页+排序） |
| GET | `/api/dishes/:id` | 菜品详情（含评论） |
| POST | `/api/dishes` | 发布菜品 |
| POST | `/api/dishes/:id/like` | 点赞/取消 |
| POST | `/api/dishes/:id/favorite` | 收藏/取消 |
| POST | `/api/comments` | 发表评论 |
| POST | `/api/comments/:id/reply` | 回复评论 |
| POST | `/api/comments/:id/delete` | 删除评论 |
| POST | `/api/comments/:cid/reply/:idx/delete` | 删除回复 |
| POST | `/api/upload` | 上传图片 |
| GET | `/api/users/me` | 个人数据汇总 |

## 🎯 开发阶段

- ✅ P0：首页信息流 + 搜索 + 详情 + 登录 + 评论
- ✅ P1：发布页 + 我的发布/评论 + 标签筛选
- ✅ P2：收藏 + 点赞 + 评论回复/删除 + 热门推荐
- ✅ 后端搭建 + MySQL 数据库 + API 设计
- ✅ Vercel 部署 + Railway MySQL
- ✅ Cloudinary 图片上传
- 🔲 UI 美化（Vant Weapp）

## 📝 License

MIT

---

> 这是一个练手项目，适合微信小程序/Node.js 初学者参考学习。欢迎 Star ⭐
