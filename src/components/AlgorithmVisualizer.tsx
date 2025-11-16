import { useState, useEffect, useCallback, useRef } from 'react';
import { AlgorithmCategory, AlgorithmType, AlgorithmStep, AlgorithmInfo } from '../types';
import { SortingVisualizer } from './visualizers/SortingVisualizer';
import { PathfindingVisualizer } from './visualizers/PathfindingVisualizer';
import { TreeVisualizer } from './visualizers/TreeVisualizer';
import { HashTableVisualizer } from './visualizers/HashTableVisualizer';
import { LinkedListVisualizer } from './visualizers/LinkedListVisualizer';
import { StackQueueVisualizer } from './visualizers/StackQueueVisualizer';
import { ControlPanel } from './ControlPanel';
import { StatisticsPanel } from './StatisticsPanel';
import { Card } from './ui/card';
import * as sortingAlgos from '../algorithms/sorting';
import * as pathfindingAlgos from '../algorithms/pathfinding';
import * as treeAlgos from '../algorithms/trees';
import * as hashTableAlgos from '../algorithms/hashTable';
import * as linkedListAlgos from '../algorithms/linkedList';
import * as stackQueueAlgos from '../algorithms/stackQueue';
import * as advancedTreeAlgos from '../algorithms/advancedTrees';

interface AlgorithmVisualizerProps {
  category: AlgorithmCategory;
  algorithm: AlgorithmType;
  input: any;
  theme: 'light' | 'dark';
  algorithmInfo: AlgorithmInfo;
  onReset: () => void;
}

