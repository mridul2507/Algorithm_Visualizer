import { AlgorithmStep, AlgorithmInfo, HashBucket } from '../types';

export const hashTableAlgorithms: Record<string, AlgorithmInfo> = {
  hashTableLinearProbing: {
    name: 'Hash Table - Linear Probing',
    category: 'hashTable',
    type: 'hashTable',
    description: 'Hash table using linear probing for collision resolution.',
    timeComplexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n)' },
    spaceComplexity: 'O(n)',
    code: `function insert(key, value) {
  let index = hash(key);
  while (table[index] !== null) {
    index = (index + 1) % size;
  }
  table[index] = { key, value };
}`
  },
  hashTableChaining: {
    name: 'Hash Table - Separate Chaining',
    category: 'hashTable',
    type: 'hashTable',
    description: 'Hash table using separate chaining for collision resolution.',
    timeComplexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n)' },
    spaceComplexity: 'O(n)',
    code: `function insert(key, value) {
  const index = hash(key);
  if (!table[index]) {
    table[index] = [];
  }
  table[index].push({ key, value });
}`
  }
};

function hashFunction(key: string, tableSize: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % tableSize;
  }
  return hash;
}

export function* hashTableLinearProbing(
  operations: Array<{ type: 'insert' | 'search'; key: string; value?: any }>,
  tableSize: number = 10
): Generator<AlgorithmStep> {
  const table: HashBucket[] = Array.from({ length: tableSize }, (_, i) => ({
    index: i,
    keys: []
  }));

  let operations_count = 0;

  yield {
    type: 'init',
    hashTable: JSON.parse(JSON.stringify(table)),
    message: `Initialized hash table with size ${tableSize}`,
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    if (op.type === 'insert') {
      let index = hashFunction(op.key, tableSize);
      const originalIndex = index;
      operations_count++;

      yield {
        type: 'hash',
        hashTable: JSON.parse(JSON.stringify(table)),
        highlights: [index],
        message: `Hash(${op.key}) = ${index}`,
        metrics: { operations: operations_count }
      };

      // Linear probing
      let probeCount = 0;
      while (table[index].keys.length > 0 && table[index].keys[0].key !== op.key) {
        probeCount++;
        operations_count++;
        yield {
          type: 'collision',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `Collision at index ${index}, probing to ${(index + 1) % tableSize}`,
          metrics: { operations: operations_count }
        };
        index = (index + 1) % tableSize;

        if (index === originalIndex) {
          yield {
            type: 'error',
            hashTable: JSON.parse(JSON.stringify(table)),
            message: `Table is full! Cannot insert ${op.key}`,
            metrics: { operations: operations_count }
          };
          break;
        }
      }

      if (index !== originalIndex || table[index].keys.length === 0) {
        table[index].keys = [{ key: op.key, value: op.value }];
        operations_count++;
        yield {
          type: 'insert',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `Inserted ${op.key}:${op.value} at index ${index}${probeCount > 0 ? ` (after ${probeCount} probes)` : ''}`,
          metrics: { operations: operations_count }
        };
      }
    } else if (op.type === 'search') {
      let index = hashFunction(op.key, tableSize);
      const originalIndex = index;
      operations_count++;

      yield {
        type: 'hash',
        hashTable: JSON.parse(JSON.stringify(table)),
        highlights: [index],
        message: `Searching for ${op.key}, Hash(${op.key}) = ${index}`,
        metrics: { operations: operations_count }
      };

      let found = false;
      let probeCount = 0;
      while (table[index].keys.length > 0) {
        operations_count++;
        if (table[index].keys[0].key === op.key) {
          found = true;
          yield {
            type: 'found',
            hashTable: JSON.parse(JSON.stringify(table)),
            highlights: [index],
            message: `Found ${op.key} at index ${index}${probeCount > 0 ? ` (after ${probeCount} probes)` : ''}`,
            metrics: { operations: operations_count }
          };
          break;
        }
        probeCount++;
        index = (index + 1) % tableSize;
        
        yield {
          type: 'probing',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `Not found at ${(index - 1 + tableSize) % tableSize}, checking index ${index}`,
          metrics: { operations: operations_count }
        };

        if (index === originalIndex) break;
      }

      if (!found) {
        yield {
          type: 'not-found',
          hashTable: JSON.parse(JSON.stringify(table)),
          message: `${op.key} not found in table`,
          metrics: { operations: operations_count }
        };
      }
    }
  }

  yield {
    type: 'done',
    hashTable: JSON.parse(JSON.stringify(table)),
    message: 'All operations completed',
    metrics: { operations: operations_count }
  };
}

export function* hashTableChaining(
  operations: Array<{ type: 'insert' | 'search'; key: string; value?: any }>,
  tableSize: number = 10
): Generator<AlgorithmStep> {
  const table: HashBucket[] = Array.from({ length: tableSize }, (_, i) => ({
    index: i,
    keys: [],
    chain: []
  }));

  let operations_count = 0;

  yield {
    type: 'init',
    hashTable: JSON.parse(JSON.stringify(table)),
    message: `Initialized hash table with size ${tableSize} (separate chaining)`,
    metrics: { operations: operations_count }
  };

  for (const op of operations) {
    if (op.type === 'insert') {
      const index = hashFunction(op.key, tableSize);
      operations_count++;

      yield {
        type: 'hash',
        hashTable: JSON.parse(JSON.stringify(table)),
        highlights: [index],
        message: `Hash(${op.key}) = ${index}`,
        metrics: { operations: operations_count }
      };

      const existing = table[index].keys.findIndex(item => item.key === op.key);
      if (existing !== -1) {
        table[index].keys[existing].value = op.value;
        operations_count++;
        yield {
          type: 'update',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `Updated ${op.key}:${op.value} at index ${index} in chain`,
          metrics: { operations: operations_count }
        };
      } else {
        table[index].keys.push({ key: op.key, value: op.value });
        operations_count++;
        const chainLength = table[index].keys.length;
        yield {
          type: 'insert',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `Inserted ${op.key}:${op.value} at index ${index} (chain length: ${chainLength})`,
          metrics: { operations: operations_count }
        };
      }
    } else if (op.type === 'search') {
      const index = hashFunction(op.key, tableSize);
      operations_count++;

      yield {
        type: 'hash',
        hashTable: JSON.parse(JSON.stringify(table)),
        highlights: [index],
        message: `Searching for ${op.key}, Hash(${op.key}) = ${index}`,
        metrics: { operations: operations_count }
      };

      const found = table[index].keys.find(item => item.key === op.key);
      operations_count++;

      if (found) {
        yield {
          type: 'found',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `Found ${op.key}:${found.value} at index ${index} in chain`,
          metrics: { operations: operations_count }
        };
      } else {
        yield {
          type: 'not-found',
          hashTable: JSON.parse(JSON.stringify(table)),
          highlights: [index],
          message: `${op.key} not found at index ${index}`,
          metrics: { operations: operations_count }
        };
      }
    }
  }

  yield {
    type: 'done',
    hashTable: JSON.parse(JSON.stringify(table)),
    message: 'All operations completed',
    metrics: { operations: operations_count }
  };
}
