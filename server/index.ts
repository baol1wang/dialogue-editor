import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import * as Y from 'yjs';
import { setupWSConnection } from 'y-websocket';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));

// 存储对话文档
const dialogueDocs = new Map<string, Y.Doc>();

// WebSocket 连接处理
wss.on('connection', (ws, request) => {
  try {
    const url = new URL(request.url || '', `http://${request.headers.host}`);
    const projectId = url.searchParams.get('project') || 'default';
    
    console.log(`WebSocket 连接: project=${projectId}`);
    
    // 获取或创建文档
    let yDoc = dialogueDocs.get(projectId);
    if (!yDoc) {
      yDoc = new Y.Doc();
      dialogueDocs.set(projectId, yDoc);
      console.log(`创建新文档: ${projectId}`);
    }
    
    // 设置 WebSocket 连接
    setupWSConnection(ws, request, { doc: yDoc });
    
    ws.on('close', () => {
      console.log(`WebSocket 断开: project=${projectId}`);
    });
    
  } catch (error) {
    console.error('WebSocket 连接错误:', error);
    ws.close();
  }
});

// REST API 路由
app.get('/api/projects', (req, res) => {
  const projects = Array.from(dialogueDocs.keys()).map(id => ({
    id,
    connections: 0, // 这里可以添加连接数统计
    createdAt: Date.now(),
  }));
  
  res.json({ projects });
});

app.get('/api/project/:id', (req, res) => {
  const { id } = req.params;
  const yDoc = dialogueDocs.get(id);
  
  if (!yDoc) {
    return res.status(404).json({ error: '项目不存在' });
  }
  
  const state = Y.encodeStateAsUpdate(yDoc);
  res.json({
    id,
    state: Buffer.from(state).toString('base64'),
    updatedAt: Date.now(),
  });
});

app.post('/api/project/:id', (req, res) => {
  const { id } = req.params;
  const { state } = req.body;
  
  if (!state) {
    return res.status(400).json({ error: '缺少状态数据' });
  }
  
  try {
    const buffer = Buffer.from(state, 'base64');
    const yDoc = new Y.Doc();
    Y.applyUpdate(yDoc, buffer);
    
    dialogueDocs.set(id, yDoc);
    
    res.json({
      id,
      success: true,
      updatedAt: Date.now(),
    });
  } catch (error) {
    console.error('导入项目错误:', error);
    res.status(500).json({ error: '导入失败' });
  }
});

app.delete('/api/project/:id', (req, res) => {
  const { id } = req.params;
  
  if (dialogueDocs.has(id)) {
    dialogueDocs.delete(id);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: '项目不存在' });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    projects: dialogueDocs.size,
    connections: wss.clients.size,
  });
});

// 前端路由
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// 启动服务器
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`WebSocket 端点: ws://localhost:${PORT}`);
});