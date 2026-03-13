// 基础类型定义
export type NodeType = 'line' | 'choice' | 'branch' | 'condition' | 'action';
export type EdgeType = 'next' | 'choice' | 'condition' | 'action';

// 段落（Paragraph） - 包含多个节点，构成一个对话单元
export interface Paragraph {
  id: string;                    // 段落ID，如 "P01", "CH01_SCENE01"
  title: string;                 // 段落标题
  description?: string;          // 段落描述
  order: number;                 // 段落顺序
  tags: string[];                // 标签，用于分类和搜索
  createdAt: number;
  updatedAt: number;
  createdBy: string;             // 创建者ID
  lockedBy?: string;             // 当前锁定者（用于协同编辑）
}

// 对话节点（Dialogue Node）
export interface DialogueNode {
  id: string;                    // 节点ID，格式：段落ID_序号，如 "P01_1"
  paragraphId: string;           // 所属段落ID
  type: NodeType;
  speaker?: string;              // 说话角色
  text: string;                  // 对话文本
  emotion?: string;              // 情绪
  voiceFile?: string;            // 语音文件
  metadata: Record<string, any>; // 扩展元数据
  position?: { x: number; y: number }; // 在图视图中的位置
  order: number;                 // 在段落中的顺序
  createdAt: number;
  updatedAt: number;
  version: number;               // 版本号，用于冲突检测
}

// 对话边（关系）
export interface DialogueEdge {
  id: string;
  source: string;                // 源节点ID
  target: string;                // 目标节点ID
  type: EdgeType;
  label?: string;                // 选择项文本或条件描述
  condition?: string;            // 条件表达式
  order?: number;                // 选择项顺序
}

// 角色定义
export interface Character {
  id: string;
  name: string;
  description?: string;
  color?: string;                // 在视图中的颜色
  voiceActor?: string;
  metadata: Record<string, any>;
}

// 变量定义（用于条件系统）
export interface Variable {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  defaultValue: any;
  description?: string;
}

// 完整的对话树
export interface DialogueTree {
  paragraphs: Map<string, Paragraph>;
  nodes: Map<string, DialogueNode>;
  edges: Map<string, DialogueEdge>;
  characters: Map<string, Character>;
  variables: Map<string, Variable>;
  
  // 元数据
  title: string;
  description?: string;
  version: string;
  createdAt: number;
  updatedAt: number;
}

// CRDT 操作类型
export type CRDTOperation = 
  | { type: 'add_paragraph'; paragraph: Paragraph }
  | { type: 'update_paragraph'; id: string; updates: Partial<Paragraph> }
  | { type: 'delete_paragraph'; id: string }
  | { type: 'add_node'; node: DialogueNode }
  | { type: 'update_node'; id: string; updates: Partial<DialogueNode> }
  | { type: 'delete_node'; id: string }
  | { type: 'add_edge'; edge: DialogueEdge }
  | { type: 'update_edge'; id: string; updates: Partial<DialogueEdge> }
  | { type: 'delete_edge'; id: string }
  | { type: 'add_character'; character: Character }
  | { type: 'update_character'; id: string; updates: Partial<Character> }
  | { type: 'delete_character'; id: string };

// 冲突类型
export interface Conflict {
  id: string;
  type: 'field' | 'node' | 'edge' | 'paragraph';
  entityId: string;
  field?: string;
  localValue: any;
  remoteValue: any;
  resolved: boolean;
  resolvedValue?: any;
  createdAt: number;
  resolvedAt?: number;
  resolvedBy?: string;
}

// 视图类型
export type ViewType = 'word' | 'excel' | 'graph' | 'outline';

// 用户状态（用于协同编辑）
export interface UserPresence {
  userId: string;
  userName: string;
  color: string;
  paragraphId?: string;
  nodeId?: string;
  lastActive: number;
}