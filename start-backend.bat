@echo off
REM 姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
REM 功能：双击后在后台静默启动后端服务（不弹出常驻黑窗口）。
REM       已运行时直接提示，不重复启动；启动结果会自动检测并显示。
REM 注意：本文件以 UTF-8 with BOM + CRLF 保存，cmd 才能正确解析其中的中文。

chcp 65001 >nul
title 三级项目 - 启动后端（后台静默）
setlocal

set "SP_BACKEND=%~dp0backend"
set "SP_LOG=%TEMP%\sp_backend.log"

REM 检测 node 是否在 PATH，若不在则补全本地安装路径（保证双击可用）
where node >nul 2>nul
if errorlevel 1 (
    if exist "%USERPROFILE%\.local\lib\nodejs\node.exe" (
        set "PATH=%USERPROFILE%\.local\lib\nodejs;%PATH%"
    ) else (
        echo [错误] 未找到 node.exe，请先安装 Node.js 或将其加入 PATH。
        pause
        exit /b 1
    )
)

REM 已在运行则无需重复启动
powershell -NoProfile -Command "try{$null=Invoke-WebRequest 'http://localhost:8412/api/health' -UseBasicParsing -TimeoutSec 3; exit 0}catch{exit 1}" >nul 2>nul
if not errorlevel 1 (
    echo [提示] 后端已在后台运行: http://localhost:8412/
    timeout /t 3 >nul
    exit /b 0
)

echo 正在后台启动后端服务...
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory '%SP_BACKEND%' -WindowStyle Hidden -RedirectStandardOutput '%SP_LOG%' -RedirectStandardError '%SP_LOG%.err'"

REM 最多等待 15 秒，轮询健康检查确认启动成功
set "SP_OK="
for /l %%i in (1,1,15) do (
    powershell -NoProfile -Command "try{$null=Invoke-WebRequest 'http://localhost:8412/api/health' -UseBasicParsing -TimeoutSec 2; exit 0}catch{exit 1}" >nul 2>nul
    if not errorlevel 1 (set "SP_OK=1" & goto :sp_done)
    timeout /t 1 >nul
)

:sp_done
if defined SP_OK (
    echo [成功] 后端已静默运行: http://localhost:8412/
    echo        运行日志: %SP_LOG%
    echo        停止服务: 任务管理器结束 node.exe
    echo        访问页面: http://localhost:8412/
) else (
    echo [失败] 后端启动超时，请查看日志: %SP_LOG%
    echo        如需人工查看报错，可在 backend 目录执行: npm start
    pause
    exit /b 1
)

timeout /t 3 >nul
exit /b 0
