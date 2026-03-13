import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import { Plus, Folder, FileText, Users, Settings } from 'lucide-react';

const Sidebar: React.FC = () => {
  const {
    crdt,
    currentParagraphId,
    setCurrentParagraph,
    addParagraph,
  } = useEditorStore();

  const paragraphs = crdt ? crdt.getAllParagraphs() : [];

  const handleAddParagraph = () => {
    const paragraphCount = paragraphs.length + 1;
    const newParagraphId = addParagraph({
      title: `段落 ${paragraphCount}`,
      order: paragraphCount,
      tags: [],
      createdBy: useEditorStore.getState().userId,
    });
    
    setCurrentParagraph(newParagraphId);
  };

  return (
    <div className="sidebar w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* 顶部标题 */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Folder className="w-5 h-5" />
          剧情编辑器
        </h2>
      </div>

      {/* 段落列表 */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-700">段落列表</h3>
          <button
            onClick={handleAddParagraph}
            className="p-1.5 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="添加段落"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {paragraphs.map((paragraph) => (
            <div
              key={paragraph.id}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                currentParagraphId === paragraph.id
                  ? 'bg-blue-50 border border-blue-200'
                  : 'hover:bg-gray-50 border border-transparent'
              }`}
              onClick={() => setCurrentParagraph(paragraph.id)}
            >
              <div className="flex items-center gap-2">
                <FileText className={`w-4 h-4 ${
                  currentParagraphId === paragraph.id ? 'text-blue-600' : 'text-gray-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium truncate ${
                      currentParagraphId === paragraph.id ? 'text-blue-700' : 'text-gray-800'
                    }`}>
                      {paragraph.title}
                    </span>
                    <span className="text-xs text-gray-500 px-1.5 py-0.5 bg-gray-100 rounded">
                      {paragraph.order}
                    </span>
                  </div>
                  {paragraph.description && (
                    <p className="text-xs text-gray-500 truncate mt-1">
                      {paragraph.description}
                    </p>
                  )}
                  {paragraph.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {paragraph.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {paragraphs.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">暂无段落</p>
              <p className="text-xs mt-1">点击上方按钮添加段落</p>
            </div>
          )}
        </div>
      </div>

      {/* 底部操作 */}
      <div className="border-t border-gray-200 p-4">
        <div className="space-y-2">
          <button className="w-full flex items-center gap-2 p-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            <Users className="w-4 h-4" />
            <span className="text-sm">在线用户</span>
          </button>
          <button className="w-full flex items-center gap-2 p-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            <Settings className="w-4 h-4" />
            <span className="text-sm">设置</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;