#!/bin/bash
# 剧情编辑器 SSH 部署脚本

echo "=== 剧情编辑器 SSH 部署 ==="

# 1. 设置远程仓库
cd ~/dialogue-editor
git remote remove origin 2>/dev/null || true
git remote add origin git@github.com:baol1wang/dialogue-editor.git

# 2. 推送代码
echo "推送代码到 GitHub..."
git push -u origin main --force

# 3. 检查状态
echo -e "\n=== 部署状态 ==="
git remote -v
git log --oneline -1

echo -e "\n=== 完成 ==="
echo "仓库地址: https://github.com/baol1wang/dialogue-editor"