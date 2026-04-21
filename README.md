# 心晴同行 - 企业级心理健康支持平台

<div align="center">

![心理健康](https://img.shields.io/badge/%E5%81%A5%E5%BA%B7-%E5%BF%83%E7%90%86%E5%81%A5%E5%BA%B7-4A90D9?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=flat-square&logo=node.js)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

> 一个温暖的企业级心理健康支持平台 🌸

[在线演示](https://yuqingfuyue.dpdns.org) · [部署指南](DEPLOY.md) · [Render部署](RENDER-DEPLOY.md)

</div>

---

## ✨ 功能特性

### 核心模块
| 模块 | 描述 |
|------|------|
| 🌳 **心灵树洞** | 匿名倾诉、情感释放 |
| 💬 **兴趣论坛** | 话题讨论、经验分享 |
| 💭 **心情打卡** | 每日心情记录、趋势分析 |
| 🧘 **冥想放松** | 正念冥想、呼吸练习 |
| 📊 **心理测评** | 专业心理测评量表 |
| 📅 **咨询预约** | 预约心理咨询师 |
| 🤖 **AI 助手** | 24小时智能陪伴 |
| 🎵 **助眠音乐** | 白噪音、放松音乐 |
| 🆘 **紧急帮助** | 危机干预热线 |

### 技术特点
- ✅ JWT 身份认证 + RBAC 权限控制
- ✅ 敏感词过滤 + 内容安全审核
- ✅ WebSocket 实时聊天
- ✅ Redis 会话缓存
- ✅ 响应式设计，移动端适配
- ✅ RESTful API 设计

---

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18, Vite, TailwindCSS, Zustand |
| 后端 | Node.js, Express, Socket.IO |
| 数据库 | MySQL 8.0, Redis 7 |
| 部署 | Docker, Docker Compose |

---

## 🚀 快速开始

### 本地开发

```bash
# 克隆项目
git clone https://github.com/你的用户名/xinqing-enterprise.git
cd xinqing-enterprise

# 安装依赖
cd frontend && npm install
cd ../backend && npm install

# 启动后端 (需要 MySQL 和 Redis)
cd backend
cp .env.example .env
# 编辑 .env 配置数据库
npm run dev

# 新开终端启动前端
cd frontend
npm run dev
```

访问 http://localhost:5173

### Docker 部署

```bash
# 构建并启动所有服务
docker-compose -f infrastructure/docker/docker-compose.yml up -d

# 查看状态
docker-compose ps
```

---

## 🌐 部署方案

### 方案一：Render 部署（免费）

详细指南：[RENDER-DEPLOY.md](RENDER-DEPLOY.md)

```
GitHub → Render (自动构建) → yuqingfuyue.dpdns.org
```

### 方案二：Cloudflare Tunnel（本地运行）

详细指南：[CLOUDFLARE-DEPLOY.md](CLOUDFLARE-DEPLOY.md)

```
本地服务 → Cloudflare Tunnel → yuqingfuyue.dpdns.org
```

---

## 📁 项目结构

```
xinqing-enterprise/
├── frontend/              # 前端源码
│   ├── src/
│   │   ├── App.jsx       # 主应用组件
│   │   ├── context/      # React Context
│   │   ├── services/     # API 服务
│   │   └── styles/       # 样式文件
│   └── package.json
│
├── backend/              # 后端源码
│   ├── src/
│   │   ├── config/       # 配置文件
│   │   ├── controllers/  # 控制器
│   │   ├── middleware/    # 中间件
│   │   ├── routes/       # 路由
│   │   ├── schemas/      # 数据验证
│   │   ├── utils/        # 工具函数
│   │   └── index.js      # 入口文件
│   └── package.json
│
├── infrastructure/       # 基础设施配置
│   ├── docker/           # Docker 配置
│   ├── scripts/          # 数据库脚本
│   └── cloudflare/       # Cloudflare 配置
│
├── docs/                 # 文档
├── .env.example          # 环境变量示例
├── .gitignore            # Git 忽略配置
├── docker-compose.yml     # Docker Compose 配置
├── DEPLOY.md             # 部署指南
└── README.md
```

---

## 🔐 环境变量

| 变量 | 说明 | 必填 |
|------|------|------|
| `JWT_SECRET` | JWT 签名密钥 | ✅ |
| `DB_HOST` | MySQL 主机 | ✅ |
| `DB_PORT` | MySQL 端口 | ✅ |
| `DB_NAME` | 数据库名 | ✅ |
| `DB_USER` | 数据库用户 | ✅ |
| `DB_PASSWORD` | 数据库密码 | ✅ |
| `REDIS_HOST` | Redis 主机 | ❌ |
| `S3_*` | 对象存储配置 | ❌ |

---

## 📝 API 文档

基础路径：`/api/v1`

| 端点 | 描述 |
|------|------|
| `GET /health` | 健康检查 |
| `POST /auth/register` | 用户注册 |
| `POST /auth/login` | 用户登录 |
| `GET /treehole` | 获取树洞列表 |
| `POST /treehole` | 发布树洞 |
| `GET /moods` | 获取心情记录 |
| `POST /moods` | 记录心情 |
| `GET /forum/*` | 论坛功能 |
| `POST /ai/chat` | AI 对话 |

---

## 🧪 测试

```bash
cd backend
npm test
```

---

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

## 🙏 致谢

- [DigitalPlat](https://digitalplat.org/) - 免费域名服务
- [Cloudflare](https://cloudflare.com/) - CDN 和安全服务
- [Render](https://render.com/) - 免费云托管

---

<div align="center">

**保持心理健康，从心晴开始** 💚

</div>
