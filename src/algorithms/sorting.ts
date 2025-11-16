import { AlgorithmStep, AlgorithmInfo } from '../types';

export const sortingAlgorithms: Record<string, AlgorithmInfo> = {
  bubbleSort: {
    name: 'Bubble Sort',
    category: 'sorting',
    type: 'bubbleSort',
    description: 'Compares adjacent elements and swaps them if they are in wrong order.',
    timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    code: `function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}`
  },
  quickSort: {
    name: 'Quick Sort',
    category: 'sorting',
    type: 'quickSort',
    description: 'Divides array into partitions and recursively sorts them.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
    spaceComplexity: 'O(log n)',
    code: `function quickSort(arr, low, high) {
  if (low < high) {
    const pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}`
  },
  mergeSort: {
    name: 'Merge Sort',
    category: 'sorting',
    type: 'mergeSort',
    description: 'Divides array into halves, sorts them and merges back.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    spaceComplexity: 'O(n)',
    code: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}`
  },
  heapSort: {
    name: 'Heap Sort',
    category: 'sorting',
    type: 'heapSort',
    description: 'Converts array to heap and repeatedly extracts maximum.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    spaceComplexity: 'O(1)',
    code: `function heapSort(arr) {
  buildMaxHeap(arr);
  for (let i = arr.length - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    heapify(arr, 0, i);
  }
}`
  },
  insertionSort: {
    name: 'Insertion Sort',
    category: 'sorting',
    type: 'insertionSort',
    description: 'Builds sorted array one element at a time.',
    timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    code: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i], j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}`
  }
};

export function* bubbleSort(arr: number[]): Generator<AlgorithmStep> {
  const array = [...arr];
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;
  let operations = 0;
  
  yield { type: 'init', values: array, message: 'Starting Bubble Sort', metrics: { comparisons, swaps, operations } };
  
  for (let i = 0; i < array.length; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      comparisons++;
      operations++;
      yield {
        type: 'compare',
        values: array,
        comparing: [j, j + 1],
        sorted,
        message: `Comparing ${array[j]} and ${array[j + 1]}`,
        metrics: { comparisons, swaps, operations }
      };
      
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swaps++;
        operations++;
        yield {
          type: 'swap',
          values: array,
          swapping: [j, j + 1],
          sorted,
          message: `Swapped ${array[j + 1]} and ${array[j]}`,
          metrics: { comparisons, swaps, operations }
        };
      }
    }
    sorted.push(array.length - i - 1);
  }
  
  yield { type: 'done', values: array, sorted: Array.from({ length: array.length }, (_, i) => i), message: 'Sorting complete!', metrics: { comparisons, swaps, operations } };
}

export function* quickSort(arr: number[]): Generator<AlgorithmStep> {
  const array = [...arr];
  yield { type: 'init', values: array, message: 'Starting Quick Sort' };
  
  const sorted: number[] = [];
  yield* quickSortHelper(array, 0, array.length - 1, sorted);
  
  yield { type: 'done', values: array, sorted: Array.from({ length: array.length }, (_, i) => i), message: 'Sorting complete!' };
}

function* quickSortHelper(arr: number[], low: number, high: number, sorted: number[]): Generator<AlgorithmStep> {
  if (low < high) {
    const pi = yield* partition(arr, low, high, sorted);
    yield* quickSortHelper(arr, low, pi - 1, sorted);
    yield* quickSortHelper(arr, pi + 1, high, sorted);
  } else if (low === high) {
    sorted.push(low);
  }
}

function* partition(arr: number[], low: number, high: number, sorted: number[]): Generator<AlgorithmStep, number> {
  const pivot = arr[high];
  let i = low - 1;
  
  yield { type: 'pivot', values: arr, highlights: [high], sorted, message: `Pivot: ${pivot}` };
  
  for (let j = low; j < high; j++) {
    yield { type: 'compare', values: arr, comparing: [j, high], sorted, message: `Comparing ${arr[j]} with pivot ${pivot}` };
    
    if (arr[j] < pivot) {
      i++;
      if (i !== j) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        yield { type: 'swap', values: arr, swapping: [i, j], sorted, message: `Swapped ${arr[j]} and ${arr[i]}` };
      }
    }
  }
  
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  sorted.push(i + 1);
  yield { type: 'swap', values: arr, swapping: [i + 1, high], sorted, message: `Placed pivot at position ${i + 1}` };
  
  return i + 1;
}

