@echo off
chcp 65001 >nul
title 灰鹭湾的晚餐
cd /d "%~dp0"
echo 正在启动《灰鹭湾的晚餐》本地服务，请勿关闭此窗口。
echo.

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:8765/index.html"
  py -3 -m http.server 8765
  goto end
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:8765/index.html"
  python -m http.server 8765
  goto end
)

echo 未检测到 Python，改用 Windows 自带组件启动……
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"

:end
echo.
echo 服务已停止。若窗口没有自动关闭，可直接关掉。
pause
