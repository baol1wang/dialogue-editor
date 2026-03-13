import React, { useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { AlertTriangle, Check, X, RefreshCw, GitMerge, Eye, EyeOff } from 'lucide-react';

const ConflictResolver: React.FC = () => {
  const { conflicts, resolveConflict, clearResolvedConflicts } = useEditorStore();
  const [showResolved, setShowResolved] = useState(false);
  const [selectedConflict, setSelectedConflict] = useState<string | null>(null);

  const unresolvedConflicts = conflicts.filter(c => !c.resolved);
  const resolvedConflicts = conflicts.filter(c => c.resolved);
  
  const visibleConflicts = showResolved ? conflicts : unresolvedConflicts;

  const getConflictIcon = (type: string) => {
    switch (type) {
      case 'paragraph':
        return '📄';
      case 'node':
        return '💬';
      case 'edge':
        return '🔗';
      default:
        return '⚠️';
    }
  };

  const getConflictTitle = (conflict: any) => {
    switch (conflict.type) {
      case 'paragraph':
        return `段落冲突: ${conflict.entityId}`;
      case 'node':
        return `节点冲突: ${conflict.entityId}`;
      case 'edge':
        return `连接冲突: ${conflict.entityId}`;
      default:
        return `冲突: ${conflict.entityId}`;
    }
  };

  const handleResolve = (conflictId: string, choice: 'local' | 'remote' | 'merge') => {
    const conflict = conflicts.find(c => c.id === conflictId);
    if (!conflict) return;

    let resolvedValue;
    switch (choice) {
      case 'local':
        resolvedValue = conflict.localValue;
        break;
      case 'remote':
        resolvedValue = conflict.remoteValue;
        break;
      case 'merge':
        // 简单合并策略：对于文本，用换行分隔
        if (typeof conflict.localValue === 'string' && typeof conflict.remoteValue === 'string') {
          resolvedValue = `${conflict.localValue}\n---\n${conflict.remoteValue}`;
        } else {
          resolvedValue = conflict.remoteValue; // 默认用远程值
        }
        break;
    }

    resolveConflict(conflictId, resolvedValue);
    setSelectedConflict(null);
  };

  const handleCompare = (conflictId: string) => {
    setSelectedConflict(selectedConflict === conflictId ? null : conflictId);
  };

  if (conflicts.length === 0) {
    return null;
  }

  return (
    <div className="conflict-resolver mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <h3 className="text-lg font-medium text-gray-800">冲突解决</h3>
          <span className={`text-sm px-2 py-0.5 rounded ${
            unresolvedConflicts.length > 0
              ? 'bg-amber-100 text-amber-700'
              : 'bg-green-100 text-green-700'
          }`}>
            {unresolvedConflicts.length} 个待解决
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowResolved(!showResolved)}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg"
          >
            {showResolved ? (
              <>
                <EyeOff className="w-4 h-4" />
                隐藏已解决
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                显示已解决 ({resolvedConflicts.length})
              </>
            )}
          </button>
          
          {resolvedConflicts.length > 0 && (
            <button
              onClick={clearResolvedConflicts}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg"
            >
              清空已解决
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {visibleConflicts.map((conflict) => (
          <div
            key={conflict.id}
            className={`border rounded-lg overflow-hidden ${
              conflict.resolved
                ? 'border-green-200 bg-green-50'
                : 'border-amber-200 bg-amber-50'
            }`}
          >
            {/* 冲突头部 */}
            <div
              className="p-4 cursor-pointer"
              onClick={() => handleCompare(conflict.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{getConflictIcon(conflict.type)}</span>
                  <div>
                    <div className="font-medium text-gray-800">
                      {getConflictTitle(conflict)}
                    </div>
                    {conflict.field && (
                      <div className="text-sm text-gray-600 mt-1">
                        字段: <span className="font-mono">{conflict.field}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {conflict.resolved ? (
                    <span className="flex items-center gap-1 text-sm text-green-600">
                      <Check className="w-4 h-4" />
                      已解决
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm text-amber-600">
                      <AlertTriangle className="w-4 h-4" />
                      待解决
                    </span>
                  )}
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCompare(conflict.id);
                    }}
                    className="p-1.5 hover:bg-white/50 rounded"
                  >
                    {selectedConflict === conflict.id ? (
                      <EyeOff className="w-4 h-4 text-gray-500" />
                    ) : (
                      <Eye className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* 冲突详情 */}
            {selectedConflict === conflict.id && (
              <div className="border-t border-amber-200 p-4 bg-white">
                {!conflict.resolved ? (
                  <>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="border border-blue-200 rounded-lg p-3 bg-blue-50">
                        <div className="text-sm font-medium text-blue-700 mb-2">本地版本</div>
                        <div className="text-sm text-gray-800 whitespace-pre-wrap">
                          {typeof conflict.localValue === 'object'
                            ? JSON.stringify(conflict.localValue, null, 2)
                            : String(conflict.localValue)}
                        </div>
                      </div>
                      
                      <div className="border border-green-200 rounded-lg p-3 bg-green-50">
                        <div className="text-sm font-medium text-green-700 mb-2">远程版本</div>
                        <div className="text-sm text-gray-800 whitespace-pre-wrap">
                          {typeof conflict.remoteValue === 'object'
                            ? JSON.stringify(conflict.remoteValue, null, 2)
                            : String(conflict.remoteValue)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        请选择要保留的版本：
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleResolve(conflict.id, 'local')}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          <Check className="w-4 h-4" />
                          保留本地
                        </button>
                        
                        <button
                          onClick={() => handleResolve(conflict.id, 'remote')}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          <Check className="w-4 h-4" />
                          保留远程
                        </button>
                        
                        <button
                          onClick={() => handleResolve(conflict.id, 'merge')}
                          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                        >
                          <GitMerge className="w-4 h-4" />
                          合并两者
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="border border-green-200 rounded-lg p-3 bg-green-50">
                      <div className="text-sm font-medium text-green-700 mb-2">已解决的值</div>
                      <div className="text-sm text-gray-800 whitespace-pre-wrap">
                        {typeof conflict.resolvedValue === 'object'
                          ? JSON.stringify(conflict.resolvedValue, null, 2)
                          : String(conflict.resolvedValue)}
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      解决于: {new Date(conflict.resolvedAt!).toLocaleString()}
                      {conflict.resolvedBy && ` • 解决者: ${conflict.resolvedBy}`}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 统计信息 */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-800">{conflicts.length}</div>
            <div className="text-sm text-gray-600">总冲突数</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-600">{unresolvedConflicts.length}</div>
            <div className="text-sm text-gray-600">待解决</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">{resolvedConflicts.length}</div>
            <div className="text-sm text-gray-600">已解决</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConflictResolver;