@echo off
chcp 65001 > nul
title 心晴同行 - Cloudflare Tunnel

echo ================================================
echo   心晴同行 - Cloudflare Tunnel 启动脚本
echo ================================================
echo.

REM 检查 cloudflared 是否已安装
where cloudflared >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] 未找到 cloudflared 命令！
    echo.
    echo 请先安装 Cloudflare Tunnel：
    echo   1. 下载: https://github.com/cloudflare/cloudflared/releases
    echo   2. 将 cloudflared.exe 放到此目录或加入 PATH
    echo   3. 重新运行此脚本
    echo.
    pause
    exit /b 1
)

echo [OK] cloudflared 已找到
echo.

REM 配置
set TUNNEL_NAME=xinqing-tunnel
set DOMAIN=yuqingfuyue.dpdns.org
set FRONTEND_PORT=5173
set BACKEND_PORT=3000

echo 请输入你的 Tunnel Token:
echo (从 Cloudflare Zero Trust -> Networks -> Tunnels 获取)
set /p TUNNEL_TOKEN=Token: 

if "%TUNNEL_TOKEN%"=="" (
    echo [ERROR] Token 不能为空！
    pause
    exit /b 1
)

echo.
echo ================================================
echo 启动配置：
echo   隧道名称: %TUNNEL_NAME%
echo   域名: %DOMAIN%
echo   前端端口: %FRONTEND_PORT%
echo   后端端口: %BACKEND_PORT%
echo ================================================
echo.

REM 启动 Cloudflare Tunnel
echo [INFO] 正在连接 Cloudflare...
echo.

cloudflared tunnel run --token %TUNNEL_TOKEN%

if errorlevel 1 (
    echo.
    echo [ERROR] 隧道启动失败！
    echo 请检查：
    echo   1. Token 是否正确
    echo   2. 网络是否正常
    echo   3. Cloudflare 账号是否有权限
    pause
)