export function AlgorithmVisualizer({
  category,
  algorithm,
  input,
  theme,
  algorithmInfo,
  onReset
}: AlgorithmVisualizerProps) {
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [grid, setGrid] = useState<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const controlPanelRef = useRef<HTMLDivElement>(null);
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    generateSteps();
    hasScrolledRef.current = false;
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [category, algorithm, input]);

  useEffect(() => {
    if (steps.length > 0 && controlPanelRef.current && !hasScrolledRef.current) {
      hasScrolledRef.current = true;
      
      const scrollToControl = () => {
        requestAnimationFrame(() => {
          if (controlPanelRef.current) {
            const element = controlPanelRef.current;
            const top = element.offsetTop - 20;
            window.scrollTo({
              top: top,
              behavior: 'smooth'
            });
          }
        });
      };

      // Multiple attempts with increasing delays to ensure scroll
      setTimeout(scrollToControl, 200);
      setTimeout(scrollToControl, 400);
      setTimeout(scrollToControl, 600);
    }
  }, [steps]);

  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      timerRef.current = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, speed);
    } else if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStep, steps.length, speed]);

  const generateSteps = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
    const newSteps: AlgorithmStep[] = [];

    try {
      let generator: Generator<AlgorithmStep> | null = null;

      // Sorting algorithms
      if (category === 'sorting' && Array.isArray(input)) {
        switch (algorithm) {
          case 'bubbleSort': generator = sortingAlgos.bubbleSort(input); break;
          case 'quickSort': generator = sortingAlgos.quickSort(input); break;
          case 'mergeSort': generator = sortingAlgos.mergeSort(input); break;
          case 'heapSort': generator = sortingAlgos.heapSort(input); break;
          case 'insertionSort': generator = sortingAlgos.insertionSort(input); break;
          default: generator = sortingAlgos.bubbleSort(input);
        }
      } 
      // Pathfinding algorithms
      else if (category === 'pathfinding') {
        const newGrid = pathfindingAlgos.createGrid(input.rows, input.cols);
        setGrid(newGrid);

        switch (algorithm) {
          case 'dijkstra': generator = pathfindingAlgos.dijkstra(newGrid); break;
          case 'aStar': generator = pathfindingAlgos.aStar(newGrid); break;
          case 'bfs': generator = pathfindingAlgos.bfs(newGrid); break;
          case 'dfs': generator = pathfindingAlgos.dfs(newGrid); break;
          default: generator = pathfindingAlgos.dijkstra(newGrid);
        }
      } 
      // Tree algorithms
      else if (category === 'tree') {
        const values = input.values || input;
        
        if (algorithm === 'avlTree' && Array.isArray(values)) {
          generator = advancedTreeAlgos.avlTreeInsert(values);
        } else if (algorithm === 'binarySearchTree' && Array.isArray(values)) {
          generator = treeAlgos.buildBST(values);
        } else if (algorithm === 'treeTraversal') {
          // Build tree first
          const buildGen = treeAlgos.buildBST(Array.isArray(values) ? values : input);
          let tree = null;
          for (const step of buildGen) {
            if (step.tree) tree = step.tree;
          }
          
          // Then traverse
          const traversalType = input.traversalOrder || 'inorder';
          switch (traversalType) {
            case 'preorder': generator = treeAlgos.preorderTraversal(tree); break;
            case 'postorder': generator = treeAlgos.postorderTraversal(tree); break;
            case 'levelorder': generator = treeAlgos.levelOrderTraversal(tree); break;
            default: generator = treeAlgos.inorderTraversal(tree);
          }
        } else {
          generator = treeAlgos.buildBST(Array.isArray(values) ? values : [10, 5, 15]);
        }
      } 
      // Hash Table
      else if (category === 'hashTable') {
        const method = input.method || 'chaining';
        if (method === 'chaining') {
          generator = hashTableAlgos.hashTableChaining(input.operations || [], 10);
        } else {
          generator = hashTableAlgos.hashTableLinearProbing(input.operations || [], 10);
        }
      } 
      // Linked List
      else if (category === 'linkedList') {
        switch (algorithm) {
          case 'singlyLinkedList': generator = linkedListAlgos.singlyLinkedList(input.operations || []); break;
          case 'doublyLinkedList': generator = linkedListAlgos.doublyLinkedList(input.operations || []); break;
          case 'circularLinkedList': generator = linkedListAlgos.circularLinkedList(input.operations || []); break;
          default: generator = linkedListAlgos.singlyLinkedList(input.operations || []);
        }
      } 
      // Stack and Queue
      else if (category === 'dataStructure') {
        if (algorithm === 'stack') {
          generator = stackQueueAlgos.stackOperations(input.operations || []);
        } else if (algorithm === 'queue') {
          generator = stackQueueAlgos.queueOperations(input.operations || []);
        }
      }

      // Collect all steps
      if (generator) {
        for (const step of generator) {
          newSteps.push(step);
        }
      }

      setSteps(newSteps);
    } catch (error) {
      console.error('Error generating steps:', error);
      setSteps([]);
    }
  }, [category, algorithm, input]);

  const handlePlay = () => setIsPlaying(true);
  const handlePause = () => setIsPlaying(false);
  const handleStepForward = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };
  const handleStepBackward = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };
  const handleResetLocal = () => {
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handleCellClick = (row: number, col: number) => {
    if (!grid || isPlaying) return;
    
    const newGrid = grid.map((r: any[]) => r.map((cell: any) => ({ ...cell })));
    newGrid[row][col].isWall = !newGrid[row][col].isWall;
    setGrid(newGrid);
    
    // Regenerate steps with new grid
    const newSteps: AlgorithmStep[] = [];
    let generator;
    
    switch (algorithm) {
      case 'dijkstra':
        generator = pathfindingAlgos.dijkstra(newGrid);
        break;
      case 'aStar':
        generator = pathfindingAlgos.aStar(newGrid);
        break;
      case 'bfs':
        generator = pathfindingAlgos.bfs(newGrid);
        break;
      case 'dfs':
        generator = pathfindingAlgos.dfs(newGrid);
        break;
      default:
        generator = pathfindingAlgos.dijkstra(newGrid);
    }
    
    for (const step of generator) {
      newSteps.push(step);
    }
    
    setSteps(newSteps);
    setCurrentStep(0);
  };

  if (steps.length === 0) {
    return (
      <Card className="p-8 text-center text-muted-foreground">
        No visualization available. Please generate input data.
      </Card>
    );
  }

  const currentStepData = steps[currentStep];
  const width = 800;
  const height = 500;

  return (
    <div className="space-y-4">
      <div ref={controlPanelRef}>
        <Card className="p-4">
          <ControlPanel
            isPlaying={isPlaying}
            currentStep={currentStep}
            totalSteps={steps.length}
            speed={speed}
            onPlay={handlePlay}
            onPause={handlePause}
            onStepForward={handleStepForward}
            onStepBackward={handleStepBackward}
            onReset={handleResetLocal}
            onSpeedChange={setSpeed}
          />
        </Card>
      </div>

      <Card className="p-4 flex items-center justify-center overflow-auto">
        {category === 'sorting' && (
          <SortingVisualizer step={currentStepData} width={width} height={height} theme={theme} />
        )}
        {category === 'pathfinding' && (
          <PathfindingVisualizer
            step={currentStepData}
            width={width}
            height={height}
            theme={theme}
            onCellClick={handleCellClick}
          />
        )}
        {category === 'tree' && (
          <TreeVisualizer step={currentStepData} width={width} height={height} theme={theme} />
        )}
        {category === 'hashTable' && (
          <HashTableVisualizer step={currentStepData} width={width} height={height} theme={theme} />
        )}
        {category === 'linkedList' && (
          <LinkedListVisualizer step={currentStepData} width={width} height={height} theme={theme} />
        )}
        {category === 'dataStructure' && (
          <StackQueueVisualizer 
            step={currentStepData} 
            width={width} 
            height={height} 
            theme={theme}
            type={algorithm === 'queue' ? 'queue' : 'stack'}
          />
        )}
      </Card>

      <Card className="p-4">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">{currentStepData.message}</p>
        </div>
      </Card>

      <StatisticsPanel
        steps={steps}
        currentStep={currentStep}
        theme={theme}
        category={category}
      />
    </div>
  );
}