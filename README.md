# 心晴 - 企业级校园心理健康支持平台

![心晴 Logo](https://img.shields.io/badge/XinQing-心理健康-238636?style=for-the-badge)

> 🟢 守护每一颗需要温暖的心

## 📖 项目简介

**心晴**是一个企业级校园心理健康支持平台，为在校学生提供专业的心理健康服务。平台融合了GitHub的设计美学与现代心理学的专业理念，打造温馨、专业、可信赖的数字心灵港湾。

## ✨ 核心功能

### 十大功能模块

| 模块 | 功能 | 描述 |
|------|------|------|
| 🌱 校园树洞 | 匿名倾诉 | 安全匿名的情绪表达空间 |
| 👥 兴趣论坛 | 话题讨论 | 按分类的兴趣社区交流 |
| 💬 聊天室 | 实时互动 | 多种主题的实时群聊 |
| 👩‍⚕️ 咨询预约 | 专业咨询 | 预约专业心理咨询师 |
| 📋 心理测评 | 专业量表 | SDS/SAS/PHQ-9/GAD-7等 |
| 🧘 冥想引导 | 放松训练 | 呼吸、身体扫描、正念冥想 |
| 🎵 音乐疗愈 | 情绪舒缓 | 分类音乐播放 |
| 😴 睡眠追踪 | 健康监测 | 睡眠记录与分析 |
| 📚 学习管理 | 效率提升 | 番茄钟+任务管理 |
| 💡 知识库 | 心理科普 | 专业的心理健康文章 |

## 🛠️ 技术栈

### 前端
- React 18 + JavaScript
- React Router (路由管理)
- Zustand (状态管理)
- Socket.IO Client (实时通信)
- Lucide React (图标)

### 后端
- Node.js + Express
- MySQL 8.0 (数据库)
- Redis (缓存)
- Socket.IO (实时通信)
- JWT (认证)
- bcrypt (密码加密)

### 部署
- Docker + Docker Compose
- Nginx (反向代理)

## 🚀 快速开始

### 方式一：Docker部署（推荐）

```bash
# 1. 克隆项目
git clone <repo-url>
cd xinqing-enterprise

# 2. 启动所有服务
docker-compose -f infrastructure/docker/docker-compose.yml up -d

# 3. 访问应用
open http://localhost
```

### 方式二：本地开发

```bash
# 1. 克隆项目
git clone <repo-url>
cd xinqing-enterprise

# 2. 安装后端依赖
cd backend
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 配置数据库连接

# 4. 安装前端依赖
cd ../frontend
npm install

# 5. 启动开发服务器
npm run dev
```

### 方式三：使用启动脚本

```bash
# Windows
start.bat

# Linux/Mac
chmod +x start.sh
./start.sh
```

## 📁 项目结构

```
xinqing-enterprise/
├── frontend/                    # 前端应用
│   ├── src/
│   │   ├── App.jsx             # 主应用组件
│   │   ├── main.jsx           # 入口文件
│   │   ├── components/        # 组件
│   │   ├── pages/            # 页面
│   │   ├── hooks/            # 自定义Hooks
│   │   ├── services/        # API服务
│   │   ├── store/           # 状态管理
│   │   ├── styles/          # 样式文件
│   │   └── utils/           # 工具函数
│   ├── public/              # 静态资源
│   ├── package.json
│   └── vite.config.js
│
├── backend/                    # 后端API
│   ├── src/
│   │   ├── config/           # 配置文件
│   │   │   ├── index.js      # 主配置
│   │   │   ├── database.js   # 数据库配置
│   │   │   └── socketio.js   # Socket.IO配置
│   │   ├── controllers/      # 控制器
│   │   ├── middleware/       # 中间件
│   │   │   ├── auth.middleware.js  # 认证中间件
│   │   │   └── error.middleware.js # 错误处理
│   │   ├── models/          # 数据模型
│   │   ├── routes/          # 路由
│   │   │   ├── auth.routes.js     # 认证路由
│   │   │   ├── user.routes.js     # 用户路由
│   │   │   ├── treehole.routes.js # 树洞路由
│   │   │   ├── forum.routes.js    # 论坛路由
│   │   │   ├── chat.routes.js     # 聊天室路由
│   │   │   ├── mood.routes.js     # 心情路由
│   │   │   ├── diary.routes.js    # 日记路由
│   │   │   ├── assessment.routes.js # 测评路由
│   │   │   └── features.routes.js  # 功能路由
│   │   ├── services/         # 业务服务
│   │   ├── utils/           # 工具函数
│   │   │   ├── logger.js          # 日志
│   │   │   ├── response.js        # 响应格式
│   │   │   └── sensitiveFilter.js # 敏感词过滤
│   │   └── index.js         # 入口文件
│   ├── package.json
│   └── .env.example
│
├── infrastructure/              # 基础设施
│   ├── docker/
│   │   ├── docker-compose.yml   # Docker编排
│   │   ├── nginx.conf          # Nginx配置
│   │   └── ssl/                # SSL证书
│   ├── k8s/                    # Kubernetes配置
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── ingress.yaml
│   │   └── configmap.yaml
│   └── scripts/
│       ├── init.sql            # 数据库初始化
│       └── backup.sh           # 备份脚本
│
├── docs/                        # 文档
│   ├── API.md                  # API文档
│   ├── DEPLOY.md               # 部署文档
│   └── SECURITY.md             # 安全文档
│
├── package.json                 # Workspace配置
├── .env.example                # 环境变量示例
├── README.md                   # 项目说明
└── LICENSE                     # MIT许可证
```

## 🔐 安全特性

- ✅ JWT Token认证
- ✅ RBAC权限控制
- ✅ XSS防护
- ✅ SQL注入防护
- ✅ CSRF保护
- ✅ 敏感词过滤
- ✅ 请求限流
- ✅ 密码加密(bcrypt)

## 📊 API文档

### 认证接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/v1/auth/register | 用户注册 |
| POST | /api/v1/auth/login | 用户登录 |
| POST | /api/v1/auth/refresh | 刷新Token |
| GET | /api/v1/auth/me | 获取当前用户 |

### 功能接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/treehole | 获取树洞列表 |
| POST | /api/v1/treehole | 发布树洞 |
| GET | /api/v1/forums/posts | 获取帖子列表 |
| POST | /api/v1/forums/posts | 创建帖子 |
| GET | /api/v1/chats/rooms | 获取聊天室 |
| GET | /api/v1/assessments/scales | 获取测评量表 |
| POST | /api/v1/assessments/submit | 提交测评 |

完整API文档请查看 [docs/API.md](docs/API.md)

## 🎨 设计规范

### 色彩系统

| 颜色 | 用途 |
|------|------|
| `#238636` | 主色调(绿色) |
| `#58a6ff` | 强调色(蓝色) |
| `#f85149` | 危险/紧急 |
| `#d29922` | 警告 |
| `#a371f7` | 紫色辅助 |

### 字体

- 主字体: Inter, Noto Sans SC
- 代码字体: SF Mono, Fira Code

## 📈 监控与日志

- 结构化日志(JSON格式)
- Prometheus指标
- 错误追踪
- 性能监控

## 🔧 开发指南

### 代码规范

```bash
# 运行lint
npm run lint

# 格式化代码
npm run format
```

### 测试

```bash
# 运行所有测试
npm test

# 运行单元测试
npm run test:unit
```

## 📄 许可证

本项目采用 [MIT License](LICENSE)

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

## 📞 联系方式

- 邮箱: support@xinqing.com
- 网站: https://xinqing.com

---

Made with 💚 by 心晴团队
