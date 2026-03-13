# 剧情编辑器 (Dialogue Editor)

一个支持多视图、实时协同编辑的游戏剧情编辑器，专为游戏叙事开发设计。

## 功能特性

### 🎯 核心功能
- **多视图编辑**: Word 视图、Excel 视图、图视图、大纲视图
- **实时协同**: 基于 CRDT 的实时协同编辑，支持多人同时编辑
- **段落管理**: 段落作为逻辑单元，包含多个对话节点
- **对话树**: 支持分支、选择、条件等复杂对话结构
- **冲突解决**: 智能冲突检测与解决机制

### 🔧 技术特性
- **前端**: React + TypeScript + Vite
- **状态管理**: Zustand
- **协同编辑**: Yjs (CRDT) + WebSocket
- **UI 组件**: Tailwind CSS + Radix UI
- **图表**: React Flow (图视图)
- **表格**: TanStack Table (Excel 视图)
- **富文本**: TipTap (Word 视图)

### 📊 数据模型
- **段落 (Paragraph)**: 逻辑分组单元
- **节点 (Node)**: 对话的最小单元
- **边 (Edge)**: 节点间的关系
- **角色 (Character)**: 对话角色管理
- **变量 (Variable)**: 条件系统支持

## 快速开始

### 环境要求
- Node.js 18+ 
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
# 启动前端开发服务器 (端口 3000)
npm run dev

# 启动后端服务器 (端口 3001)
npm run dev:server

# 同时启动前后端
npm run dev:full
```

### 构建生产版本
```bash
npm run build
npm run server
```

## 项目结构

```
dialogue-editor/
├── src/
│   ├── components/     # 可复用组件
│   ├── views/         # 视图组件
│   ├── models/        # 数据模型
│   ├── store/         # 状态管理
│   ├── types/         # TypeScript 类型定义
│   └── App.tsx        # 主应用
├── server/            # 后端服务器
├── public/            # 静态资源
└── package.json
```

## 使用指南

### 1. 创建段落
- 在侧边栏点击"添加段落"按钮
- 为段落设置标题、描述和标签

### 2. 添加对话节点
- 在 Word 视图中点击"添加对话节点"
- 在 Excel 视图中使用表格添加
- 在图视图中拖动创建节点和连接

### 3. 编辑对话
- **Word 视图**: 类似文档编辑，适合编剧
- **Excel 视图**: 表格形式，适合策划
- **图视图**: 可视化对话流程，适合导演
- **大纲视图**: 结构化概览，适合项目管理

### 4. 协同编辑
- 多用户可以同时编辑同一项目
- 实时看到其他用户的光标和选择
- 自动冲突检测和解决

### 5. 导入导出
- 支持 JSON 格式导入导出
- 与现有工作流集成
- 版本控制友好

## API 文档

### WebSocket 端点
```
ws://localhost:3001?project=<project_id>
```

### REST API
- `GET /api/projects` - 获取项目列表
- `GET /api/project/:id` - 获取项目状态
- `POST /api/project/:id` - 导入项目
- `DELETE /api/project/:id` - 删除项目

## 部署

### Docker 部署
```bash
docker build -t dialogue-editor .
docker run -p 3000:3000 dialogue-editor
```

### 环境变量
```env
PORT=3001
NODE_ENV=production
WS_ENDPOINT=ws://your-server.com
```

## 开发计划

### 近期计划
- [ ] 角色管理系统
- [ ] 变量和条件系统
- [ ] 语音文件管理
- [ ] 导出到多种格式 (PDF, Excel, Word)

### 长期计划
- [ ] 插件系统
- [ ] 离线编辑支持
- [ ] 移动端适配
- [ ] AI 辅助写作

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 技术支持

如有问题或建议，请提交 [Issue](https://github.com/your-username/dialogue-editor/issues) 或通过邮件联系。

---

**注意**: 本项目仍在积极开发中，API 和功能可能会有变动。