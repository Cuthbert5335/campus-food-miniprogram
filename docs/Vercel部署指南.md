# Vercel 部署指南

## 一、整体架构

```
小程序 ──→ Vercel（跑后端代码，免费）──→ Railway MySQL（数据库，$5/月）
```

---

## 二、Vercel 导入项目（2分钟）

### 2.1 注册/登录

1. 打开 https://vercel.com
2. 点右上角 **「Sign Up」**
3. 选 **「Continue with GitHub」** 授权登录

### 2.2 导入仓库

1. 登录后点 **「Add New...」→「Project」**
2. 在列表里找到 `campus-food-server`（如果没有，点「Adjust GitHub App Permissions」授权访问）
3. 点 **「Import」**

### 2.3 配置项目

导入后会进入配置页面，**先别点 Deploy**，往下看：

**Framework Preset**：选 `Other`

**Root Directory**：留空（默认）

**Build Command**：留空（不需要构建）

**Output Directory**：留空

---

## 三、配置环境变量

在同一个页面找到 **「Environment Variables」** 区域，逐条添加：

| Key | Value | 说明 |
|-----|-------|------|
| `PORT` | `3000` | 端口 |
| `JWT_SECRET` | `campus_food_jwt_secret_key_2026_secure` | JWT 密钥 |
| `WECHAT_APPID` | `wx45fc4df75af0a8c2` | 小程序 AppID |
| `WECHAT_SECRET` | 你的 AppSecret | 去 mp.weixin.qq.com 获取 |
| `DB_HOST` | 待定（见第四步） | 数据库地址 |
| `DB_PORT` | 待定 | 数据库端口 |
| `DB_NAME` | `campus_food` | 数据库名 |
| `DB_USER` | 待定 | 数据库用户 |
| `DB_PASS` | 待定 | 数据库密码 |
| `NODE_ENV` | `production` | 生产模式 |

> 数据库四个字段（DB_HOST / DB_PORT / DB_USER / DB_PASS）先填 `temp` 占位，等数据库准备好再回来替换。

填完后点 **「Deploy」**。

第一次部署会失败（因为连不上数据库）→ 这是正常的。数据库配好后再重新部署就会成功。

---

## 四、准备 MySQL 云数据库

### 4.1 用 Railway MySQL（你现在已有的）

1. 打开 https://railway.app → 进你之前创建的项目
2. 点击 MySQL 卡片
3. 切到 **「Connect」** 标签
4. 找到 **「Public Networking」** 部分 —— 如果显示 Disabled，点一下 Enable
5. 启用后你会看到公网连接信息，复制下来。

如果 Railway MySQL 没有 Public Networking 选项（免费版可能没有），就用方案 B。

### 4.2 方案 B：Aiven.io（免费 MySQL，推荐）

1. 打开 https://aiven.io → 点 **「Get started for free」**
2. 用 GitHub 注册
3. 创建 **MySQL** 服务 → 选免费方案
4. Cloud 选离你最近的区域
5. 创建后点 **「Overview」→「Connection information」**
6. 复制 Host / Port / User / Password

### 4.3 方案 C：freesqldatabase.com（最简单，免注册）

1. 打开 https://www.freesqldatabase.com
2. 页面上直接显示一组免费 MySQL 连接信息
3. 复制下来，有效期一周，过期重新申请

拿到连接信息后，用 MySQL 客户端连接并执行建表 SQL。

---

## 五、初始化数据库

拿到云数据库连接信息后，在本地终端连接：

```bash
mysql -h <DB_HOST> -P <DB_PORT> -u <DB_USER> -p
# 输入密码
```

进入后：

```sql
CREATE DATABASE IF NOT EXISTS campus_food CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_food;
```

然后执行建表语句（7 张表）。我会根据你选的数据库方案提供对应 SQL。

---

## 六、更新 Vercel 环境变量 + 重新部署

数据库准备好后：

1. Vercel 项目页面 → **Settings** → **Environment Variables**
2. 把 DB_HOST / DB_PORT / DB_USER / DB_PASS 改成真实值
3. 页面会自动提示 **「Redeploy」** → 点它

---

## 七、小程序指向线上

部署成功后 Vercel 会给你一个域名，类似：

```
campus-food-server-xxxxx.vercel.app
```

修改小程序 `utils/request.js`：

```js
// 改这一行
const BASE_URL = 'https://campus-food-server-xxxxx.vercel.app/api'
```

微信开发者工具 → 详情 → 勾选「不校验合法域名」→ 编译测试。

---

## 八、现在做什么

按这个顺序：

1. **Vercel 导入项目** → 第二节
2. **选一个数据库方案** → 告诉我你选哪个（A=继续用 Railway MySQL / B=Aiven.io / C=freesqldatabase）
3. 我帮你写建表 SQL 并配置环境变量
4. 重新部署 + 小程序切线上地址
