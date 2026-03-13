import * as Y from 'yjs';
import { v4 as uuidv4 } from 'uuid';
import {
  Paragraph,
  DialogueNode,
  DialogueEdge,
  Character,
  Variable,
  CRDTOperation,
  Conflict,
} from '@/types/dialogue';

export class DialogueCRDT {
  private yDoc: Y.Doc;
  private yParagraphs: Y.Map<Y.Map<any>>;
  private yNodes: Y.Map<Y.Map<any>>;
  private yEdges: Y.Map<Y.Map<any>>;
  private yCharacters: Y.Map<Y.Map<any>>;
  private yVariables: Y.Map<Y.Map<any>>;
  private yMetadata: Y.Map<any>;

  constructor() {
    this.yDoc = new Y.Doc();
    
    // 初始化各个映射
    this.yParagraphs = this.yDoc.getMap('paragraphs');
    this.yNodes = this.yDoc.getMap('nodes');
    this.yEdges = this.yDoc.getMap('edges');
    this.yCharacters = this.yDoc.getMap('characters');
    this.yVariables = this.yDoc.getMap('variables');
    this.yMetadata = this.yDoc.getMap('metadata');
    
    // 设置默认元数据
    if (!this.yMetadata.has('title')) {
      this.yMetadata.set('title', 'Untitled Dialogue');
    }
    if (!this.yMetadata.has('version')) {
      this.yMetadata.set('version', '1.0.0');
    }
    if (!this.yMetadata.has('createdAt')) {
      this.yMetadata.set('createdAt', Date.now());
    }
    this.yMetadata.set('updatedAt', Date.now());
  }

  // 获取 Y.Doc 用于同步
  getYDoc(): Y.Doc {
    return this.yDoc;
  }

  // 段落操作
  addParagraph(paragraph: Omit<Paragraph, 'id' | 'createdAt' | 'updatedAt'>): string {
    const paragraphId = paragraph.id || `P${String(this.yParagraphs.size + 1).padStart(3, '0')}`;
    const now = Date.now();
    
    const yParagraph = new Y.Map();
    yParagraph.set('id', paragraphId);
    yParagraph.set('title', paragraph.title);
    yParagraph.set('description', paragraph.description || '');
    yParagraph.set('order', paragraph.order);
    yParagraph.set('tags', new Y.Array(paragraph.tags || []));
    yParagraph.set('createdAt', now);
    yParagraph.set('updatedAt', now);
    yParagraph.set('createdBy', paragraph.createdBy);
    
    this.yParagraphs.set(paragraphId, yParagraph);
    this.yMetadata.set('updatedAt', now);
    
    return paragraphId;
  }

  updateParagraph(paragraphId: string, updates: Partial<Paragraph>): boolean {
    const yParagraph = this.yParagraphs.get(paragraphId);
    if (!yParagraph) return false;
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'createdAt') {
        if (key === 'tags' && Array.isArray(value)) {
          const yTags = new Y.Array(value);
          yParagraph.set('tags', yTags);
        } else {
          yParagraph.set(key, value);
        }
      }
    });
    
    yParagraph.set('updatedAt', Date.now());
    this.yMetadata.set('updatedAt', Date.now());
    
    return true;
  }

  deleteParagraph(paragraphId: string): boolean {
    // 删除段落前需要删除相关的节点
    const nodesToDelete: string[] = [];
    this.yNodes.forEach((yNode, nodeId) => {
      if (yNode.get('paragraphId') === paragraphId) {
        nodesToDelete.push(nodeId);
      }
    });
    
    nodesToDelete.forEach(nodeId => this.deleteNode(nodeId));
    
    return this.yParagraphs.delete(paragraphId);
  }

  // 节点操作
  addNode(node: Omit<DialogueNode, 'id' | 'createdAt' | 'updatedAt' | 'version'>): string {
    // 生成节点ID：段落ID_序号
    const paragraphNodes = Array.from(this.yNodes.values())
      .filter(yNode => yNode.get('paragraphId') === node.paragraphId)
      .map(yNode => yNode.get('order'));
    
    const maxOrder = paragraphNodes.length > 0 ? Math.max(...paragraphNodes) : 0;
    const nodeId = `${node.paragraphId}_${maxOrder + 1}`;
    const now = Date.now();
    
    const yNode = new Y.Map();
    yNode.set('id', nodeId);
    yNode.set('paragraphId', node.paragraphId);
    yNode.set('type', node.type);
    yNode.set('speaker', node.speaker || '');
    yNode.set('text', new Y.Text(node.text || ''));
    yNode.set('emotion', node.emotion || '');
    yNode.set('voiceFile', node.voiceFile || '');
    yNode.set('metadata', new Y.Map(Object.entries(node.metadata || {})));
    yNode.set('position', node.position || { x: 0, y: 0 });
    yNode.set('order', maxOrder + 1);
    yNode.set('createdAt', now);
    yNode.set('updatedAt', now);
    yNode.set('version', 1);
    
    this.yNodes.set(nodeId, yNode);
    this.yMetadata.set('updatedAt', now);
    
    return nodeId;
  }

  updateNode(nodeId: string, updates: Partial<DialogueNode>): boolean {
    const yNode = this.yNodes.get(nodeId);
    if (!yNode) return false;
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'paragraphId' && key !== 'createdAt') {
        if (key === 'text' && typeof value === 'string') {
          const yText = yNode.get('text') as Y.Text;
          if (yText) {
            yText.delete(0, yText.length);
            yText.insert(0, value);
          }
        } else if (key === 'metadata' && value && typeof value === 'object') {
          const yMetadata = yNode.get('metadata') as Y.Map<any>;
          if (yMetadata) {
            Object.entries(value).forEach(([k, v]) => {
              yMetadata.set(k, v);
            });
          }
        } else if (key === 'position' && value && typeof value === 'object') {
          yNode.set('position', value);
        } else {
          yNode.set(key, value);
        }
      }
    });
    
    // 增加版本号
    const currentVersion = yNode.get('version') || 1;
    yNode.set('version', currentVersion + 1);
    yNode.set('updatedAt', Date.now());
    this.yMetadata.set('updatedAt', Date.now());
    
    return true;
  }

  deleteNode(nodeId: string): boolean {
    // 删除节点前需要删除相关的边
    const edgesToDelete: string[] = [];
    this.yEdges.forEach((yEdge, edgeId) => {
      if (yEdge.get('source') === nodeId || yEdge.get('target') === nodeId) {
        edgesToDelete.push(edgeId);
      }
    });
    
    edgesToDelete.forEach(edgeId => this.yEdges.delete(edgeId));
    
    return this.yNodes.delete(nodeId);
  }

  // 边操作
  addEdge(edge: Omit<DialogueEdge, 'id'>): string {
    const edgeId = uuidv4();
    const yEdge = new Y.Map();
    
    yEdge.set('id', edgeId);
    yEdge.set('source', edge.source);
    yEdge.set('target', edge.target);
    yEdge.set('type', edge.type);
    yEdge.set('label', edge.label || '');
    yEdge.set('condition', edge.condition || '');
    yEdge.set('order', edge.order || 0);
    
    this.yEdges.set(edgeId, yEdge);
    this.yMetadata.set('updatedAt', Date.now());
    
    return edgeId;
  }

  updateEdge(edgeId: string, updates: Partial<DialogueEdge>): boolean {
    const yEdge = this.yEdges.get(edgeId);
    if (!yEdge) return false;
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'source' && key !== 'target') {
        yEdge.set(key, value);
      }
    });
    
    this.yMetadata.set('updatedAt', Date.now());
    return true;
  }

  deleteEdge(edgeId: string): boolean {
    return this.yEdges.delete(edgeId);
  }

  // 查询方法
  getParagraph(paragraphId: string): Paragraph | null {
    const yParagraph = this.yParagraphs.get(paragraphId);
    if (!yParagraph) return null;
    
    return {
      id: yParagraph.get('id'),
      title: yParagraph.get('title'),
      description: yParagraph.get('description'),
      order: yParagraph.get('order'),
      tags: yParagraph.get('tags')?.toArray() || [],
      createdAt: yParagraph.get('createdAt'),
      updatedAt: yParagraph.get('updatedAt'),
      createdBy: yParagraph.get('createdBy'),
      lockedBy: yParagraph.get('lockedBy'),
    };
  }

  getNode(nodeId: string): DialogueNode | null {
    const yNode = this.yNodes.get(nodeId);
    if (!yNode) return null;
    
    return {
      id: yNode.get('id'),
      paragraphId: yNode.get('paragraphId'),
      type: yNode.get('type'),
      speaker: yNode.get('speaker'),
      text: (yNode.get('text') as Y.Text)?.toString() || '',
      emotion: yNode.get('emotion'),
      voiceFile: yNode.get('voiceFile'),
      metadata: (yNode.get('metadata') as Y.Map<any>)?.toJSON() || {},
      position: yNode.get('position'),
      order: yNode.get('order'),
      createdAt: yNode.get('createdAt'),
      updatedAt: yNode.get('updatedAt'),
      version: yNode.get('version'),
    };
  }

  getEdge(edgeId: string): DialogueEdge | null {
    const yEdge = this.yEdges.get(edgeId);
    if (!yEdge) return null;
    
    return {
      id: yEdge.get('id'),
      source: yEdge.get('source'),
      target: yEdge.get('target'),
      type: yEdge.get('type'),
      label: yEdge.get('label'),
      condition: yEdge.get('condition'),
      order: yEdge.get('order'),
    };
  }

  // 获取段落的所有节点
  getNodesByParagraph(paragraphId: string): DialogueNode[] {
    const nodes: DialogueNode[] = [];
    
    this.yNodes.forEach((yNode) => {
      if (yNode.get('paragraphId') === paragraphId) {
        nodes.push(this.getNode(yNode.get('id'))!);
      }
    });
    
    // 按 order 排序
    return nodes.sort((a, b) => a.order - b.order);
  }

  // 获取节点的出边
  getOutgoingEdges(nodeId: string): DialogueEdge[] {
    const edges: DialogueEdge[] = [];
    
    this.yEdges.forEach((yEdge) => {
      if (yEdge.get('source') === nodeId) {
        edges.push(this.getEdge(yEdge.get('id'))!);
      }
    });
    
    // 按 order 排序
    return edges.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  // 获取节点的入边
  getIncomingEdges(nodeId: string): DialogueEdge[] {
    const edges: DialogueEdge[] = [];
    
    this.yEdges.forEach((yEdge) => {
      if (yEdge.get('target') === nodeId) {
        edges.push(this.getEdge(yEdge.get('id'))!);
      }
    });
    
    return edges;
  }

  // 获取所有段落
  getAllParagraphs(): Paragraph[] {
    const paragraphs: Paragraph[] = [];
    
    this.yParagraphs.forEach((yParagraph) => {
      paragraphs.push(this.getParagraph(yParagraph.get('id'))!);
    });
    
    // 按 order 排序
    return paragraphs.sort((a, b) => a.order - b.order);
  }

  // 获取所有节点
  getAllNodes(): DialogueNode[] {
    const nodes: DialogueNode[] = [];
    
    this.yNodes.forEach((yNode) => {
      nodes.push(this.getNode(yNode.get('id'))!);
    });
    
    return nodes;
  }

  // 获取所有边
  getAllEdges(): DialogueEdge[] {
    const edges: DialogueEdge[] = [];
    
    this.yEdges.forEach((yEdge) => {
      edges.push(this.getEdge(yEdge.get('id'))!);
    });
    
    return edges;
  }

  // 冲突检测
  detectConflicts(localState: any, remoteState: any): Conflict[] {
    const conflicts: Conflict[] = [];
    const now = Date.now();
    
    // 检测段落冲突
    this.yParagraphs.forEach((yParagraph, paragraphId) => {
      const localParagraph = localState.paragraphs?.[paragraphId];
      const remoteParagraph = remoteState.paragraphs?.[paragraphId];
      
      if (localParagraph && remoteParagraph) {
        const fields = ['title', 'description', 'order'] as const;
        fields.forEach(field => {
          if (localParagraph[field] !== remoteParagraph[field]) {
            conflicts.push({
              id: uuidv4(),
              type: 'paragraph',
              entityId: paragraphId,
              field,
              localValue: localParagraph[field],
              remoteValue: remoteParagraph[field],
              resolved: false,
              createdAt: now,
            });
          }
        });
      }
    });
    
    // 检测节点冲突
    this.yNodes.forEach((yNode, nodeId) => {
      const localNode = localState.nodes?.[nodeId];
      const remoteNode = remoteState.nodes?.[nodeId];
      
      if (localNode && remoteNode) {
        const fields = ['speaker', 'emotion', 'text'] as const;
        fields.forEach(field => {
          if (localNode[field] !== remoteNode[field]) {
            conflicts.push({
              id: uuidv4(),
              type: 'node',
              entityId: nodeId,
              field,
              localValue: localNode[field],
              remoteValue: remoteNode[field],
              resolved: false,
              createdAt: now,
            });
          }
        });
      }
    });
    
    return conflicts;
  }

  // 导出为 JSON
  toJSON(): any {
    const paragraphs: Record<string, Paragraph> = {};
    const nodes: Record<string, DialogueNode> = {};
    const edges: Record<string, DialogueEdge> = {};
    const characters: Record<string, Character> = {};
    const variables: Record<string, Variable> = {};
    
    this.yParagraphs.forEach((yParagraph, id) => {
      paragraphs[id] = this.getParagraph(id)!;
    });
    
    this.yNodes.forEach((yNode, id) => {
      nodes[id] = this.getNode(id)!;
    });
    
    this.yEdges.forEach((yEdge, id) => {
      edges[id] = this.getEdge(id)!;
    });
    
    // 注意：这里简化了，实际需要处理 characters 和 variables
    
    return {
      metadata: this.yMetadata.toJSON(),
      paragraphs,
      nodes,
      edges,
      characters,
      variables,
    };
  }

  // 从 JSON 导入
  fromJSON(data: any): void {
    // 清空现有数据
    this.yParagraphs.clear();
    this.yNodes.clear();
    this.yEdges.clear();
    this.yCharacters.clear();
    this.yVariables.clear();
    
    // 导入元数据
    Object.entries(data.metadata || {}).forEach(([key, value]) => {
      this.yMetadata.set(key, value);
    });
    
    // 导入段落
    Object.values(data.paragraphs || {}).forEach((paragraph: any) => {
      const yParagraph = new Y.Map();
      Object.entries(paragraph).forEach(([key, value]) => {
        if (key === 'tags' && Array.isArray(value)) {
          yParagraph.set(key, new Y.Array(value));
        } else {
          yParagraph.set(key, value);
        }
      });
      this.yParagraphs.set(paragraph.id, yParagraph);
    });
    
    // 导入节点
    Object.values(data.nodes || {}).forEach((node: any) => {
      const yNode = new Y.Map();
      Object.entries(node).forEach(([key, value]) => {
        if (key === 'text') {
          yNode.set(key, new Y.Text(value as string));
        } else if (key === 'metadata' && value && typeof value === 'object') {
          yNode.set(key, new Y.Map(Object.entries(value)));
        } else {
          yNode.set(key, value);
        }
      });
      this.yNodes.set(node.id, yNode);
    });
    
    // 导入边
    Object.values(data.edges || {}).forEach((edge: any) => {
      const yEdge = new Y.Map();
      Object.entries(edge).forEach(([key, value]) => {
        yEdge.set(key, value);
      });
      this.yEdges.set(edge.id, yEdge);
    });
    
    this.yMetadata.set('updatedAt', Date.now());
  }
}