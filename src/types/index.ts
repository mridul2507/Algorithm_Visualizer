export type AlgorithmCategory = 'sorting' | 'pathfinding' | 'tree' | 'dataStructure' | 'graph' | 'hashTable' | 'linkedList';

export type AlgorithmType = 
  | 'bubbleSort' | 'quickSort' | 'mergeSort' | 'heapSort' | 'insertionSort'
  | 'dijkstra' | 'aStar' | 'bfs' | 'dfs'
  | 'binarySearchTree' | 'avlTree' | 'treeTraversal' | 'trie'
  | 'stack' | 'queue' | 'linkedList' | 'hashTable'
  | 'prims' | 'kruskals'
  | 'singlyLinkedList' | 'doublyLinkedList' | 'circularLinkedList';

export interface AlgorithmStep {
  type: string;
  indices?: number[];
  values?: number[][];
  message?: string;
  highlights?: number[];
  current?: number;
  comparing?: number[];
  swapping?: number[];
  sorted?: number[];
  grid?: GridCell[][];
  path?: [number, number][][];
  visited?: [number, number][];
  current_node?: [number, number];
  tree?: TreeNode | null;
  highlightNodes?: number[];
  stack?: any[];
  queue?: any[];
  linkedList?: LinkedListNode[];
  hashTable?: HashBucket[];
  trieNode?: TrieNode | null;
  highlightPath?: string;
  graphEdges?: GraphEdge[];
  graphNodes?: GraphNode[];
  selectedEdges?: number[];
  metrics?: {
    comparisons?: number;
    swaps?: number;
    operations?: number;
    nodesVisited?: number;
    pathLength?: number;
  };
}

export interface GridCell {
  row: number;
  col: number;
  isWall: boolean;
  isStart: boolean;
  isEnd: boolean;
  isPath: boolean;
  isVisited: boolean;
  distance: number;
}

export interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
  height?: number;
  x?: number;
  y?: number;
}

export interface LinkedListNode {
  value: number;
  next: number | null;
  prev?: number | null;
}

export interface HashBucket {
  index: number;
  keys: Array<{ key: string; value: any }>;
  chain?: Array<{ key: string; value: any }>[];
}

export interface TrieNode {
  char: string;
  children: Map<string, TrieNode>;
  isEndOfWord: boolean;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  from: number;
  to: number;
  weight: number;
  id: string;
}

export interface GraphNode {
  id: number;
  x: number;
  y: number;
  label?: string;
}

export interface AlgorithmInfo {
  name: string;
  category: AlgorithmCategory;
  type: AlgorithmType;
  description: string;
  timeComplexity: {
    best: string;
    average: string;
    worst: string;
  };
  spaceComplexity: string;
  code: string;
}

export interface VisualizerState {
  steps: AlgorithmStep[];
  currentStep: number;
  isPlaying: boolean;
  speed: number;
  input: any;
}
