import React from 'react';
import { useEditorStore } from '@/store/editorStore';
import {
  FileText,
  Table,
  GitBranch,
  List,
  Save,
  Download,
  Upload,
  Users,
  Wifi,
  WifiOff,
  Eye,
  EyeOff,
} from 'lucide-react';

const Toolbar: React.FC = () => {
  const {
    currentView,
    setView,
    crdt,
    exportJSON,
    importJSON,
    isSaving,
  } = useEditorStore();

  const views = [
    { id: 'word', label: '文档视图', icon: FileText },
    { id: 'excel', label: '表格视图', icon: Table },
    { id: 'graph', label: '图视图', icon: GitBranch },
    { id: 'outline', label: '大纲视图', icon: List },
  ] as const;

  const handleExport = () => {
    const data = exportJSON();
    if (data) {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dialogue-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        importJSON(data);
      } catch (error) {
        console.error('导入失败:', error);
        alert('文件格式错误，请导入有效的 JSON 文件');
      }
    };
    reader.readAsText(file);
    
    // 清空 input，以便再次选择同一个文件
    event.target.value = '';
  };

  return (
    <div className="toolbar h-14 bg-white border-b border-gray-200 px-4 flex items-center justify-between">
      {/* 左侧：视图切换 */}
      <div className="flex items-center gap-1">
        {views.map((view) => {
          const Icon = view.icon;
          const isActive = currentView === view.id;
          
          return (
            <button
              key={view.id}
              onClick={() => setView(view.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
              title={view.label}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{view.label}</span>
            </button>
          );
        })}
      </div>

      {/* 中间：操作按钮 */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
          title="导出 JSON"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm">导出</span>
        </button>

        <label className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer">
          <Upload className="w-4 h-4" />
          <span className="text-sm">导入</span>
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </label>

        <button
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            isSaving
              ? 'bg-blue-100 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
          title="保存"
          disabled={isSaving}
        >
          <Save className="w-4 h-4" />
          <span className="text-sm">{isSaving ? '保存中...' : '保存'}</span>
        </button>
      </div>

      {/* 右侧：状态指示器 */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          {crdt ? (
            <>
              <Wifi className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-600">已连接</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-400">未连接</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">在线: 1</span>
        </div>

        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">预览模式</span>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;