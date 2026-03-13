import React, { useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import {
  ChevronRight,
  ChevronDown,
  FileText,
  User,
  Hash,
  Calendar,
  Edit2,
  Eye,
  EyeOff,
  Filter,
  Search,
} from 'lucide-react';

const OutlineView: React.FC = () => {
  const {
    crdt,
    currentParagraphId,
    currentNodeId,
    setCurrentParagraph,
    setCurrentNode,
  } = useEditorStore();

  const [expandedParagraphs, setExpandedParagraphs] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyCurrent, setShowOnlyCurrent] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'list' | 'compact'>('tree');

  if (!crdt) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        正在加载大纲视图...
      </div>
    );
  }

  const paragraphs = crdt.getAllParagraphs();
  const allNodes = crdt.getAllNodes();
  const edges = crdt.getAllEdges();

  // 过滤节点
  const filteredParagraphs = paragraphs.filter(paragraph => {
    if (showOnlyCurrent && paragraph.id !== currentParagraphId) {
      return false;
    }
    
    if (!searchQuery) return true;
    
    const paragraphNodes = allNodes.filter(node => node.paragraphId === paragraph.id);
    const hasMatchingNode = paragraphNodes.some(node =>
      node.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (node.speaker || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    return hasMatchingNode || paragraph.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const toggleParagraph = (paragraphId: string) => {
    const newExpanded = new Set(expandedParagraphs);
    if (newExpanded.has(paragraphId)) {
      newExpanded.delete(paragraphId);
    } else {
      newExpanded.add(paragraphId);
    }
    setExpandedParagraphs(newExpanded);
  };

  const getParagraphStats = (paragraphId: string) => {
    const paragraphNodes = allNodes.filter(node => node.paragraphId === paragraphId);
    const wordCount = paragraphNodes.reduce((sum, node) => sum + (node.text || '').length, 0);
    const characterCount = new Set(paragraphNodes.map(node => node.speaker).filter(Boolean)).size;
    
    return {
      nodeCount: paragraphNodes.length,
      wordCount,
      characterCount,
    };
  };

  const getNodeConnections = (nodeId: string) => {
    const outgoing = edges.filter(e => e.source === nodeId).length;
    const incoming = edges.filter(e => e.target === nodeId).length;
    return { outgoing, incoming };
  };

  const renderTreeView = () => (
    <div className="space-y-2">
      {filteredParagraphs.map((paragraph) => {
        const isExpanded = expandedParagraphs.has(paragraph.id);
        const isCurrent = paragraph.id === currentParagraphId;
        const stats = getParagraphStats(paragraph.id);
        const paragraphNodes = allNodes.filter(node => node.paragraphId === paragraph.id);
        
        return (
          <div key={paragraph.id} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* 段落标题 */}
            <div
              className={`p-4 cursor-pointer transition-colors ${
                isCurrent ? 'bg-blue-50 border-l-4 border-blue-500' : 'hover:bg-gray-50'
              }`}
              onClick={() => {
                setCurrentParagraph(paragraph.id);
                if (!isExpanded) toggleParagraph(paragraph.id);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleParagraph(paragraph.id);
                    }}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                  <FileText className={`w-5 h-5 ${isCurrent ? 'text-blue-600' : 'text-gray-500'}`} />
                  <div>
                    <div className="font-medium text-gray-800">{paragraph.title}</div>
                    {paragraph.description && (
                      <div className="text-sm text-gray-600 mt-1">{paragraph.description}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Hash className="w-4 h-4" />
                    <span>{stats.nodeCount} 节点</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{stats.characterCount} 角色</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 段落内容 */}
            {isExpanded && paragraphNodes.length > 0 && (
              <div className="border-t border-gray-200">
                {paragraphNodes.map((node) => {
                  const isNodeCurrent = currentNodeId === node.id;
                  const connections = getNodeConnections(node.id);
                  
                  return (
                    <div
                      key={node.id}
                      className={`p-4 border-b border-gray-100 last:border-b-0 cursor-pointer transition-colors ${
                        isNodeCurrent ? 'bg-blue-100' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setCurrentNode(node.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600">
                            {node.order}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-800">
                              {node.speaker || '未命名角色'}
                            </span>
                            {node.emotion && (
                              <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                                {node.emotion}
                              </span>
                            )}
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              {connections.outgoing > 0 && (
                                <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded">
                                  →{connections.outgoing}
                                </span>
                              )}
                              {connections.incoming > 0 && (
                                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">
                                  ←{connections.incoming}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-gray-700 text-sm line-clamp-2">{node.text}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                            <span>ID: {node.id}</span>
                            <span>类型: {node.type}</span>
                            <span>版本: v{node.version}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 空状态 */}
            {isExpanded && paragraphNodes.length === 0 && (
              <div className="p-8 text-center border-t border-gray-200">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-gray-500">此段落暂无节点</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-3">
      {filteredParagraphs.map((paragraph) => {
        const paragraphNodes = allNodes.filter(node => node.paragraphId === paragraph.id);
        
        return paragraphNodes.map((node) => {
          const isCurrent = currentNodeId === node.id;
          const connections = getNodeConnections(node.id);
          
          return (
            <div
              key={node.id}
              className={`p-4 border border-gray-200 rounded-lg cursor-pointer transition-colors ${
                isCurrent ? 'bg-blue-50 border-blue-300' : 'hover:border-gray-300'
              }`}
              onClick={() => setCurrentNode(node.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">
                        {paragraph.title}
                      </span>
                      <span className="text-xs text-gray-500">#{node.order}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-800">
                      {node.speaker || '角色'}
                    </span>
                    {node.emotion && (
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        {node.emotion}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm mb-3">{node.text}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>ID: {node.id}</span>
                    <span>类型: {node.type}</span>
                    <div className="flex items-center gap-2">
                      {connections.outgoing > 0 && (
                        <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded">
                          出边: {connections.outgoing}
                        </span>
                      )}
                      {connections.incoming > 0 && (
                        <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">
                          入边: {connections.incoming}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0 ml-4 text-right">
                  <div className="text-xs text-gray-500 mb-1">
                    {new Date(node.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-xs font-medium text-gray-700">
                    v{node.version}
                  </div>
                </div>
              </div>
            </div>
          );
        });
      })}
    </div>
  );

  const renderCompactView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredParagraphs.map((paragraph) => {
        const paragraphNodes = allNodes.filter(node => node.paragraphId === paragraph.id);
        const stats = getParagraphStats(paragraph.id);
        
        return (
          <div
            key={paragraph.id}
            className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 cursor-pointer"
            onClick={() => setCurrentParagraph(paragraph.id)}
          >
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-gray-500" />
              <h3 className="font-medium text-gray-800 truncate">{paragraph.title}</h3>
            </div>
            
            {paragraph.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{paragraph.description}</p>
            )}
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">节点数</span>
                <span className="font-medium">{stats.nodeCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">角色数</span>
                <span className="font-medium">{stats.characterCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">字数</span>
                <span className="font-medium">{stats.wordCount}</span>
              </div>
            </div>
            
            {paragraph.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {paragraph.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="outline-view p-6">
      {/* 工具栏 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索段落或节点..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none w-64"
              />
            </div>
            
            <button
              onClick={() => setShowOnlyCurrent(!showOnlyCurrent)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                showOnlyCurrent
                  ? 'bg-blue-100 text-blue-600 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              {showOnlyCurrent ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
              {showOnlyCurrent ? '仅显示当前' : '显示全部'}
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('tree')}
              className={`px-3 py-2 rounded-lg text-sm ${
                viewMode === 'tree'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              树状视图
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 rounded-lg text-sm ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              列表视图
            </button>
            <button
              onClick={() => setViewMode('compact')}
              className={`px-3 py-2 rounded-lg text-sm ${
                viewMode === 'compact'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              紧凑视图
            </button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          共 {paragraphs.length} 个段落，{allNodes.length} 个节点，{edges.length} 条边
        </div>
      </div>

      {/* 内容区域 */}
      <div className="outline-content">
        {viewMode === 'tree' && renderTreeView()}
        {viewMode === 'list' && renderListView()}
        {viewMode === 'compact' && renderCompactView()}
        
        {filteredParagraphs.length === 0 && (
          <div className="text-center py-12">
            <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">未找到匹配的段落或节点</p>
            <p className="text-sm text-gray-400 mt-2">尝试修改搜索条件或关闭"仅显示当前"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutlineView;