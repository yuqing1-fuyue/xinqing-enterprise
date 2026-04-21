# 心晴同行 - Render + GitHub 部署指南

## 概述

使用 GitHub 托管代码，Render 平台自动构建和部署。

**Render 免费套餐限制**：
- 服务休眠前有 15 分钟不活跃会休眠（首次访问需等待启动）
- PostgreSQL 免费 1GB 存储
- 无持久化文件系统（需用云存储）

---

## 步骤一：创建 GitHub 仓库

1. 打开 **https://github.com/new**
2. Repository name: `xinqing-enterprise`
3. 选择 **Private**（私有）或 **Public**（公开）
4. 点击 **Create repository**

### 关联本地仓库

```bash
# 添加远程仓库（替换为你的 GitHub 仓库地址）
git remote add origin https://github.com/你的用户名/xinqing-enterprise.git

# 推送代码
git branch -M main
git push -u origin main
```

---

## 步骤二：在 Render 上部署后端

### 1. 创建 Web Service

1. 登录 **https://render.com/**
2. 点击 **New +** → **Web Service**
3. Connect 你的 GitHub 仓库
4. 配置：

| 设置项 | 值 |
|--------|-----|
| Name | `xinqing-api` |
| Region | Singapore（亚洲节点） |
| Branch | `main` |
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `npm start` |

5. 点击 **Create Web Service**

### 2. 配置环境变量

在 Settings → Environment 中添加：

| 变量名 | 值 |
|--------|-----|
| `NODE_ENV` | `production` |
| `PORT` | `3000` |
| `DB_HOST` | 你的 PostgreSQL 主机（见步骤三） |
| `DB_PORT` | `5432` |
| `DB_NAME` | `xinqing` |
| `DB_USER` | 你的数据库用户名 |
| `DB_PASSWORD` | 你的数据库密码 |
| `JWT_SECRET` | `your-super-secret-jwt-key-change-this` |
| `REDIS_HOST` | `redis://redis:6379` |
| `REDIS_ENABLED` | `false`（免费版不用 Redis） |

### 3. 获取后端 URL

部署成功后，复制后端 URL，例如：
```
https://xinqing-api.onrender.com
```

---

## 步骤三：创建 PostgreSQL 数据库

Render 提供免费 PostgreSQL：

1. **New +** → **PostgreSQL**
2. 配置：
   - Name: `xinqing-db`
   - Region: Singapore
   - Database Name: `xinqing`
   - User: `xinqing_user`

3. 创建后，复制 **Internal Database URL** 到后端环境变量

---

## 步骤四：在 Render 上部署前端

### 1. 创建 Static Site

1. **New +** → **Static Site**
2. Connect 你的 GitHub 仓库
3. 配置：

| 设置项 | 值 |
|--------|-----|
| Name | `xinqing-frontend` |
| Branch | `main` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

### 2. 配置环境变量

| 变量名 | 值 |
|--------|-----|
| `VITE_API_BASE_URL` | `https://xinqing-api.onrender.com/api/v1` |

### 3. 重写规则（Rewrites）

Render Static Sites 需要配置 SPA 重写：

1. 站点设置 → **Rewrites and Redirects**
2. 添加规则：

```
Source: /*
Destination: /index.html
Action: Rewrite
```

---

## 步骤五：配置自定义域名

### 1. 在 Cloudflare 添加 DNS 记录

1. 登录 **https://dash.cloudflare.com/**
2. 选择域名 `dpdns.org`
3. 添加记录：

| Type | Name | Content | Proxy |
|------|------|---------|-------|
| CNAME | `yuqingfuyue` | `xinqing-frontend.onrender.com` | Proxied ✓ |

### 2. 在 Render 添加自定义域名

**前端**：
1. Static Site → Settings → Custom Domains
2. 添加域名：`yuqingfuyue.dpdns.org`
3. 验证并配置 SSL

**后端**（可选，用于 API）：
1. Web Service → Settings → Custom Domains
2. 添加：`api.yuqingfuyue.dpdns.org`

### 3. 添加 SSL 证书

Render 会自动申请 Let's Encrypt 证书，等待几分钟即可。

---

## 步骤六：初始化数据库

首次部署后，需要运行数据库初始化：

1. 打开 Render PostgreSQL → PSQL Console
2. 执行 `infrastructure/scripts/init.sql` 中的建表语句

或者在本地执行：
```bash
psql "your-database-url" < infrastructure/scripts/init.sql
```

---

## 部署完成

| 地址 | 说明 |
|------|------|
| https://yuqingfuyue.dpdns.org | 前端页面 |
| https://xinqing-api.onrender.com/api/v1/health | API 健康检查 |

---

## 常见问题

### Q: 前端 API 请求失败
- 检查 `VITE_API_BASE_URL` 环境变量
- 确认后端 CORS 配置允许前端域名

### Q: 数据库连接失败
- 检查 PostgreSQL 连接信息
- 确认数据库已创建

### Q: 服务休眠
- Render 免费版服务 15 分钟无活动会休眠
- 首次访问会有 30 秒左右的启动延迟

### Q: 如何保持服务活跃
- 使用 Uptime Robot 等免费监控服务定期 ping
- 或升级 Render 付费计划

---

## 更新部署

推送代码到 GitHub 后，Render 会自动重新部署：

```bash
git add .
git commit -m "更新内容"
git push
```

---

## 费用说明

| 服务 | 免费额度 |
|------|----------|
| Render Web Service | 750 小时/月 |
| Render Static Site | 100GB 带宽/月 |
| Render PostgreSQL | 1GB 存储 |
| Cloudflare DNS | 免费 |
| DigitalPlat 域名 | 免费 |

**完全免费！**（除了需要保持活跃否则会休眠）
