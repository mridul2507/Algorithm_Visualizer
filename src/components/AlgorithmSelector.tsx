import { AlgorithmCategory, AlgorithmType } from '../types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

interface Props {
  category: AlgorithmCategory;
  algorithm: AlgorithmType;
  onCategoryChange: (category: AlgorithmCategory) => void;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
}

const categories = [
  { value: 'sorting', label: 'Sorting Algorithms' },
  { value: 'pathfinding', label: 'Pathfinding Algorithms' },
  { value: 'tree', label: 'Tree Algorithms' },
  { value: 'hashTable', label: 'Hash Table' },
  { value: 'linkedList', label: 'Linked Lists' },
  { value: 'dataStructure', label: 'Stack & Queue' }
] as const;

const algorithms = {
  sorting: [
    { value: 'bubbleSort', label: 'Bubble Sort' },
    { value: 'quickSort', label: 'Quick Sort' },
    { value: 'mergeSort', label: 'Merge Sort' },
    { value: 'heapSort', label: 'Heap Sort' },
    { value: 'insertionSort', label: 'Insertion Sort' }
  ],
  pathfinding: [
    { value: 'dijkstra', label: "Dijkstra's Algorithm" },
    { value: 'aStar', label: 'A* Algorithm' },
    { value: 'bfs', label: 'Breadth-First Search' },
    { value: 'dfs', label: 'Depth-First Search' }
  ],
  tree: [
    { value: 'binarySearchTree', label: 'Binary Search Tree' },
    { value: 'avlTree', label: 'AVL Tree (Self-Balancing)' },
    { value: 'treeTraversal', label: 'Tree Traversal' }
  ],
  hashTable: [
    { value: 'hashTable', label: 'Hash Table (Linear Probing & Chaining)' }
  ],
  linkedList: [
    { value: 'singlyLinkedList', label: 'Singly Linked List' },
    { value: 'doublyLinkedList', label: 'Doubly Linked List' },
    { value: 'circularLinkedList', label: 'Circular Linked List' }
  ],
  dataStructure: [
    { value: 'stack', label: 'Stack (LIFO)' },
    { value: 'queue', label: 'Queue (FIFO)' }
  ],
  graph: []
} as Record<AlgorithmCategory, { value: AlgorithmType; label: string }[]>;

export function AlgorithmSelector({ category, algorithm, onCategoryChange, onAlgorithmChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={category} onValueChange={(val) => onCategoryChange(val as AlgorithmCategory)}>
          <SelectTrigger id="category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="algorithm">Algorithm</Label>
        <Select value={algorithm} onValueChange={(val) => onAlgorithmChange(val as AlgorithmType)}>
          <SelectTrigger id="algorithm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {algorithms[category].map((algo) => (
              <SelectItem key={algo.value} value={algo.value}>
                {algo.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
