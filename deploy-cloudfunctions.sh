#!/bin/bash

# 云函数部署脚本
echo "开始部署云函数..."

# 检查微信开发者工具是否安装
if ! command -v cli &> /dev/null; then
    echo "错误: 请先安装微信开发者工具命令行工具"
    echo "安装方法: https://developers.weixin.qq.com/miniprogram/dev/devtools/cli.html"
    exit 1
fi

# 部署 challenges 云函数
echo "部署 challenges 云函数..."
cli cloud functions deploy challenges --force

# 部署 users 云函数
echo "部署 users 云函数..."
cli cloud functions deploy users --force

# 部署 connections 云函数
echo "部署 connections 云函数..."
cli cloud functions deploy connections --force

# 部署 notifications 云函数
echo "部署 notifications 云函数..."
cli cloud functions deploy notifications --force

# 部署 init-db 云函数
echo "部署 init-db 云函数..."
cli cloud functions deploy init-db --force

echo "云函数部署完成！"
echo ""
echo "注意事项："
echo "1. 请确保在微信开发者工具中已正确配置云开发环境"
echo "2. 请确保 project.config.json 中的 appid 已配置为正确的应用ID"
echo "3. 如果仍然出现 'Failed to fetch' 错误，请检查："
echo "   - 云开发环境是否已开通"
echo "   - 云函数是否已正确部署"
echo "   - 网络连接是否正常"
