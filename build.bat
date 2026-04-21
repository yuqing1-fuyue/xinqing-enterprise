@echo off
chcp 65001 > nul
setlocal enabledelayedexpansion

echo ================================================
echo   心晴同行 - Docker 构建与推送脚本 (Windows)
echo ================================================
echo.

REM ========== 配置区域 ==========
set REGISTRY_URL=registry.example.com
set REGISTRY_NAMESPACE=xinqing
set IMAGE_TAG=latest

REM 镜像名称
set FRONTEND_IMAGE=%REGISTRY_URL%/%REGISTRY_NAMESPACE%/frontend:%IMAGE_TAG%
set BACKEND_IMAGE=%REGISTRY_URL%/%REGISTRY_NAMESPACE%/backend:%IMAGE_TAG%

REM Docker Compose
set COMPOSE_FILE=infrastructure\docker\docker-compose.yml
set COMPOSE_PROD_FILE=infrastructure\docker\docker-compose.prod.yml
REM ========== 配置结束 ==========

:menu
echo 请选择操作:
echo [1] 构建镜像 (仅构建，不推送)
echo [2] 构建并推送镜像到私有仓库
echo [3] 使用 Docker Compose 启动 (本地开发)
echo [4] 使用 Docker Compose 启动 (生产环境)
echo [5] 停止所有服务
echo [6] 查看运行状态
echo [0] 退出
echo.
set /p choice=请输入选项 [0-6]:

if "%choice%"=="1" goto build
if "%choice%"=="2" goto build_push
if "%choice%"=="3" goto compose_dev
if "%choice%"=="4" goto compose_prod
if "%choice%"=="5" goto compose_stop
if "%choice%"=="6" goto compose_status
if "%choice%"=="0" exit
goto menu

:build
echo.
echo [1/3] 正在构建前端镜像...
docker build -t xinqing-frontend:%IMAGE_TAG% -f frontend\Dockerfile frontend
if errorlevel 1 (
    echo 前端构建失败!
    pause
    exit /b 1
)
echo 前端镜像构建完成: xinqing-frontend:%IMAGE_TAG%

echo.
echo [2/3] 正在构建后端镜像...
docker build -t xinqing-backend:%IMAGE_TAG% -f backend\Dockerfile backend
if errorlevel 1 (
    echo 后端构建失败!
    pause
    exit /b 1
)
echo 后端镜像构建完成: xinqing-backend:%IMAGE_TAG%

echo.
echo [3/3] 镜像构建完成!
docker images | findstr "xinqing"
echo.
pause
goto menu

:build_push
echo.
echo ========== 登录私有仓库 ==========
set /p REGISTRY_URL=请输入私有仓库地址 [%REGISTRY_URL%]:
set /p REGISTRY_NAMESPACE=请输入镜像命名空间 [%REGISTRY_NAMESPACE%]:

set FRONTEND_IMAGE=%REGISTRY_URL%/%REGISTRY_NAMESPACE%/frontend:%IMAGE_TAG%
set BACKEND_IMAGE=%REGISTRY_URL%/%REGISTRY_NAMESPACE%/backend:%IMAGE_TAG%

echo.
echo 请登录私有仓库:
docker login %REGISTRY_URL%

echo.
echo [1/4] 构建前端镜像...
docker build -t xinqing-frontend:%IMAGE_TAG% -f frontend\Dockerfile frontend
if errorlevel 1 (
    echo 前端构建失败!
    pause
    exit /b 1
)

echo.
echo [2/4] 标记前端镜像...
docker tag xinqing-frontend:%IMAGE_TAG% %FRONTEND_IMAGE%

echo.
echo [3/4] 构建并标记后端镜像...
docker build -t xinqing-backend:%IMAGE_TAG% -f backend\Dockerfile backend
if errorlevel 1 (
    echo 后端构建失败!
    pause
    exit /b 1
)
docker tag xinqing-backend:%IMAGE_TAG% %BACKEND_IMAGE%

echo.
echo [4/4] 推送到私有仓库...
echo   推送前端: %FRONTEND_IMAGE%
docker push %FRONTEND_IMAGE%
echo   推送后端: %BACKEND_IMAGE%
docker push %BACKEND_IMAGE%

echo.
echo ========== 构建并推送完成! ==========
echo.
echo 镜像地址:
echo   前端: %FRONTEND_IMAGE%
echo   后端: %BACKEND_IMAGE%
echo.
echo 部署时更新 docker-compose.prod.yml 中的镜像地址
echo.
pause
goto menu

:compose_dev
echo.
echo 正在启动开发环境 (Docker Compose)...
docker-compose -f %COMPOSE_FILE% up -d --build
docker-compose -f %COMPOSE_FILE% ps
echo.
echo 访问地址:
echo   前端: http://localhost:5173
echo   后端: http://localhost:3000
echo   Nginx: http://localhost:80
echo.
pause
goto menu

:compose_prod
echo.
echo 正在启动生产环境...
echo.
echo 请确保已配置:
echo   1. .env.production 文件中的环境变量
echo   2. SSL 证书 (如有)
echo.

set /p confirm=确认启动生产环境? (y/n):
if /i not "%confirm%"=="y" goto menu

docker-compose -f %COMPOSE_FILE% -f %COMPOSE_PROD_FILE% up -d
docker-compose -f %COMPOSE_FILE% -f %COMPOSE_PROD_FILE% ps
echo.
echo 生产环境已启动
echo.
pause
goto menu

:compose_stop
echo.
echo 正在停止所有服务...
docker-compose -f %COMPOSE_FILE% down
echo.
echo 所有服务已停止
echo.
pause
goto menu

:compose_status
echo.
echo ========== 服务状态 ==========
docker-compose -f %COMPOSE_FILE% ps
echo.
docker images | findstr "xinqing\|nginx\|mysql\|redis\|node"
echo.
pause
goto menu
