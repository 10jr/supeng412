@echo off
REM 姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
REM 功能：双击启动后端服务。自动切到 backend 目录（用 %~dp0，不受当前路径影响），
REM       chcp 65001 防中文乱码，启动命令与 package.json 的 start 脚本一致，结尾 pause 防窗口关闭。
REM 注意：本文件以 UTF-8 with BOM + CRLF 保存，cmd 才能正确解析其中的中文。

chcp 65001 >nul
title 三级项目 - 后端服务 (端口 8412)

REM 切换到脚本所在目录下的 backend（pushd 支持跨盘符）
pushd "%~dp0backend"

echo ============================================
echo   三级项目后端启动中...
echo   当前目录: %cd%
echo   访问地址: http://localhost:8412/
echo   停止服务: 在此窗口按 Ctrl+C
echo ============================================
echo.

REM 检测 node 是否在 PATH，若不在则尝试补全常见安装路径（保证双击可用）
where node >nul 2>nul
if errorlevel 1 (
    echo [提示] 未在 PATH 中找到 node，正在尝试本地 node 路径...
    if exist "%USERPROFILE%\.local\lib\nodejs\node.exe" (
        set "PATH=%USERPROFILE%\.local\lib\nodejs;%PATH%"
        echo [提示] 已添加: %USERPROFILE%\.local\lib\nodejs
    ) else (
        echo [错误] 未找到 node.exe，请先安装 Node.js 或将其加入 PATH。
        goto :sp_end
    )
)

REM 启动命令与 package.json 中 scripts.start 保持一致（call 调用 npm.cmd）
call npm start

:sp_end
echo.
echo [服务已退出] 退出码: %errorlevel%
pause
popd