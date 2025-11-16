import { useState, useRef, useEffect } from 'react';
import { AlgorithmCategory, AlgorithmType } from './types';
import { AlgorithmSelector } from './components/AlgorithmSelector';
import { AlgorithmVisualizer } from './components/AlgorithmVisualizer';
import { CodeDisplay } from './components/CodeDisplay';
import { InputPanel } from './components/InputPanel';
import { useTheme } from './hooks/useTheme';
import { Button } from './components/ui/button';
import { Moon, Sun } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopyright } from '@fortawesome/free-solid-svg-icons';
import { sortingAlgorithms } from './algorithms/sorting';
import { pathfindingAlgorithms } from './algorithms/pathfinding';
import { treeAlgorithms } from './algorithms/trees';
import { hashTableAlgorithms } from './algorithms/hashTable';
import { linkedListAlgorithms } from './algorithms/linkedList';
import { stackQueueAlgorithms } from './algorithms/stackQueue';
import { advancedTreeAlgorithms } from './algorithms/advancedTrees';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [category, setCategory] = useState<AlgorithmCategory>('sorting');
  const [algorithm, setAlgorithmType] = useState<AlgorithmType>('bubbleSort');
  const [input, setInput] = useState<any>(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const visualizerRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<number>(0);

  useEffect(() => {
    if (hasGenerated && visualizerRef.current) {
      // Use requestAnimationFrame for better timing
      const scrollToVisualizer = () => {
        requestAnimationFrame(() => {
          if (visualizerRef.current) {
            const top = visualizerRef.current.offsetTop - 20;
            window.scrollTo({
              top: top,
              behavior: 'smooth'
            });
          }
        });
      };
      
      // Multiple attempts to ensure scroll happens
      setTimeout(scrollToVisualizer, 100);
      setTimeout(scrollToVisualizer, 300);
      setTimeout(scrollToVisualizer, 500);
    }
  }, [hasGenerated, input, scrollTriggerRef.current]);

  const handleCategoryChange = (newCategory: AlgorithmCategory) => {
    setCategory(newCategory);
    setHasGenerated(false);
    setInput(null);
    
    const defaults: Record<AlgorithmCategory, AlgorithmType> = {
      sorting: 'bubbleSort',
      pathfinding: 'dijkstra',
      tree: 'binarySearchTree',
      hashTable: 'hashTable',
      linkedList: 'singlyLinkedList',
      dataStructure: 'stack',
      graph: 'bubbleSort'
    };
    
    setAlgorithmType(defaults[newCategory]);
  };

  const handleGenerate = (data: any) => {
    setInput(data);
    setHasGenerated(true);
  };

  const handleReset = () => {
    setHasGenerated(false);
    setInput(null);
  };

  const getAlgorithmInfo = () => {
    const algorithmMap: Record<AlgorithmCategory, any> = {
      sorting: sortingAlgorithms,
      pathfinding: pathfindingAlgorithms,
      tree: algorithm === 'avlTree' ? advancedTreeAlgorithms : treeAlgorithms,
      hashTable: hashTableAlgorithms,
      linkedList: linkedListAlgorithms,
      dataStructure: stackQueueAlgorithms,
      graph: sortingAlgorithms
    };

    return algorithmMap[category]?.[algorithm] || sortingAlgorithms.bubbleSort;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Algorithm Visualizer</h1>
            <p className="text-sm text-muted-foreground">
              Interactive visualization of sorting, pathfinding, and tree algorithms
            </p>
          </div>
          <Button variant="outline" size="icon" onClick={toggleTheme}>
            {theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
          </Button>
        </div>
      </header>

      <main className="px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <div className="bg-card border rounded-lg p-6 space-y-6">
              <div>
                <h2 className="mb-4">Algorithm Selection</h2>
                <AlgorithmSelector
                  category={category}
                  algorithm={algorithm}
                  onCategoryChange={handleCategoryChange}
                  onAlgorithmChange={setAlgorithmType}
                />
              </div>

              <div className="border-t pt-6">
                <h2 className="mb-4">Input Configuration</h2>
                <InputPanel
                  algorithmType={algorithm}
                  onGenerate={handleGenerate}
                  theme={theme}
                />
              </div>
            </div>

            <CodeDisplay algorithmInfo={getAlgorithmInfo()} />
          </div>

          <div className="lg:col-span-2" ref={visualizerRef}>
            {hasGenerated && input ? (
              <AlgorithmVisualizer
                category={category}
                algorithm={algorithm}
                input={input}
                theme={theme}
                algorithmInfo={getAlgorithmInfo()}
                onReset={handleReset}
              />
            ) : (
              <div className="bg-card border rounded-lg p-12 text-center">
                <div className="max-w-md mx-auto space-y-4">
                  <div className="size-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="size-8 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </div>
                  <h3>Ready to Visualize</h3>
                  <p className="text-sm text-muted-foreground">
                    Select an algorithm and configure input data to begin visualization. 
                    Use the controls to play, pause, and step through the algorithm execution.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t mt-12">
        <div className="px-4 py-6 text-center text-sm text-muted-foreground">
          <p>
            Visualizing algorithms for better understanding.<br></br>
            <FontAwesomeIcon icon={faCopyright} className="inline text-sm mr-1 text-muted-foreground"/>Built by Mridul Srivastava.
          </p>
        </div>
      </footer>
    </div>
  );
}