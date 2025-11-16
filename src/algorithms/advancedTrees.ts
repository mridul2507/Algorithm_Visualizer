import { AlgorithmStep, AlgorithmInfo, TreeNode } from '../types';

export const advancedTreeAlgorithms: Record<string, AlgorithmInfo> = {
  avlTree: {
    name: 'AVL Tree (Self-Balancing)',
    category: 'tree',
    type: 'avlTree',
    description: 'Self-balancing BST maintaining height difference ≤ 1 between subtrees.',
    timeComplexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' },
    spaceComplexity: 'O(n)',
    code: `function insert(node, value) {
  if (!node) return new Node(value);
  if (value < node.value) node.left = insert(node.left, value);
  else node.right = insert(node.right, value);
  
  node.height = 1 + Math.max(height(node.left), height(node.right));
  const balance = getBalance(node);
  
  if (balance > 1 && value < node.left.value) return rightRotate(node);
  if (balance < -1 && value > node.right.value) return leftRotate(node);
  if (balance > 1 && value > node.left.value) {
    node.left = leftRotate(node.left);
    return rightRotate(node);
  }
  if (balance < -1 && value < node.right.value) {
    node.right = rightRotate(node.right);
    return leftRotate(node);
  }
  return node;
}`
  }
};

function getHeight(node: TreeNode | null): number {
  return node ? node.height || 0 : 0;
}

function getBalance(node: TreeNode | null): number {
  return node ? getHeight(node.left) - getHeight(node.right) : 0;
}

function updateHeight(node: TreeNode): void {
  node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
}

function rotateRight(y: TreeNode): TreeNode {
  const x = y.left!;
  const T2 = x.right;

  x.right = y;
  y.left = T2;

  updateHeight(y);
  updateHeight(x);

  return x;
}

function rotateLeft(x: TreeNode): TreeNode {
  const y = x.right!;
  const T2 = y.left;

  y.left = x;
  x.right = T2;

  updateHeight(x);
  updateHeight(y);

  return y;
}

function copyTree(node: TreeNode | null): TreeNode | null {
  if (!node) return null;
  return {
    value: node.value,
    left: copyTree(node.left),
    right: copyTree(node.right),
    height: node.height
  };
}

export function* avlTreeInsert(values: number[]): Generator<AlgorithmStep> {
  let root: TreeNode | null = null;
  let operations_count = 0;

  yield {
    type: 'init',
    tree: null,
    message: 'Initialized empty AVL tree',
    metrics: { operations: operations_count }
  };

  for (const value of values) {
    operations_count++;

    yield {
      type: 'inserting',
      tree: copyTree(root),
      highlightNodes: [value],
      message: `Inserting ${value}...`,
      metrics: { operations: operations_count }
    };

    root = yield* insertAVL(root, value, operations_count);
    operations_count++;

    yield {
      type: 'inserted',
      tree: copyTree(root),
      highlightNodes: [value],
      message: `Inserted ${value}, tree is balanced`,
      metrics: { operations: operations_count }
    };
  }

  yield {
    type: 'done',
    tree: copyTree(root),
    message: 'All insertions completed, tree remains balanced',
    metrics: { operations: operations_count }
  };
}

function* insertAVL(
  node: TreeNode | null,
  value: number,
  operations_count: number
): Generator<AlgorithmStep, TreeNode> {
  if (!node) {
    return { value, left: null, right: null, height: 1 };
  }

  operations_count++;

  if (value < node.value) {
    yield {
      type: 'compare',
      tree: copyTree(node),
      highlightNodes: [node.value],
      message: `${value} < ${node.value}, going left`,
      metrics: { operations: operations_count }
    };
    node.left = yield* insertAVL(node.left, value, operations_count);
  } else if (value > node.value) {
    yield {
      type: 'compare',
      tree: copyTree(node),
      highlightNodes: [node.value],
      message: `${value} > ${node.value}, going right`,
      metrics: { operations: operations_count }
    };
    node.right = yield* insertAVL(node.right, value, operations_count);
  } else {
    return node;
  }

  updateHeight(node);

  const balance = getBalance(node);

  yield {
    type: 'check-balance',
    tree: copyTree(node),
    highlightNodes: [node.value],
    message: `Node ${node.value}: balance factor = ${balance}`,
    metrics: { operations: operations_count }
  };

  // Left Left Case
  if (balance > 1 && node.left && value < node.left.value) {
    yield {
      type: 'rotation',
      tree: copyTree(node),
      highlightNodes: [node.value],
      message: `LL Case: Right rotating at ${node.value}`,
      metrics: { operations: operations_count }
    };
    const rotated = rotateRight(node);
    yield {
      type: 'rotated',
      tree: copyTree(rotated),
      highlightNodes: [rotated.value],
      message: `Right rotation completed`,
      metrics: { operations: operations_count }
    };
    return rotated;
  }

  // Right Right Case
  if (balance < -1 && node.right && value > node.right.value) {
    yield {
      type: 'rotation',
      tree: copyTree(node),
      highlightNodes: [node.value],
      message: `RR Case: Left rotating at ${node.value}`,
      metrics: { operations: operations_count }
    };
    const rotated = rotateLeft(node);
    yield {
      type: 'rotated',
      tree: copyTree(rotated),
      highlightNodes: [rotated.value],
      message: `Left rotation completed`,
      metrics: { operations: operations_count }
    };
    return rotated;
  }

  // Left Right Case
  if (balance > 1 && node.left && value > node.left.value) {
    yield {
      type: 'rotation',
      tree: copyTree(node),
      highlightNodes: [node.value],
      message: `LR Case: Left rotating at ${node.left.value}, then right at ${node.value}`,
      metrics: { operations: operations_count }
    };
    node.left = rotateLeft(node.left);
    const rotated = rotateRight(node);
    yield {
      type: 'rotated',
      tree: copyTree(rotated),
      highlightNodes: [rotated.value],
      message: `LR rotation completed`,
      metrics: { operations: operations_count }
    };
    return rotated;
  }

  // Right Left Case
  if (balance < -1 && node.right && value < node.right.value) {
    yield {
      type: 'rotation',
      tree: copyTree(node),
      highlightNodes: [node.value],
      message: `RL Case: Right rotating at ${node.right.value}, then left at ${node.value}`,
      metrics: { operations: operations_count }
    };
    node.right = rotateRight(node.right);
    const rotated = rotateLeft(node);
    yield {
      type: 'rotated',
      tree: copyTree(rotated),
      highlightNodes: [rotated.value],
      message: `RL rotation completed`,
      metrics: { operations: operations_count }
    };
    return rotated;
  }

  return node;
}
