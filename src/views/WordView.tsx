import React, { useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { Plus, Edit2, Trash2, ChevronRight, User } from 'lucide-react';

const WordView: React.FC = () => {
  const {
    crdt,
    currentParagraphId,
    currentNodeId,
    setCurrentNode,
    addNode,
    updateNode,
    deleteNode,
  } = useEditorStore();

  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [newText, setNewText] = useState('');

  if (!crdt || !currentParagraphId) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        请选择一个段落开始编辑
      </div>
    );
  }

  const paragraph = crdt.getParagraph(currentParagraphId);
  const nodes = crdt.getNodesByParagraph(currentParagraphId);

  const handleAddNode = () => {
    const newNodeId = addNode({
      paragraphId: currentParagraphId,
      type: 'line',
      speaker: '角色A',
      text: '请输入对话内容...',
      order: nodes.length + 1,
      metadata: {},
    });
    
    setCurrentNode(newNodeId);
    setEditingNodeId(newNodeId);
    setNewText('请输入对话内容...');
  };

  const handleSaveNode = (nodeId: string) => {
    if (newText.trim()) {
      updateNode(nodeId, { text: newText });
    }
    setEditingNodeId(null);
    setNewText('');
  };

  const handleCancelEdit = () => {
    setEditingNodeId(null);
    setNewText('');
  };

  const handleDeleteNode = (nodeId: string) => {
    if (window.confirm('确定要删除这个节点吗？')) {
      deleteNode(nodeId);
      if (currentNodeId === nodeId) {
        setCurrentNode(null);
      }
    }
  };

  return (
    <div className="word-view p-6 max-w-4xl mx-auto">
      {/* 段落标题 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{paragraph?.title}</h1>
        {paragraph?.description && (
          <p className="text-gray-600">{paragraph.description}</p>
        )}
      </div>

      {/* 节点列表 */}
      <div className="space-y-6">
        {nodes.map((node) => {
          const isEditing = editingNodeId === node.id;
          const isSelected = currentNodeId === node.id;
          
          return (
            <div
              key={node.id}
              className={`relative p-4 rounded-lg border transition-all ${
                isSelected
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
              onClick={() => !isEditing && setCurrentNode(node.id)}
            >
              {/* 节点头部 */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">
                      {node.speaker || '未命名角色'}
                    </span>
                  </div>
                  {node.emotion && (
                    <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                      {node.emotion}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingNodeId(node.id);
                      setNewText(node.text);
                    }}
                    className="p-1.5 rounded-md text-gray-500 hover:text-blue-600 hover:bg-blue-50"
                    title="编辑"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNode(node.id);
                    }}
                    className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 节点内容 */}
              {isEditing ? (
                <div className="space-y-3">
                  <textarea
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none resize-none"
                    rows={3}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) {
                        handleSaveNode(node.id);
                      } else if (e.key === 'Escape') {
                        handleCancelEdit();
                      }
                    }}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => handleCancelEdit()}
                      className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                    >
                      取消
                    </button>
                    <button
                      onClick={() => handleSaveNode(node.id)}
                      className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      保存
                    </button>
                  </div>
                </div>
              ) : (
                <div className="prose max-w-none">
                  <p className="text-gray-800 whitespace-pre-wrap">{node.text}</p>
                </div>
              )}

              {/* 节点元数据 */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>ID: {node.id}</span>
                  <span>版本: v{node.version}</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* 空状态 */}
        {nodes.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-lg font-medium mb-2">暂无对话节点</p>
            <p className="text-sm">点击下方按钮添加第一个对话节点</p>
          </div>
        )}
      </div>

      {/* 添加节点按钮 */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <button
          onClick={handleAddNode}
          className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">添加对话节点</span>
        </button>
      </div>

      {/* 导航指示器 */}
      {nodes.length > 0 && (
        <div className="fixed bottom-24 right-8 bg-white rounded-lg shadow-lg p-4 border border-gray-200">
          <div className="text-sm font-medium text-gray-700 mb-2">段落导航</div>
          <div className="space-y-1">
            {nodes.map((node, index) => (
              <button
                key={node.id}
                onClick={() => setCurrentNode(node.id)}
                className={`flex items-center gap-2 w-full px-2 py-1 rounded text-sm ${
                  currentNodeId === node.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ChevronRight className="w-3 h-3" />
                <span className="truncate">
                  {node.speaker || '角色'}: {node.text.substring(0, 30)}...
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WordView;