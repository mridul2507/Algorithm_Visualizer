import { AlgorithmStep, AlgorithmInfo, LinkedListNode } from '../types';

export const linkedListAlgorithms: Record<string, AlgorithmInfo> = {
  singlyLinkedList: {
    name: 'Singly Linked List',
    category: 'linkedList',
    type: 'singlyLinkedList',
    description: 'Linear data structure with nodes containing data and next pointer.',
    timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
    spaceComplexity: 'O(n)',
    code: `class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}`
  },
  doublyLinkedList: {
    name: 'Doubly Linked List',
    category: 'linkedList',
    type: 'doublyLinkedList',
    description: 'Nodes contain data, next and previous pointers.',
    timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
    spaceComplexity: 'O(n)',
    code: `class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
    this.prev = null;
  }
}`
  },
  circularLinkedList: {
    name: 'Circular Linked List',
    category: 'linkedList',
    type: 'circularLinkedList',
    description: 'Last node points back to the first node.',
    timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
    spaceComplexity: 'O(n)',
    code: `class Node {
  constructor(value) {
    this.value = value;
    this.next = null; // last.next = head
  }
}`
  }
};

export function* singlyLinkedList(
  operations: Array<{ type: string; value?: number; index?: number }>
): Generator<AlgorithmStep> {
  const nodes: LinkedListNode[] = [];
  let operations_count = 0;

  yield {
    type: 'init',
    linkedList: [],
    message: 'Initialized empty singly linked list',
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    operations_count++;

    if (op.type === 'insertHead') {
      const newNode: LinkedListNode = { value: op.value!, next: nodes.length > 0 ? 1 : null };
      
      yield {
        type: 'highlight',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [],
        message: `Inserting ${op.value} at head`,
        metrics: { operations: operations_count }
      };

      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].next !== null) {
          nodes[i].next = nodes[i].next + 1;
        }
      }

      nodes.unshift(newNode);
      operations_count++;

      yield {
        type: 'insert',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [0],
        message: `Inserted ${op.value} at head, updated head pointer`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'insertTail') {
      if (nodes.length === 0) {
        nodes.push({ value: op.value!, next: null });
      } else {
        const lastIndex = nodes.length - 1;
        
        yield {
          type: 'traverse',
          linkedList: JSON.parse(JSON.stringify(nodes)),
          highlights: [lastIndex],
          message: `Traversing to tail (node ${lastIndex})`,
          metrics: { operations: operations_count }
        };

        nodes[lastIndex].next = nodes.length;
        nodes.push({ value: op.value!, next: null });
        operations_count++;
      }

      yield {
        type: 'insert',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [nodes.length - 1],
        message: `Inserted ${op.value} at tail`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'delete' && op.value !== undefined) {
      const index = nodes.findIndex(n => n.value === op.value);
      
      if (index === -1) {
        yield {
          type: 'not-found',
          linkedList: JSON.parse(JSON.stringify(nodes)),
          message: `Value ${op.value} not found`,
          metrics: { operations: operations_count }
        };
        continue;
      }

      yield {
        type: 'highlight',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [index],
        message: `Found node with value ${op.value} at index ${index}`,
        metrics: { operations: operations_count }
      };

      if (index === 0) {
        nodes.shift();
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].next !== null && nodes[i].next > 0) {
            nodes[i].next = nodes[i].next - 1;
          }
        }
      } else {
        const prevNode = nodes[index - 1];
        prevNode.next = nodes[index].next !== null ? nodes[index].next - 1 : null;
        nodes.splice(index, 1);
        
        for (let i = index; i < nodes.length; i++) {
          if (nodes[i].next !== null && nodes[i].next > index) {
            nodes[i].next = nodes[i].next - 1;
          }
        }
      }
      operations_count++;

      yield {
        type: 'delete',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        message: `Deleted node with value ${op.value}`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'reverse') {
      yield {
        type: 'start-reverse',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        message: 'Starting reversal',
        metrics: { operations: operations_count }
      };

      if (nodes.length > 1) {
        const reversed: LinkedListNode[] = [];
        
        for (let i = nodes.length - 1; i >= 0; i--) {
          operations_count++;
          const newNode: LinkedListNode = {
            value: nodes[i].value,
            next: reversed.length > 0 ? reversed.length - 1 : null
          };
          reversed.push(newNode);

          yield {
            type: 'reversing',
            linkedList: JSON.parse(JSON.stringify(reversed)),
            highlights: [reversed.length - 1],
            message: `Processing node ${nodes[i].value}, updating pointers`,
            metrics: { operations: operations_count }
          };
        }

        nodes.length = 0;
        nodes.push(...reversed.reverse());
        
        for (let i = 0; i < nodes.length - 1; i++) {
          nodes[i].next = i + 1;
        }
        nodes[nodes.length - 1].next = null;
      }

      yield {
        type: 'reversed',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        message: 'List reversed successfully',
        metrics: { operations: operations_count }
      };
    }
  }

  yield {
    type: 'done',
    linkedList: JSON.parse(JSON.stringify(nodes)),
    message: 'All operations completed',
    metrics: { operations: operations_count }
  };
}

