import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Select } from './ui/select';
import { Badge } from './ui/badge';
import { Plus, Trash2, Play } from 'lucide-react';
import { AlgorithmType } from '../types';

interface InputPanelProps {
  algorithmType: AlgorithmType;
  onGenerate: (input: any) => void;
  theme: 'light' | 'dark';
}

export function InputPanel({ algorithmType, onGenerate, theme }: InputPanelProps) {
  const [arrayInput, setArrayInput] = useState('30,15,45,10,20,40,50');
  const [traversalOrder, setTraversalOrder] = useState<'inorder' | 'preorder' | 'postorder'>('inorder');
  const [hashOps, setHashOps] = useState<Array<{ type: 'insert' | 'search'; key: string; value: string }>>([
    { type: 'insert', key: 'apple', value: '5' },
    { type: 'insert', key: 'banana', value: '7' },
    { type: 'insert', key: 'cherry', value: '3' }
  ]);
  const [linkedListOps, setLinkedListOps] = useState<Array<{ type: string; value?: number }>>([
    { type: 'insertHead', value: 10 },
    { type: 'insertTail', value: 20 },
    { type: 'insertHead', value: 5 }
  ]);
  const [stackQueueOps, setStackQueueOps] = useState<Array<{ type: string; value?: number }>>([]);
  const [pendingValue, setPendingValue] = useState<string>('');

  // Reset stack/queue operations when switching between stack and queue
  useEffect(() => {
    if (algorithmType === 'stack' || algorithmType === 'queue') {
      setStackQueueOps([]);
      setPendingValue('');
    }
  }, [algorithmType]);

  const handleGenerate = () => {
    if (algorithmType === 'hashTable') {
      onGenerate({ operations: hashOps, method: 'chaining' });
    } else if (['singlyLinkedList', 'doublyLinkedList', 'circularLinkedList'].includes(algorithmType)) {
      onGenerate({ operations: linkedListOps });
    } else if (algorithmType === 'stack' || algorithmType === 'queue') {
      onGenerate({ operations: stackQueueOps });
    } else if (algorithmType === 'avlTree') {
      const numbers = arrayInput.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
      onGenerate({ values: numbers });
    } else if (['bubbleSort', 'quickSort', 'mergeSort', 'heapSort', 'insertionSort'].includes(algorithmType)) {
      // For sorting algorithms, pass array directly
      const numbers = arrayInput.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
      onGenerate(numbers);
    } else if (['dijkstra', 'aStar', 'bfs', 'dfs'].includes(algorithmType)) {
      // For pathfinding, pass grid dimensions
      onGenerate({ rows: 15, cols: 25 });
    } else if (algorithmType === 'binarySearchTree' || algorithmType === 'treeTraversal') {
      const numbers = arrayInput.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
      onGenerate({ values: numbers, traversalOrder });
    } else {
      const numbers = arrayInput.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
      onGenerate({ values: numbers });
    }
  };

  const addHashOp = () => {
    setHashOps([...hashOps, { type: 'insert', key: '', value: '' }]);
  };

  const removeHashOp = (index: number) => {
    setHashOps(hashOps.filter((_, i) => i !== index));
  };

  const updateHashOp = (index: number, field: string, value: any) => {
    const updated = [...hashOps];
    updated[index] = { ...updated[index], [field]: value };
    setHashOps(updated);
  };

  const addLinkedListOp = (type: string) => {
    const val = pendingValue ? parseInt(pendingValue) : Math.floor(Math.random() * 100);
    if (type === 'reverse') {
      setLinkedListOps([...linkedListOps, { type }]);
    } else {
      setLinkedListOps([...linkedListOps, { type, value: val }]);
    }
    setPendingValue('');
  };

  const removeLinkedListOp = (index: number) => {
    setLinkedListOps(linkedListOps.filter((_, i) => i !== index));
  };

  const updateLinkedListOp = (index: number, value: number) => {
    const updated = [...linkedListOps];
    updated[index].value = value;
    setLinkedListOps(updated);
  };

  const addStackQueueOp = (type: string) => {
    const isStack = algorithmType === 'stack';
    const valueTypes = isStack ? ['push'] : ['enqueue'];
    const val = pendingValue ? parseInt(pendingValue) : Math.floor(Math.random() * 100);
    
    if (valueTypes.includes(type)) {
      setStackQueueOps([...stackQueueOps, { type, value: val }]);
    } else {
      setStackQueueOps([...stackQueueOps, { type }]);
    }
    setPendingValue('');
  };

  const removeStackQueueOp = (index: number) => {
    setStackQueueOps(stackQueueOps.filter((_, i) => i !== index));
  };

  const updateStackQueueOp = (index: number, value: number) => {
    const updated = [...stackQueueOps];
    updated[index].value = value;
    setStackQueueOps(updated);
  };

  // Hash Table UI
  if (algorithmType === 'hashTable') {
    return (
      <Card className="p-4">
        <div className="space-y-4">
          <div>
            <Label>Hash Table Operations</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Add insert and search operations to visualize collision handling
            </p>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {hashOps.map((op, i) => (
              <div key={i} className="flex items-center gap-2 p-2 border rounded">
                <select
                  value={op.type}
                  onChange={(e) => updateHashOp(i, 'type', e.target.value)}
                  className="px-2 py-1 border rounded text-sm"
                >
                  <option value="insert">Insert</option>
                  <option value="search">Search</option>
                </select>

                <Input
                  placeholder="Key"
                  value={op.key}
                  onChange={(e) => updateHashOp(i, 'key', e.target.value)}
                  className="flex-1 h-8"
                />

                {op.type === 'insert' && (
                  <Input
                    placeholder="Value"
                    value={op.value}
                    onChange={(e) => updateHashOp(i, 'value', e.target.value)}
                    className="flex-1 h-8"
                  />
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeHashOp(i)}
                  className="h-8 w-8"
                >
                  <Trash2 className="size-3" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button onClick={addHashOp} variant="outline" size="sm" className="flex-1">
              <Plus className="size-4 mr-1" />
              Add Operation
            </Button>
            <Button onClick={handleGenerate} size="sm" className="flex-1">
              <Play className="size-4 mr-1" />
              Visualize
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Linked List UI
  if (['singlyLinkedList', 'doublyLinkedList', 'circularLinkedList'].includes(algorithmType)) {
    return (
      <Card className="p-4">
        <div className="space-y-4">
          <div>
            <Label>Linked List Operations</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Build your linked list with various operations
            </p>
          </div>

          {/* Value input */}
          <div>
            <Label htmlFor="ll-value">Value for Insert Operation</Label>
            <Input
              id="ll-value"
              type="number"
              value={pendingValue}
              onChange={(e) => setPendingValue(e.target.value)}
              placeholder="Enter value (or leave blank for random)"
              className="mt-1"
            />
          </div>

          {/* Operations list */}
          <div className="space-y-2 max-h-48 overflow-y-auto border rounded p-2">
            {linkedListOps.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                No operations yet. Add some operations below.
              </p>
            ) : (
              linkedListOps.map((op, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-secondary/20 rounded">
                  <span className="text-xs text-muted-foreground w-6">{i + 1}.</span>
                  <Badge variant="outline" className="min-w-24">
                    {op.type}
                  </Badge>
                  {op.value !== undefined && (
                    <Input
                      type="number"
                      value={op.value}
                      onChange={(e) => updateLinkedListOp(i, parseInt(e.target.value) || 0)}
                      className="w-20 h-7 text-sm"
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLinkedListOp(i)}
                    className="h-7 w-7 ml-auto"
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => addLinkedListOp('insertHead')} variant="outline" size="sm">
              Insert Head
            </Button>
            <Button onClick={() => addLinkedListOp('insertTail')} variant="outline" size="sm">
              Insert Tail
            </Button>
            <Button onClick={() => addLinkedListOp('delete')} variant="outline" size="sm">
              Delete Node
            </Button>
            <Button onClick={() => addLinkedListOp('reverse')} variant="outline" size="sm">
              Reverse List
            </Button>
          </div>

          <Button onClick={handleGenerate} size="sm" className="w-full">
            <Play className="size-4 mr-1" />
            Visualize ({linkedListOps.length} operations)
          </Button>
        </div>
      </Card>
    );
  }

  // Stack/Queue UI
  if (algorithmType === 'stack' || algorithmType === 'queue') {
    const isStack = algorithmType === 'stack';
    
    return (
      <Card className="p-4">
        <div className="space-y-4">
          <div>
            <Label>{isStack ? 'Stack' : 'Queue'} Operations</Label>
            <p className="text-xs text-muted-foreground mb-3">
              {isStack ? 'LIFO: Last In, First Out' : 'FIFO: First In, First Out'}
            </p>
          </div>

          {/* Value input */}
          <div>
            <Label htmlFor="sq-value">Value for {isStack ? 'Push' : 'Enqueue'} Operation</Label>
            <Input
              id="sq-value"
              type="number"
              value={pendingValue}
              onChange={(e) => setPendingValue(e.target.value)}
              placeholder="Enter value (or leave blank for random)"
              className="mt-1"
            />
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto border rounded p-2">
            {stackQueueOps.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                No operations yet. Add operations below.
              </p>
            ) : (
              stackQueueOps.map((op, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-secondary/20 rounded">
                  <span className="text-xs text-muted-foreground w-6">{i + 1}.</span>
                  <Badge variant="outline" className="min-w-20 capitalize">
                    {op.type}
                  </Badge>
                  {op.value !== undefined && (
                    <Input
                      type="number"
                      value={op.value}
                      onChange={(e) => updateStackQueueOp(i, parseInt(e.target.value) || 0)}
                      className="w-20 h-7 text-sm"
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeStackQueueOp(i)}
                    className="h-7 w-7 ml-auto"
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={() => addStackQueueOp(isStack ? 'push' : 'enqueue')}
              variant="outline"
              size="sm"
            >
              {isStack ? 'Push' : 'Enqueue'}
            </Button>
            <Button
              onClick={() => addStackQueueOp(isStack ? 'pop' : 'dequeue')}
              variant="outline"
              size="sm"
            >
              {isStack ? 'Pop' : 'Dequeue'}
            </Button>
          </div>

          <Button onClick={handleGenerate} size="sm" className="w-full">
            <Play className="size-4 mr-1" />
            Visualize
          </Button>
        </div>
      </Card>
    );
  }

  // AVL Tree / Default array input
  return (
    <Card className="p-4">
      <div className="space-y-4">
        <div>
          <Label htmlFor="array-input">Input Values (comma-separated)</Label>
          <p className="text-xs text-muted-foreground">
            Enter numbers separated by commas
          </p>
        </div>

        <Input
          id="array-input"
          value={arrayInput}
          onChange={(e) => setArrayInput(e.target.value)}
          placeholder="e.g., 30,15,45,10,20"
        />

        {algorithmType === 'treeTraversal' && (
          <div className="space-y-2">
            <Label htmlFor="traversal-order">Traversal Order</Label>
            <select
              id="traversal-order"
              value={traversalOrder}
              onChange={(e) => setTraversalOrder(e.target.value as 'inorder' | 'preorder' | 'postorder')}
              className="w-full px-3 py-2 border rounded-md bg-background"
            >
              <option value="inorder">In-Order (Left → Root → Right)</option>
              <option value="preorder">Pre-Order (Root → Left → Right)</option>
              <option value="postorder">Post-Order (Left → Right → Root)</option>
            </select>
          </div>
        )}

        <Button onClick={handleGenerate} size="sm" className="w-full">
          <Play className="size-4 mr-1" />
          Generate & Visualize
        </Button>
      </div>
    </Card>
  );
}