import { AlgorithmStep, AlgorithmInfo, TreeNode } from '../types';

export const treeAlgorithms: Record<string, AlgorithmInfo> = {
  binarySearchTree: {
    name: 'Binary Search Tree',
    category: 'tree',
    type: 'binarySearchTree',
    description: 'Maintains sorted tree structure with left < root < right.',
    timeComplexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)' },
    spaceComplexity: 'O(n)',
    code: `function insert(root, value) {
  if (!root) return new Node(value);
  
  if (value < root.value) {
    root.left = insert(root.left, value);
  } else {
    root.right = insert(root.right, value);
  }
  return root;
}`
  },
  treeTraversal: {
    name: 'Tree Traversal',
    category: 'tree',
    type: 'treeTraversal',
    description: 'Visit all nodes: Inorder, Preorder, Postorder, Level-order.',
    timeComplexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' },
    spaceComplexity: 'O(h)',
    code: `function inorder(root, result = []) {
  if (root) {
    inorder(root.left, result);
    result.push(root.value);
    inorder(root.right, result);
  }
  return result;
}`
  }
};

export function* buildBST(values: number[]): Generator<AlgorithmStep> {
  let root: TreeNode | null = null;
  
  yield { type: 'init', tree: null, message: 'Building Binary Search Tree' };
  
  for (const value of values) {
    root = yield* insertNode(root, value);
    const positioned = calculatePositions(root);
    yield { type: 'inserted', tree: positioned, highlightNodes: [value], message: `Inserted ${value}` };
  }
  
  yield { type: 'done', tree: root, message: 'BST construction complete' };
}

function* insertNode(root: TreeNode | null, value: number, path: number[] = []): Generator<AlgorithmStep, TreeNode> {
  if (!root) {
    const newNode: TreeNode = { value, left: null, right: null };
    return newNode;
  }
  
  yield { type: 'compare', tree: calculatePositions(root), highlightNodes: [root.value, value], message: `Comparing ${value} with ${root.value}` };
  
  if (value < root.value) {
    root.left = yield* insertNode(root.left, value, [...path, root.value]);
  } else {
    root.right = yield* insertNode(root.right, value, [...path, root.value]);
  }
  
  return root;
}

export function* inorderTraversal(root: TreeNode | null): Generator<AlgorithmStep> {
  yield { type: 'init', tree: calculatePositions(root), message: 'Starting Inorder Traversal (Left-Root-Right)' };
  
  const result: number[] = [];
  yield* inorderHelper(root, result);
  
  yield { type: 'done', tree: calculatePositions(root), message: `Inorder: [${result.join(', ')}]` };
}

function* inorderHelper(node: TreeNode | null, result: number[]): Generator<AlgorithmStep> {
  if (!node) return;
  
  yield* inorderHelper(node.left, result);
  
  yield { type: 'visit', tree: calculatePositions(getRoot(node)), highlightNodes: [node.value], message: `Visiting ${node.value}` };
  result.push(node.value);
  
  yield* inorderHelper(node.right, result);
}

export function* preorderTraversal(root: TreeNode | null): Generator<AlgorithmStep> {
  yield { type: 'init', tree: calculatePositions(root), message: 'Starting Preorder Traversal (Root-Left-Right)' };
  
  const result: number[] = [];
  yield* preorderHelper(root, result);
  
  yield { type: 'done', tree: calculatePositions(root), message: `Preorder: [${result.join(', ')}]` };
}

function* preorderHelper(node: TreeNode | null, result: number[]): Generator<AlgorithmStep> {
  if (!node) return;
  
  yield { type: 'visit', tree: calculatePositions(getRoot(node)), highlightNodes: [node.value], message: `Visiting ${node.value}` };
  result.push(node.value);
  
  yield* preorderHelper(node.left, result);
  yield* preorderHelper(node.right, result);
}

export function* postorderTraversal(root: TreeNode | null): Generator<AlgorithmStep> {
  yield { type: 'init', tree: calculatePositions(root), message: 'Starting Postorder Traversal (Left-Right-Root)' };
  
  const result: number[] = [];
  yield* postorderHelper(root, result);
  
  yield { type: 'done', tree: calculatePositions(root), message: `Postorder: [${result.join(', ')}]` };
}

function* postorderHelper(node: TreeNode | null, result: number[]): Generator<AlgorithmStep> {
  if (!node) return;
  
  yield* postorderHelper(node.left, result);
  yield* postorderHelper(node.right, result);
  
  yield { type: 'visit', tree: calculatePositions(getRoot(node)), highlightNodes: [node.value], message: `Visiting ${node.value}` };
  result.push(node.value);
}

export function* levelOrderTraversal(root: TreeNode | null): Generator<AlgorithmStep> {
  if (!root) {
    yield { type: 'done', tree: null, message: 'Tree is empty' };
    return;
  }
  
  yield { type: 'init', tree: calculatePositions(root), message: 'Starting Level-order Traversal (BFS)' };
  
  const queue: TreeNode[] = [root];
  const result: number[] = [];
  
  while (queue.length > 0) {
    const node = queue.shift()!;
    
    yield { type: 'visit', tree: calculatePositions(root), highlightNodes: [node.value], message: `Visiting ${node.value}` };
    result.push(node.value);
    
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  
  yield { type: 'done', tree: calculatePositions(root), message: `Level-order: [${result.join(', ')}]` };
}

function getRoot(node: TreeNode): TreeNode {
  // This is a simplified version - in real implementation, we'd track the root
  return node;
}

function calculatePositions(root: TreeNode | null, x = 0, y = 0, spacing = 100): TreeNode | null {
  if (!root) return null;
  
  const newRoot: TreeNode = { ...root, x, y };
  
  if (root.left) {
    newRoot.left = calculatePositions(root.left, x - spacing / (y / 50 + 1), y + 80, spacing);
  }
  
  if (root.right) {
    newRoot.right = calculatePositions(root.right, x + spacing / (y / 50 + 1), y + 80, spacing);
  }
  
  return newRoot;
}

export function createSampleTree(): TreeNode {
  return {
    value: 50,
    left: {
      value: 30,
      left: { value: 20, left: null, right: null },
      right: { value: 40, left: null, right: null }
    },
    right: {
      value: 70,
      left: { value: 60, left: null, right: null },
      right: { value: 80, left: null, right: null }
    }
  };
}