export function* mergeSort(arr: number[]): Generator<AlgorithmStep> {
  const array = [...arr];
  yield { type: 'init', values: array, message: 'Starting Merge Sort' };
  
  yield* mergeSortHelper(array, 0, array.length - 1);
  
  yield { type: 'done', values: array, sorted: Array.from({ length: array.length }, (_, i) => i), message: 'Sorting complete!' };
}

function* mergeSortHelper(arr: number[], left: number, right: number): Generator<AlgorithmStep> {
  if (left < right) {
    const mid = Math.floor((left + right) / 2);
    
    yield { type: 'divide', values: arr, highlights: Array.from({ length: right - left + 1 }, (_, i) => left + i), message: `Dividing range [${left}, ${right}]` };
    
    yield* mergeSortHelper(arr, left, mid);
    yield* mergeSortHelper(arr, mid + 1, right);
    yield* merge(arr, left, mid, right);
  }
}

function* merge(arr: number[], left: number, mid: number, right: number): Generator<AlgorithmStep> {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);
  
  let i = 0, j = 0, k = left;
  
  while (i < leftArr.length && j < rightArr.length) {
    yield { type: 'compare', values: arr, comparing: [left + i, mid + 1 + j], message: `Comparing ${leftArr[i]} and ${rightArr[j]}` };
    
    if (leftArr[i] <= rightArr[j]) {
      arr[k] = leftArr[i];
      i++;
    } else {
      arr[k] = rightArr[j];
      j++;
    }
    yield { type: 'merge', values: arr, highlights: [k], message: `Merged value ${arr[k]} at position ${k}` };
    k++;
  }
  
  while (i < leftArr.length) {
    arr[k] = leftArr[i];
    yield { type: 'merge', values: arr, highlights: [k], message: `Copying ${arr[k]}` };
    i++;
    k++;
  }
  
  while (j < rightArr.length) {
    arr[k] = rightArr[j];
    yield { type: 'merge', values: arr, highlights: [k], message: `Copying ${arr[k]}` };
    j++;
    k++;
  }
}

export function* insertionSort(arr: number[]): Generator<AlgorithmStep> {
  const array = [...arr];
  const sorted: number[] = [0];
  
  yield { type: 'init', values: array, sorted, message: 'Starting Insertion Sort' };
  
  for (let i = 1; i < array.length; i++) {
    const key = array[i];
    let j = i - 1;
    
    yield { type: 'select', values: array, highlights: [i], sorted, message: `Selecting ${key}` };
    
    while (j >= 0 && array[j] > key) {
      yield { type: 'compare', values: array, comparing: [j, i], sorted, message: `${array[j]} > ${key}, shifting` };
      array[j + 1] = array[j];
      yield { type: 'shift', values: array, highlights: [j + 1], sorted, message: `Shifted ${array[j + 1]}` };
      j--;
    }
    
    array[j + 1] = key;
    sorted.push(i);
    yield { type: 'insert', values: array, highlights: [j + 1], sorted, message: `Inserted ${key} at position ${j + 1}` };
  }
  
  yield { type: 'done', values: array, sorted: Array.from({ length: array.length }, (_, i) => i), message: 'Sorting complete!' };
}

export function* heapSort(arr: number[]): Generator<AlgorithmStep> {
  const array = [...arr];
  const n = array.length;
  
  yield { type: 'init', values: array, message: 'Starting Heap Sort' };
  
  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(array, n, i, []);
  }
  
  const sorted: number[] = [];
  
  // Extract elements from heap
  for (let i = n - 1; i > 0; i--) {
    yield { type: 'swap', values: array, swapping: [0, i], sorted, message: `Moving max ${array[0]} to end` };
    [array[0], array[i]] = [array[i], array[0]];
    sorted.push(i);
    
    yield* heapify(array, i, 0, sorted);
  }
  sorted.push(0);
  
  yield { type: 'done', values: array, sorted, message: 'Sorting complete!' };
}

function* heapify(arr: number[], n: number, i: number, sorted: number[]): Generator<AlgorithmStep> {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;
  
  if (left < n) {
    yield { type: 'compare', values: arr, comparing: [largest, left], sorted, message: `Comparing ${arr[largest]} and ${arr[left]}` };
    if (arr[left] > arr[largest]) {
      largest = left;
    }
  }
  
  if (right < n) {
    yield { type: 'compare', values: arr, comparing: [largest, right], sorted, message: `Comparing ${arr[largest]} and ${arr[right]}` };
    if (arr[right] > arr[largest]) {
      largest = right;
    }
  }
  
  if (largest !== i) {
    yield { type: 'swap', values: arr, swapping: [i, largest], sorted, message: `Swapping ${arr[i]} and ${arr[largest]}` };
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    yield* heapify(arr, n, largest, sorted);
  }
}