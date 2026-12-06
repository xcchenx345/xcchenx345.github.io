@echo off
chcp 65001 >nul 2>nul
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo   需要安装 Node.js 才能启动联机服务器
    echo   下载地址: https://nodejs.org/zh-cn/
    echo.
    pause
    exit /b 1
)

echo.
echo   正在启动货柜突击联机服务器...
echo.
node server.js

echo.
echo   服务器已停止。
pause
