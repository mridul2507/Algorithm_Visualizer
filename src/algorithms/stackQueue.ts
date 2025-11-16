import { AlgorithmStep, AlgorithmInfo } from '../types';

export const stackQueueAlgorithms: Record<string, AlgorithmInfo> = {
  stack: {
    name: 'Stack (LIFO)',
    category: 'dataStructure',
    type: 'stack',
    description: 'Last-In-First-Out data structure with push and pop operations.',
    timeComplexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)' },
    spaceComplexity: 'O(n)',
    code: `class Stack {
  push(value) { this.items.push(value); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
}`
  },
  queue: {
    name: 'Queue (FIFO)',
    category: 'dataStructure',
    type: 'queue',
    description: 'First-In-First-Out data structure with enqueue and dequeue operations.',
    timeComplexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)' },
    spaceComplexity: 'O(n)',
    code: `class Queue {
  enqueue(value) { this.items.push(value); }
  dequeue() { return this.items.shift(); }
  peek() { return this.items[0]; }
}`
  }
};

export function* stackOperations(
  operations: Array<{ type: 'push' | 'pop'; value?: number }>
): Generator<AlgorithmStep> {
  const stack: number[] = [];
  let operations_count = 0;

  yield {
    type: 'init',
    stack: [],
    message: 'Initialized empty stack (LIFO)',
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    operations_count++;

    if (op.type === 'push') {
      yield {
        type: 'pushing',
        stack: [...stack],
        highlights: [stack.length],
        message: `Pushing ${op.value} onto stack...`,
        metrics: { operations: operations_count }
      };

      stack.push(op.value!);
      operations_count++;

      yield {
        type: 'push',
        stack: [...stack],
        highlights: [stack.length - 1],
        message: `Pushed ${op.value}. Stack size: ${stack.length}`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'pop') {
      if (stack.length === 0) {
        yield {
          type: 'error',
          stack: [...stack],
          message: 'Cannot pop from empty stack',
          metrics: { operations: operations_count }
        };
        continue;
      }

      const value = stack[stack.length - 1];
      
      yield {
        type: 'popping',
        stack: [...stack],
        highlights: [stack.length - 1],
        message: `Popping ${value} from stack...`,
        metrics: { operations: operations_count }
      };

      stack.pop();
      operations_count++;

      yield {
        type: 'pop',
        stack: [...stack],
        message: `Popped ${value}. Stack size: ${stack.length}`,
        metrics: { operations: operations_count }
      };
    }
  }

  yield {
    type: 'done',
    stack: [...stack],
    message: `All operations completed. Final stack size: ${stack.length}`,
    metrics: { operations: operations_count }
  };
}

export function* queueOperations(
  operations: Array<{ type: 'enqueue' | 'dequeue'; value?: number }>
): Generator<AlgorithmStep> {
  const queue: number[] = [];
  let operations_count = 0;

  yield {
    type: 'init',
    queue: [],
    message: 'Initialized empty queue (FIFO)',
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    operations_count++;

    if (op.type === 'enqueue') {
      yield {
        type: 'enqueueing',
        queue: [...queue],
        highlights: [queue.length],
        message: `Enqueueing ${op.value}...`,
        metrics: { operations: operations_count }
      };

      queue.push(op.value!);
      operations_count++;

      yield {
        type: 'enqueue',
        queue: [...queue],
        highlights: [queue.length - 1],
        message: `Enqueued ${op.value}. Queue size: ${queue.length}`,
        metrics: { operations: operations_count }
      };
    } else if (op.type === 'dequeue') {
      if (queue.length === 0) {
        yield {
          type: 'error',
          queue: [...queue],
          message: 'Cannot dequeue from empty queue',
          metrics: { operations: operations_count }
        };
        continue;
      }

      const value = queue[0];
      
      yield {
        type: 'dequeueing',
        queue: [...queue],
        highlights: [0],
        message: `Dequeueing ${value} from queue...`,
        metrics: { operations: operations_count }
      };

      queue.shift();
      operations_count++;

      yield {
        type: 'dequeue',
        queue: [...queue],
        message: `Dequeued ${value}. Queue size: ${queue.length}`,
        metrics: { operations: operations_count }
      };
    }
  }

  yield {
    type: 'done',
    queue: [...queue],
    message: `All operations completed. Final queue size: ${queue.length}`,
    metrics: { operations: operations_count }
  };
}
