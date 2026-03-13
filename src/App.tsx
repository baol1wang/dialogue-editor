import React, { useEffect, useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import WordView from '@/views/WordView';
import ExcelView from '@/views/ExcelView';
import GraphView from '@/views/GraphView';
import OutlineView from '@/views/OutlineView';
import Sidebar from '@/components/Sidebar';
import Toolbar from '@/components/Toolbar';
import UserPresence from '@/components/UserPresence';
import ConflictResolver from '@/components/ConflictResolver';
import './App.css';

function App() {
  const {
    crdt,
    currentView,
    conflicts,
    initialize,
    userId,
    userName,
  } = useEditorStore();

  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // 初始化编辑器
    if (!isInitialized) {
      // 在实际应用中，这里应该从服务器获取用户信息
      const mockUserId = `user_${Date.now()}`;
      const mockUserName = '编辑者';
      
      initialize(mockUserId, mockUserName);
      setIsInitialized(true);
    }
  }, [initialize, isInitialized]);

  // 根据当前视图渲染不同的视图组件
  const renderView = () => {
    if (!crdt) return <div>正在初始化编辑器...</div>;

    switch (currentView) {
      case 'word':
        return <WordView />;
      case 'excel':
        return <ExcelView />;
      case 'graph':
        return <GraphView />;
      case 'outline':
        return <OutlineView />;
      default:
        return <WordView />;
    }
  };

  return (
    <div className="app">
      {/* 顶部工具栏 */}
      <Toolbar />
      
      <div className="app-content">
        {/* 侧边栏 */}
        <Sidebar />
        
        {/* 主编辑区域 */}
        <main className="editor-main">
          {renderView()}
        </main>
        
        {/* 右侧面板 */}
        <div className="right-panel">
          {/* 在线用户 */}
          <UserPresence />
          
          {/* 冲突解决器 */}
          {conflicts.length > 0 && <ConflictResolver />}
        </div>
      </div>
      
      {/* 状态栏 */}
      <footer className="status-bar">
        <div className="status-left">
          <span>用户: {userName}</span>
          <span>ID: {userId}</span>
        </div>
        <div className="status-center">
          <span>段落: {useEditorStore.getState().currentParagraphId || '未选择'}</span>
          <span>节点: {useEditorStore.getState().currentNodeId || '未选择'}</span>
        </div>
        <div className="status-right">
          <span>视图: {currentView}</span>
          <span>状态: {crdt ? '已连接' : '未连接'}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;