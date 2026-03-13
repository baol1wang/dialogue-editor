import React, { useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  MiniMap,
  ConnectionMode,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
} from 'react-flow-renderer';
import { useEditorStore } from '@/store/editorStore';
import { MessageSquare, GitBranch, Zap, User } from 'lucide-react';

const GraphView: React.FC = () => {
  const {
    crdt,
    currentNodeId,
    setCurrentNode,
    addEdge: addDialogueEdge,
  } = useEditorStore();

  // 转换节点为 React Flow 格式
  const initialNodes: Node[] = [];
  const initialEdges: Edge[] = [];

  if (crdt) {
    const nodes = crdt.getAllNodes();
    const edges = crdt.getAllEdges();

    // 创建节点
    nodes.forEach((node, index) => {
      const isSelected = currentNodeId === node.id;
      
      initialNodes.push({
        id: node.id,
        type: 'default',
        position: node.position || { x: index * 200, y: index * 100 },
        data: {
          label: (
            <div className={`p-3 rounded-lg border min-w-[200px] ${
              isSelected
                ? 'border-blue-400 bg-blue-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                {node.type === 'choice' ? (
                  <GitBranch className="w-4 h-4 text-purple-500" />
                ) : node.type === 'action' ? (
                  <Zap className="w-4 h-4 text-orange-500" />
                ) : (
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{node.speaker || '角色'}</span>
                    <span className="text-xs text-gray-500">#{node.order}</span>
                  </div>
                  {node.emotion && (
                    <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                      {node.emotion}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-sm text-gray-700 line-clamp-2">{node.text}</div>
              <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>ID: {node.id}</span>
                  <span>v{node.version}</span>
                </div>
              </div>
            </div>
          ),
          node,
        },
        style: {
          border: 'none',
          background: 'transparent',
        },
      });
    });

    // 创建边
    edges.forEach((edge) => {
      let edgeType = 'default';
      let label = '';
      let style = {};
      
      switch (edge.type) {
        case 'choice':
          edgeType = 'step';
          label = edge.label || '选择';
          style = { stroke: '#8b5cf6', strokeWidth: 2 };
          break;
        case 'condition':
          edgeType = 'step';
          label = edge.condition || '条件';
          style = { stroke: '#f59e0b', strokeWidth: 2, strokeDasharray: '5,5' };
          break;
        default:
          style = { stroke: '#3b82f6', strokeWidth: 2 };
      }
      
      initialEdges.push({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edgeType,
        label,
        style,
        labelStyle: { 
          fill: '#6b7280', 
          fontWeight: 500,
          fontSize: '12px',
        },
        labelBgStyle: { fill: '#ffffff', fillOpacity: 0.8 },
        labelBgPadding: [4, 4],
        labelBgBorderRadius: 4,
      });
    });
  }

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (connection: Connection) => {
      const newEdge = addDialogueEdge({
        source: connection.source!,
        target: connection.target!,
        type: 'next',
      });
      
      if (newEdge) {
        setEdges((eds) => addEdge({
          ...connection,
          id: newEdge,
          type: 'default',
          style: { stroke: '#3b82f6', strokeWidth: 2 },
        }, eds));
      }
    },
    [addDialogueEdge, setEdges]
  );

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      setCurrentNode(node.id);
    },
    [setCurrentNode]
  );

  const onNodeDragStop = useCallback(
    (event: React.MouseEvent, node: Node) => {
      // 更新节点位置到 CRDT
      useEditorStore.getState().updateNode(node.id, {
        position: node.position,
      });
    },
    []
  );

  if (!crdt) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        正在加载图视图...
      </div>
    );
  }

  return (
    <div className="graph-view h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDragStop={onNodeDragStop}
        connectionMode={ConnectionMode.Loose}
        fitView
        attributionPosition="bottom-right"
      >
        <Background color="#cbd5e1" gap={16} />
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            const type = node.data?.node?.type;
            switch (type) {
              case 'choice': return '#8b5cf6';
              case 'action': return '#f59e0b';
              default: return '#3b82f6';
            }
          }}
          maskColor="rgba(255, 255, 255, 0.6)"
        />
      </ReactFlow>
      
      {/* 图例 */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg border border-gray-200 p-4">
        <div className="text-sm font-medium text-gray-700 mb-2">图例</div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-xs text-gray-600">普通对话</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            <span className="text-xs text-gray-600">选择分支</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-xs text-gray-600">动作/条件</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 bg-blue-500"></div>
            <span className="text-xs text-gray-600">默认连接</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 bg-purple-500"></div>
            <span className="text-xs text-gray-600">选择连接</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 bg-orange-500 border-dashed border"></div>
            <span className="text-xs text-gray-600">条件连接</span>
          </div>
        </div>
      </div>
      
      {/* 操作提示 */}
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-4">
        <div className="text-sm font-medium text-gray-700 mb-2">操作提示</div>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• 拖动节点移动位置</li>
          <li>• 从节点手柄拖动创建连接</li>
          <li>• 点击节点选择</li>
          <li>• 双击节点编辑</li>
          <li>• 使用滚轮缩放</li>
        </ul>
      </div>
    </div>
  );
};

export default GraphView;