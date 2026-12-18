@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 ClaudeSOS Lite（零虚拟机轻量工作台）...
python claudesos_lite.py
pause
