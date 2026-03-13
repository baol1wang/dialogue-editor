import React, { useState, useMemo } from 'react';
import { useEditorStore } from '@/store/editorStore';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { Search, Filter, ChevronUp, ChevronDown, Plus, Edit2, Trash2 } from 'lucide-react';

const ExcelView: React.FC = () => {
  const {
    crdt,
    currentParagraphId,
    currentNodeId,
    setCurrentNode,
    addNode,
    updateNode,
    deleteNode,
  } = useEditorStore();

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null);
  const [editValue, setEditValue] = useState('');

  if (!crdt) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        正在加载数据...
      </div>
    );
  }

  const paragraphs = crdt.getAllParagraphs();
  const nodes = crdt.getAllNodes();
  const edges = crdt.getAllEdges();

  // 准备表格数据
  const tableData = useMemo(() => {
    return nodes.map(node => {
      const paragraph = paragraphs.find(p => p.id === node.paragraphId);
      const outgoingEdges = edges.filter(e => e.source === node.id);
      const incomingEdges = edges.filter(e => e.target === node.id);
      
      return {
        id: node.id,
        paragraph: paragraph?.title || node.paragraphId,
        order: node.order,
        speaker: node.speaker || '',
        text: node.text,
        emotion: node.emotion || '',
        type: node.type,
        outgoing: outgoingEdges.length,
        incoming: incomingEdges.length,
        createdAt: new Date(node.createdAt).toLocaleDateString(),
        updatedAt: new Date(node.updatedAt).toLocaleDateString(),
        version: node.version,
        rawNode: node,
      };
    });
  }, [nodes, paragraphs, edges]);

  // 定义列
  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => (
          <div className="font-mono text-xs text-gray-600">{row.getValue('id')}</div>
        ),
        size: 120,
      },
      {
        accessorKey: 'paragraph',
        header: '段落',
        cell: ({ row }) => (
          <div className="text-sm font-medium">{row.getValue('paragraph')}</div>
        ),
      },
      {
        accessorKey: 'order',
        header: '序号',
        cell: ({ row }) => (
          <div className="text-center">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-medium">
              {row.getValue('order')}
            </span>
          </div>
        ),
        size: 80,
      },
      {
        accessorKey: 'speaker',
        header: '角色',
        cell: ({ row, column }) => {
          const isEditing = editingCell?.rowId === row.id && editingCell?.columnId === column.id;
          const value = row.getValue('speaker') as string;
          
          if (isEditing) {
            return (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => handleSaveEdit(row.id, column.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit(row.id, column.id);
                  if (e.key === 'Escape') setEditingCell(null);
                }}
                className="w-full px-2 py-1 border border-blue-300 rounded text-sm outline-none"
                autoFocus
              />
            );
          }
          
          return (
            <div
              className="text-sm cursor-pointer hover:bg-gray-50 px-2 py-1 rounded"
              onClick={() => handleStartEdit(row.id, column.id, value)}
            >
              {value || '-'}
            </div>
          );
        },
      },
      {
        accessorKey: 'text',
        header: '对话内容',
        cell: ({ row, column }) => {
          const isEditing = editingCell?.rowId === row.id && editingCell?.columnId === column.id;
          const value = row.getValue('text') as string;
          
          if (isEditing) {
            return (
              <textarea
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => handleSaveEdit(row.id, column.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) handleSaveEdit(row.id, column.id);
                  if (e.key === 'Escape') setEditingCell(null);
                }}
                className="w-full px-2 py-1 border border-blue-300 rounded text-sm outline-none resize-none"
                rows={2}
                autoFocus
              />
            );
          }
          
          return (
            <div
              className="text-sm cursor-pointer hover:bg-gray-50 px-2 py-1 rounded"
              onClick={() => handleStartEdit(row.id, column.id, value)}
            >
              <div className="line-clamp-2">{value}</div>
            </div>
          );
        },
        size: 300,
      },
      {
        accessorKey: 'emotion',
        header: '情绪',
        cell: ({ row, column }) => {
          const isEditing = editingCell?.rowId === row.id && editingCell?.columnId === column.id;
          const value = row.getValue('emotion') as string;
          
          if (isEditing) {
            return (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => handleSaveEdit(row.id, column.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit(row.id, column.id);
                  if (e.key === 'Escape') setEditingCell(null);
                }}
                className="w-full px-2 py-1 border border-blue-300 rounded text-sm outline-none"
                autoFocus
              />
            );
          }
          
          return (
            <div
              className="text-sm cursor-pointer hover:bg-gray-50 px-2 py-1 rounded"
              onClick={() => handleStartEdit(row.id, column.id, value)}
            >
              {value || '-'}
            </div>
          );
        },
        size: 100,
      },
      {
        accessorKey: 'outgoing',
        header: '出边',
        cell: ({ row }) => (
          <div className="text-center">
            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
              row.getValue('outgoing') > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {row.getValue('outgoing')}
            </span>
          </div>
        ),
        size: 80,
      },
      {
        accessorKey: 'incoming',
        header: '入边',
        cell: ({ row }) => (
          <div className="text-center">
            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
              row.getValue('incoming') > 0 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {row.getValue('incoming')}
            </span>
          </div>
        ),
        size: 80,
      },
      {
        id: 'actions',
        header: '操作',
        cell: ({ row }) => {
          const node = row.original.rawNode;
          const isSelected = currentNodeId === node.id;
          
          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentNode(node.id)}
                className={`p-1.5 rounded ${
                  isSelected
                    ? 'bg-blue-100 text-blue-600'
                    : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
                }`}
                title="选择"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (window.confirm('确定要删除这个节点吗？')) {
                    deleteNode(node.id);
                  }
                }}
                className="p-1.5 rounded text-gray-500 hover:text-red-600 hover:bg-red-50"
                title="删除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        },
        size: 100,
      },
    ],
    [editingCell, editValue, currentNodeId]
  );

  const handleStartEdit = (rowId: string, columnId: string, value: string) => {
    setEditingCell({ rowId, columnId });
    setEditValue(value || '');
  };

  const handleSaveEdit = (rowId: string, columnId: string) => {
    if (editValue.trim() && editingCell) {
      const updates: any = {};
      
      switch (columnId) {
        case 'speaker':
          updates.speaker = editValue;
          break;
        case 'text':
          updates.text = editValue;
          break;
        case 'emotion':
          updates.emotion = editValue;
          break;
      }
      
      if (Object.keys(updates).length > 0) {
        updateNode(rowId, updates);
      }
    }
    
    setEditingCell(null);
    setEditValue('');
  };

  const handleAddNode = () => {
    const defaultParagraphId = currentParagraphId || paragraphs[0]?.id;
    if (!defaultParagraphId) return;
    
    const paragraphNodes = nodes.filter(n => n.paragraphId === defaultParagraphId);
    const newOrder = paragraphNodes.length + 1;
    
    const newNodeId = addNode({
      paragraphId: defaultParagraphId,
      type: 'line',
      speaker: '新角色',
      text: '请输入对话内容',
      order: newOrder,
      metadata: {},
    });
    
    setCurrentNode(newNodeId);
  };

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="excel-view p-4 h-full overflow-auto">
      {/* 工具栏 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索节点..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
            />
          </div>
          
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
            <Filter className="w-4 h-4" />
            筛选
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNode}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            添加节点
          </button>
        </div>
      </div>

      {/* 表格 */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={`flex items-center gap-1 cursor-pointer ${
                            header.column.getCanSort() ? 'hover:text-gray-900' : ''
                          }`}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: <ChevronUp className="w-4 h-4" />,
                            desc: <ChevronDown className="w-4 h-4" />,
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-200">
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={`hover:bg-gray-50 ${
                      currentNodeId === row.original.id ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => setCurrentNode(row.original.id)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-4 py-3 text-sm"
                        style={{ width: cell.column.getSize() }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                    暂无数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 表格信息 */}
      <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <div>
          显示 {table.getRowModel().rows.length} 个节点，共 {nodes.length} 个
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-100 border border-green-300"></div>
            <span>出边</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-100 border border-blue-300"></div>
            <span>入边</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExcelView;