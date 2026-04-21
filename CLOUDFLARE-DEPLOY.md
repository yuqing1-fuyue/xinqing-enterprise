# 心晴同行 - Cloudflare Tunnel 部署指南

## 概述

使用 Cloudflare Tunnel 将本地服务暴露到公网，通过免费域名 `yuqingfuyue.dpdns.org` 访问。

## 前提条件

- ✅ 域名 `yuqingfuyue.dpdns.org` 已注册（已确认在 Cloudflare 托管）
- ✅ Cloudflare 账号（免费）
- ✅ 本地服务正在运行（前端 5173，后端 3000）

---

## 步骤一：安装 Cloudflared

### Windows

1. 下载：`https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe`
2. 重命名为 `cloudflared.exe`
3. 放到项目目录或加入 PATH

### 其他系统

参考：https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/install-tunnel/

---

## 步骤二：创建 Cloudflare Tunnel

1. 打开：**https://one.dash.cloudflare.com/**
2. 登录你的 Cloudflare 账号
3. 左侧菜单：**Networks → Tunnels**
4. 点击 **Create a tunnel**
5. 选择 **Cloudflared** 作为连接器
6. Tunnel name 填：`xinqing-tunnel`
7. 点击 **Save tunnel**

---

## 步骤三：配置路由

在 Tunnel 配置页面，添加以下路由：

| Type | Subdomain | Domain | Service |
|------|-----------|--------|---------|
| HTTP | `yuqingfuyue` | `dpdns.org` | `http://localhost:5173` |
| HTTP | `api.yuqingfuyue` | `dpdns.org` | `http://localhost:3000` |

**注意**：API 路由可选，如果不配置，前端需要设置 `VITE_API_BASE_URL` 指向其他地址。

---

## 步骤四：复制 Token

在 Tunnel 详情页复制 Token，类似：
```
eyJhIjoiNjk...xxxxx
```

---

## 步骤五：启动 Tunnel

### 使用脚本启动（推荐）

```batch
cd C:\Users\王泽亚\Desktop\xinqing-enterprise
start-tunnel.bat
```

按提示输入 Token 即可。

### 命令行直接启动

```batch
cloudflared tunnel run --token 你的Token
```

---

## 步骤六：验证部署

启动后等待 1-2 分钟 DNS 生效，然后访问：

| 地址 | 说明 |
|------|------|
| https://yuqingfuyue.dpdns.org | 前端页面 |
| https://api.yuqingfuyue.dpdns.org/api/health | 后端健康检查 |

---

## 常见问题

### Q: 显示 "Invalid token"
- Token 复制不完整，重新复制
- Token 已过期，重新生成

### Q: 域名无法访问
- 等待 DNS 生效（最长 5 分钟）
- 检查 Tunnel 状态是否为 "HEALTHY"

### Q: HTTP 502 Bad Gateway
- 本地服务未启动
- 端口号错误

### Q: SSL 证书错误
- 这是正常的，Cloudflare 使用自签名证书
- 点击"高级"继续访问即可

---

## 保持后台运行

### Windows 方式 1：使用任务计划程序
```batch
schtasks /create /tn "Xinqing Tunnel" /tr "cloudflared.exe tunnel run --token 你的Token" /sc onlogon
```

### Windows 方式 2：使用 NSSM
```batch
nssm install XinqingTunnel cloudflared.exe "tunnel run --token 你的Token"
nssm start XinqingTunnel
```

### Linux/Mac 方式：Systemd
```bash
sudo cloudflared service install <token>
sudo systemctl start cloudflared
```

---

## 更新日志

- 2026-04-21: 初始版本
