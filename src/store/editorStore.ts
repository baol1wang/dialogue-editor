import { create } from 'zustand';
import { DialogueCRDT } from '@/models/DialogueCRDT';
import {
  Paragraph,
  DialogueNode,
  DialogueEdge,
  Character,
  ViewType,
  UserPresence,
  Conflict,
} from '@/types/dialogue';

interface EditorState {
  // 编辑器状态
  crdt: DialogueCRDT | null;
  currentParagraphId: string | null;
  currentNodeId: string | null;
  currentView: ViewType;
  isLoading: boolean;
  isSaving: boolean;
  
  // 用户状态
  userId: string;
  userName: string;
  userColor: string;
  onlineUsers: Map<string, UserPresence>;
  
  // 冲突
  conflicts: Conflict[];
  
  // 初始化
  initialize: (userId: string, userName: string) => void;
  
  // 段落操作
  setCurrentParagraph: (paragraphId: string | null) => void;
  addParagraph: (paragraph: Omit<Paragraph, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateParagraph: (paragraphId: string, updates: Partial<Paragraph>) => boolean;
  deleteParagraph: (paragraphId: string) => boolean;
  
  // 节点操作
  setCurrentNode: (nodeId: string | null) => void;
  addNode: (node: Omit<DialogueNode, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => string;
  updateNode: (nodeId: string, updates: Partial<DialogueNode>) => boolean;
  deleteNode: (nodeId: string) => boolean;
  
  // 边操作
  addEdge: (edge: Omit<DialogueEdge, 'id'>) => string;
  updateEdge: (edgeId: string, updates: Partial<DialogueEdge>) => boolean;
  deleteEdge: (edgeId: string) => boolean;
  
  // 视图操作
  setView: (view: ViewType) => void;
  
  // 用户状态
  updateUserPresence: (presence: Partial<UserPresence>) => void;
  addOnlineUser: (user: UserPresence) => void;
  removeOnlineUser: (userId: string) => void;
  
  // 冲突处理
  addConflict: (conflict: Conflict) => void;
  resolveConflict: (conflictId: string, resolvedValue: any) => void;
  clearResolvedConflicts: () => void;
  
  // 数据操作
  exportJSON: () => any;
  importJSON: (data: any) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  // 初始状态
  crdt: null,
  currentParagraphId: null,
  currentNodeId: null,
  currentView: 'word',
  isLoading: false,
  isSaving: false,
  
  userId: '',
  userName: '',
  userColor: '#3b82f6',
  onlineUsers: new Map(),
  
  conflicts: [],
  
  // 初始化
  initialize: (userId: string, userName: string) => {
    const crdt = new DialogueCRDT();
    const userColor = generateUserColor(userId);
    
    set({
      crdt,
      userId,
      userName,
      userColor,
    });
    
    // 添加默认段落
    const paragraphId = crdt.addParagraph({
      title: '第一章',
      order: 1,
      tags: ['chapter'],
      createdBy: userId,
    });
    
    set({ currentParagraphId: paragraphId });
    
    return crdt;
  },
  
  // 段落操作
  setCurrentParagraph: (paragraphId) => {
    set({ currentParagraphId: paragraphId, currentNodeId: null });
    
    // 更新用户状态
    const { userId, userName, userColor } = get();
    get().updateUserPresence({
      userId,
      userName,
      color: userColor,
      paragraphId,
      lastActive: Date.now(),
    });
  },
  
  addParagraph: (paragraph) => {
    const { crdt, userId } = get();
    if (!crdt) return '';
    
    const paragraphWithUser = {
      ...paragraph,
      createdBy: userId,
    };
    
    const paragraphId = crdt.addParagraph(paragraphWithUser);
    return paragraphId;
  },
  
  updateParagraph: (paragraphId, updates) => {
    const { crdt } = get();
    if (!crdt) return false;
    
    return crdt.updateParagraph(paragraphId, updates);
  },
  
  deleteParagraph: (paragraphId) => {
    const { crdt, currentParagraphId } = get();
    if (!crdt) return false;
    
    const success = crdt.deleteParagraph(paragraphId);
    
    // 如果删除的是当前段落，清空当前段落
    if (success && currentParagraphId === paragraphId) {
      set({ currentParagraphId: null, currentNodeId: null });
    }
    
    return success;
  },
  
  // 节点操作
  setCurrentNode: (nodeId) => {
    set({ currentNodeId: nodeId });
    
    // 更新用户状态
    const { userId, userName, userColor, currentParagraphId } = get();
    get().updateUserPresence({
      userId,
      userName,
      color: userColor,
      paragraphId: currentParagraphId,
      nodeId,
      lastActive: Date.now(),
    });
  },
  
  addNode: (node) => {
    const { crdt } = get();
    if (!crdt) return '';
    
    return crdt.addNode(node);
  },
  
  updateNode: (nodeId, updates) => {
    const { crdt } = get();
    if (!crdt) return false;
    
    return crdt.updateNode(nodeId, updates);
  },
  
  deleteNode: (nodeId) => {
    const { crdt, currentNodeId } = get();
    if (!crdt) return false;
    
    const success = crdt.deleteNode(nodeId);
    
    // 如果删除的是当前节点，清空当前节点
    if (success && currentNodeId === nodeId) {
      set({ currentNodeId: null });
    }
    
    return success;
  },
  
  // 边操作
  addEdge: (edge) => {
    const { crdt } = get();
    if (!crdt) return '';
    
    return crdt.addEdge(edge);
  },
  
  updateEdge: (edgeId, updates) => {
    const { crdt } = get();
    if (!crdt) return false;
    
    return crdt.updateEdge(edgeId, updates);
  },
  
  deleteEdge: (edgeId) => {
    const { crdt } = get();
    if (!crdt) return false;
    
    return crdt.deleteEdge(edgeId);
  },
  
  // 视图操作
  setView: (view) => {
    set({ currentView: view });
  },
  
  // 用户状态
  updateUserPresence: (presence) => {
    const { userId, userName, userColor } = get();
    const fullPresence: UserPresence = {
      userId,
      userName,
      color: userColor,
      lastActive: Date.now(),
      ...presence,
    };
    
    set((state) => {
      const newOnlineUsers = new Map(state.onlineUsers);
      newOnlineUsers.set(userId, fullPresence);
      return { onlineUsers: newOnlineUsers };
    });
  },
  
  addOnlineUser: (user) => {
    set((state) => {
      const newOnlineUsers = new Map(state.onlineUsers);
      newOnlineUsers.set(user.userId, user);
      return { onlineUsers: newOnlineUsers };
    });
  },
  
  removeOnlineUser: (userId) => {
    set((state) => {
      const newOnlineUsers = new Map(state.onlineUsers);
      newOnlineUsers.delete(userId);
      return { onlineUsers: newOnlineUsers };
    });
  },
  
  // 冲突处理
  addConflict: (conflict) => {
    set((state) => ({
      conflicts: [...state.conflicts, conflict],
    }));
  },
  
  resolveConflict: (conflictId, resolvedValue) => {
    set((state) => ({
      conflicts: state.conflicts.map(conflict => 
        conflict.id === conflictId 
          ? { 
              ...conflict, 
              resolved: true, 
              resolvedValue,
              resolvedAt: Date.now(),
              resolvedBy: state.userId,
            }
          : conflict
      ),
    }));
  },
  
  clearResolvedConflicts: () => {
    set((state) => ({
      conflicts: state.conflicts.filter(conflict => !conflict.resolved),
    }));
  },
  
  // 数据操作
  exportJSON: () => {
    const { crdt } = get();
    if (!crdt) return null;
    
    return crdt.toJSON();
  },
  
  importJSON: (data) => {
    const { crdt } = get();
    if (!crdt) return;
    
    crdt.fromJSON(data);
  },
}));

// 生成用户颜色
function generateUserColor(userId: string): string {
  const colors = [
    '#3b82f6', // blue-500
    '#ef4444', // red-500
    '#10b981', // emerald-500
    '#f59e0b', // amber-500
    '#8b5cf6', // violet-500
    '#ec4899', // pink-500
    '#14b8a6', // teal-500
    '#f97316', // orange-500
    '#6366f1', // indigo-500
    '#84cc16', // lime-500
  ];
  
  // 简单哈希函数
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}