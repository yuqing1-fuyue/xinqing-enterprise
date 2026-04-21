# 心晴同行 - 部署指南

## 快速开始

### 1. 构建并推送镜像 (Windows)

```batch
cd C:\Users\王泽亚\Desktop\xinqing-enterprise
build.bat
```

选择选项：
- `1` - 仅构建镜像（本地测试）
- `2` - 构建并推送到私有仓库

### 2. 服务器部署

```bash
# 克隆项目
git clone <repository-url>
cd xinqing-enterprise

# 复制并配置环境变量
cp .env.production.example .env.production
# 编辑 .env.production 填写真实配置

# 拉取镜像
docker-compose -f infrastructure/docker/docker-compose.prod.yml pull

# 启动服务
docker-compose -f infrastructure/docker/docker-compose.prod.yml up -d

# 查看状态
docker-compose -f infrastructure/docker/docker-compose.prod.yml ps
```

### 3. 数据库初始化

首次部署需要初始化数据库：

```bash
# 进入 MySQL 容器
docker exec -it <mysql-container> mysql -u root -p

# 执行初始化脚本
source /docker-entrypoint-initdb.d/init.sql
```

## 生产环境配置清单

### 必须配置的环境变量

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `DB_HOST` | MySQL 主机地址 | mysql.example.com |
| `DB_NAME` | 数据库名 | xinqing_enterprise |
| `DB_USER` | 数据库用户 | xinqing_user |
| `DB_PASSWORD` | 数据库密码 | (强密码) |
| `JWT_SECRET` | JWT 签名密钥 | (使用 openssl rand -base64 32 生成) |
| `REDIS_HOST` | Redis 主机地址 | redis.example.com |

### 可选配置

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `S3_ENABLED` | 是否启用 S3 存储 | false |
| `S3_ENDPOINT` | S3/Minio 端点 | - |
| `IMAGE_TAG` | 镜像版本标签 | latest |

## Docker 服务说明

| 服务 | 端口 | 说明 |
|------|------|------|
| nginx | 80, 443 | 反向代理 |
| frontend | - | React 前端 |
| backend | 3000 | Express API |

## 健康检查

```bash
# 检查所有服务状态
curl http://localhost/health

# 检查后端 API
curl http://localhost/api/v1/health
```

## 备份与恢复

### 备份数据库
```bash
docker exec <mysql-container> mysqldump -u root -p xinqing_enterprise > backup_$(date +%Y%m%d).sql
```

### 恢复数据库
```bash
docker exec -i <mysql-container> mysql -u root -p xinqing_enterprise < backup_20240101.sql
```

## 常见问题

### Q: 镜像构建失败
- 检查 Docker 版本 (>= 20.10)
- 确保网络畅通
- 清理缓存: `docker builder prune`

### Q: 服务启动失败
- 检查环境变量配置
- 检查数据库连接
- 查看日志: `docker-compose logs -f`

### Q: 前端 API 请求 502
- 检查后端服务是否正常启动
- 检查 nginx 配置中的 upstream
