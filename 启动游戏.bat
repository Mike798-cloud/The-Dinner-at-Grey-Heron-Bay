@echo off
chcp 65001 >nul
title 灰鹭湾的晚餐
cd /d "%~dp0"
if not exist "index.html" goto missing
if not exist "server.py" goto missing
if not exist "print.css" goto missing
if not exist "surface.css" goto missing
if not exist "environment.css" goto missing
if not exist "effects.css" goto missing
if not exist "material.js" goto missing
if not exist "engrave.js" goto missing
if not exist "paper_fill.js" goto missing
echo 正在启动《灰鹭湾的晚餐》本地服务，请勿关闭此窗口。
echo.

py -3 -c "import http.server" >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:8765/index.html"
  py -3 server.py
  goto end
)

python -c "import http.server" >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:8765/index.html"
  python server.py
  goto end
)

echo 未检测到 Python，改用 Windows 自带组件启动……
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
goto end

:missing
echo 游戏文件不完整。请先将修改文件覆盖到原游戏目录，再运行此文件。
goto finish

:end
echo.
echo 服务已停止。若窗口没有自动关闭，可直接关掉。
:finish
pause