export function* doublyLinkedList(
  operations: Array<{ type: string; value?: number; index?: number }>
): Generator<AlgorithmStep> {
  const nodes: LinkedListNode[] = [];
  let operations_count = 0;

  yield {
    type: 'init',
    linkedList: [],
    message: 'Initialized empty doubly linked list',
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    operations_count++;

    if (op.type === 'insertHead') {
      const newNode: LinkedListNode = {
        value: op.value!,
        next: nodes.length > 0 ? 1 : null,
        prev: null
      };

      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].next !== null) nodes[i].next = (nodes[i].next as number) + 1;
        if (nodes[i].prev !== null) nodes[i].prev = (nodes[i].prev as number) + 1;
      }

      nodes.unshift(newNode);
      if (nodes.length > 1) {
        nodes[1].prev = 0;
      }

      yield {
        type: 'insert',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [0],
        message: `Inserted ${op.value} at head, updated next/prev pointers`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'insertTail') {
      const lastIndex = nodes.length;
      const newNode: LinkedListNode = {
        value: op.value!,
        next: null,
        prev: nodes.length > 0 ? lastIndex - 1 : null
      };

      if (nodes.length > 0) {
        nodes[lastIndex - 1].next = lastIndex;
      }

      nodes.push(newNode);

      yield {
        type: 'insert',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [nodes.length - 1],
        message: `Inserted ${op.value} at tail, updated next/prev pointers`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'delete' && op.value !== undefined) {
      const index = nodes.findIndex(n => n.value === op.value);
      
      if (index === -1) {
        yield {
          type: 'not-found',
          linkedList: JSON.parse(JSON.stringify(nodes)),
          message: `Value ${op.value} not found`,
          metrics: { operations: operations_count }
        };
        continue;
      }

      if (index > 0) {
        nodes[index - 1].next = nodes[index].next !== null ? (nodes[index].next as number) - 1 : null;
      }
      if (nodes[index].next !== null) {
        nodes[nodes[index].next as number].prev = nodes[index].prev !== null ? (nodes[index].prev as number) : null;
      }

      nodes.splice(index, 1);
      
      for (let i = index; i < nodes.length; i++) {
        if (nodes[i].next !== null) nodes[i].next = (nodes[i].next as number) - 1;
        if (nodes[i].prev !== null && nodes[i].prev as number >= index) {
          nodes[i].prev = (nodes[i].prev as number) - 1;
        }
      }

      yield {
        type: 'delete',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        message: `Deleted node ${op.value}, updated next/prev pointers`,
        metrics: { operations: operations_count }
      };
    }
  }

  yield {
    type: 'done',
    linkedList: JSON.parse(JSON.stringify(nodes)),
    message: 'All operations completed',
    metrics: { operations: operations_count }
  };
}

export function* circularLinkedList(
  operations: Array<{ type: string; value?: number }>
): Generator<AlgorithmStep> {
  const nodes: LinkedListNode[] = [];
  let operations_count = 0;

  yield {
    type: 'init',
    linkedList: [],
    message: 'Initialized empty circular linked list',
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    operations_count++;

    if (op.type === 'insertHead') {
      const newNode: LinkedListNode = {
        value: op.value!,
        next: nodes.length > 0 ? 1 : 0
      };

      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].next !== null) {
          nodes[i].next = (nodes[i].next as number) + 1;
        }
      }

      nodes.unshift(newNode);
      
      if (nodes.length > 1) {
        nodes[nodes.length - 1].next = 0;
      }

      yield {
        type: 'insert',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [0],
        message: `Inserted ${op.value} at head, tail points to head (circular)`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'insertTail') {
      const lastIndex = nodes.length;
      const newNode: LinkedListNode = {
        value: op.value!,
        next: 0
      };

      if (nodes.length > 0) {
        nodes[lastIndex - 1].next = lastIndex;
      }

      nodes.push(newNode);

      yield {
        type: 'insert',
        linkedList: JSON.parse(JSON.stringify(nodes)),
        highlights: [nodes.length - 1],
        message: `Inserted ${op.value} at tail, points back to head (circular)`,
        metrics: { operations: operations_count }
      };
    }
  }

  yield {
    type: 'done',
    linkedList: JSON.parse(JSON.stringify(nodes)),
    message: 'All operations completed',
    metrics: { operations: operations_count }
  };
}