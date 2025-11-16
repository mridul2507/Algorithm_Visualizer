import { AlgorithmStep, AlgorithmInfo, GridCell } from '../types';

export const pathfindingAlgorithms: Record<string, AlgorithmInfo> = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    category: 'pathfinding',
    type: 'dijkstra',
    description: 'Finds shortest path using distance-based exploration.',
    timeComplexity: { best: 'O((V+E) log V)', average: 'O((V+E) log V)', worst: 'O((V+E) log V)' },
    spaceComplexity: 'O(V)',
    code: `function dijkstra(grid, start, end) {
  const distances = new Map();
  const pq = new PriorityQueue();
  pq.enqueue(start, 0);
  distances.set(start, 0);
  
  while (!pq.isEmpty()) {
    const current = pq.dequeue();
    if (current === end) return;
    
    for (const neighbor of getNeighbors(current)) {
      const newDist = distances.get(current) + 1;
      if (newDist < distances.get(neighbor)) {
        distances.set(neighbor, newDist);
        pq.enqueue(neighbor, newDist);
      }
    }
  }
}`
  },
  aStar: {
    name: 'A* Algorithm',
    category: 'pathfinding',
    type: 'aStar',
    description: 'Optimized pathfinding using heuristic (Manhattan distance).',
    timeComplexity: { best: 'O(E)', average: 'O(E)', worst: 'O(b^d)' },
    spaceComplexity: 'O(V)',
    code: `function aStar(grid, start, end) {
  const openSet = [start];
  const gScore = new Map([[start, 0]]);
  const fScore = new Map([[start, heuristic(start, end)]]);
  
  while (openSet.length > 0) {
    const current = getLowestF(openSet, fScore);
    if (current === end) return;
    
    for (const neighbor of getNeighbors(current)) {
      const tentativeG = gScore.get(current) + 1;
      if (tentativeG < gScore.get(neighbor)) {
        gScore.set(neighbor, tentativeG);
        fScore.set(neighbor, tentativeG + heuristic(neighbor, end));
        openSet.push(neighbor);
      }
    }
  }
}`
  },
  bfs: {
    name: 'Breadth-First Search',
    category: 'pathfinding',
    type: 'bfs',
    description: 'Explores all neighbors level by level.',
    timeComplexity: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
    spaceComplexity: 'O(V)',
    code: `function bfs(grid, start, end) {
  const queue = [start];
  const visited = new Set([start]);
  
  while (queue.length > 0) {
    const current = queue.shift();
    if (current === end) return;
    
    for (const neighbor of getNeighbors(current)) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
}`
  },
  dfs: {
    name: 'Depth-First Search',
    category: 'pathfinding',
    type: 'dfs',
    description: 'Explores as far as possible before backtracking.',
    timeComplexity: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
    spaceComplexity: 'O(V)',
    code: `function dfs(grid, start, end, visited = new Set()) {
  visited.add(start);
  if (start === end) return true;
  
  for (const neighbor of getNeighbors(start)) {
    if (!visited.has(neighbor)) {
      if (dfs(grid, neighbor, end, visited)) {
        return true;
      }
    }
  }
  return false;
}`
  }
};

export function createGrid(rows: number, cols: number): GridCell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      isWall: false,
      isStart: row === 1 && col === 1,
      isEnd: row === rows - 2 && col === cols - 2,
      isPath: false,
      isVisited: false,
      distance: Infinity
    }))
  );
}

function getNeighbors(grid: GridCell[][], row: number, col: number): [number, number][] {
  const neighbors: [number, number][] = [];
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  
  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;
    
    if (
      newRow >= 0 && newRow < grid.length &&
      newCol >= 0 && newCol < grid[0].length &&
      !grid[newRow][newCol].isWall
    ) {
      neighbors.push([newRow, newCol]);
    }
  }
  
  return neighbors;
}

function reconstructPath(cameFrom: Map<string, [number, number]>, current: [number, number]): [number, number][] {
  const path: [number, number][] = [current];
  let key = `${current[0]},${current[1]}`;
  
  while (cameFrom.has(key)) {
    current = cameFrom.get(key)!;
    path.unshift(current);
    key = `${current[0]},${current[1]}`;
  }
  
  return path;
}

export function* dijkstra(grid: GridCell[][]): Generator<AlgorithmStep> {
  const startCell = grid.flat().find(cell => cell.isStart)!;
  const endCell = grid.flat().find(cell => cell.isEnd)!;
  
  let nodesVisited = 0;
  let operations = 0;
  let pathLength = 0;
  
  yield { type: 'init', grid, message: "Starting Dijkstra's Algorithm", metrics: { nodesVisited, operations, pathLength } };
  
  const distances = new Map<string, number>();
  const cameFrom = new Map<string, [number, number]>();
  const unvisited: [number, number][] = [];
  
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      distances.set(`${row},${col}`, Infinity);
      unvisited.push([row, col]);
    }
  }
  
  distances.set(`${startCell.row},${startCell.col}`, 0);
  
  while (unvisited.length > 0) {
    // Find node with minimum distance
    let minDist = Infinity;
    let minIdx = 0;
    
    for (let i = 0; i < unvisited.length; i++) {
      const [r, c] = unvisited[i];
      const dist = distances.get(`${r},${c}`)!;
      if (dist < minDist) {
        minDist = dist;
        minIdx = i;
      }
    }
    
    if (minDist === Infinity) break;
    
    const [currentRow, currentCol] = unvisited.splice(minIdx, 1)[0];
    const currentKey = `${currentRow},${currentCol}`;
    
    if (!grid[currentRow][currentCol].isStart && !grid[currentRow][currentCol].isEnd) {
      grid[currentRow][currentCol].isVisited = true;
      nodesVisited++;
    }
    
    yield {
      type: 'visit',
      grid: grid.map(row => row.map(cell => ({ ...cell }))),
      current_node: [currentRow, currentCol],
      message: `Visiting (${currentRow}, ${currentCol})`
    };
    
    if (currentRow === endCell.row && currentCol === endCell.col) {
      const path = reconstructPath(cameFrom, [currentRow, currentCol]);
      pathLength = path.length;
      for (const [r, c] of path) {
        if (!grid[r][c].isStart && !grid[r][c].isEnd) {
          grid[r][c].isPath = true;
        }
      }
      yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), path, message: 'Path found!', metrics: { nodesVisited, operations, pathLength } };
      return;
    }
    
    const neighbors = getNeighbors(grid, currentRow, currentCol);
    
    for (const [nRow, nCol] of neighbors) {
      const neighborKey = `${nRow},${nCol}`;
      const altDistance = distances.get(currentKey)! + 1;
      
      if (altDistance < distances.get(neighborKey)!) {
        distances.set(neighborKey, altDistance);
        cameFrom.set(neighborKey, [currentRow, currentCol]);
        operations++;
      }
    }
  }
  
  yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), message: 'No path found', metrics: { nodesVisited, operations, pathLength } };
}

export function* aStar(grid: GridCell[][]): Generator<AlgorithmStep> {
  const startCell = grid.flat().find(cell => cell.isStart)!;
  const endCell = grid.flat().find(cell => cell.isEnd)!;
  
  yield { type: 'init', grid, message: 'Starting A* Algorithm' };
  
  const heuristic = (row: number, col: number): number => {
    return Math.abs(row - endCell.row) + Math.abs(col - endCell.col);
  };
  
  const openSet: [number, number][] = [[startCell.row, startCell.col]];
  const cameFrom = new Map<string, [number, number]>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  
  gScore.set(`${startCell.row},${startCell.col}`, 0);
  fScore.set(`${startCell.row},${startCell.col}`, heuristic(startCell.row, startCell.col));
  
  while (openSet.length > 0) {
    // Find node with lowest fScore
    let minF = Infinity;
    let minIdx = 0;
    
    for (let i = 0; i < openSet.length; i++) {
      const [r, c] = openSet[i];
      const f = fScore.get(`${r},${c}`) || Infinity;
      if (f < minF) {
        minF = f;
        minIdx = i;
      }
    }
    
    const [currentRow, currentCol] = openSet.splice(minIdx, 1)[0];
    const currentKey = `${currentRow},${currentCol}`;
    
    if (!grid[currentRow][currentCol].isStart && !grid[currentRow][currentCol].isEnd) {
      grid[currentRow][currentCol].isVisited = true;
    }
    
    yield {
      type: 'visit',
      grid: grid.map(row => row.map(cell => ({ ...cell }))),
      current_node: [currentRow, currentCol],
      message: `Visiting (${currentRow}, ${currentCol}) - f: ${minF.toFixed(1)}`
    };
    
    if (currentRow === endCell.row && currentCol === endCell.col) {
      const path = reconstructPath(cameFrom, [currentRow, currentCol]);
      for (const [r, c] of path) {
        if (!grid[r][c].isStart && !grid[r][c].isEnd) {
          grid[r][c].isPath = true;
        }
      }
      yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), path, message: 'Path found!' };
      return;
    }
    
    const neighbors = getNeighbors(grid, currentRow, currentCol);
    
    for (const [nRow, nCol] of neighbors) {
      const neighborKey = `${nRow},${nCol}`;
      const tentativeGScore = (gScore.get(currentKey) || Infinity) + 1;
      
      if (tentativeGScore < (gScore.get(neighborKey) || Infinity)) {
        cameFrom.set(neighborKey, [currentRow, currentCol]);
        gScore.set(neighborKey, tentativeGScore);
        fScore.set(neighborKey, tentativeGScore + heuristic(nRow, nCol));
        
        if (!openSet.some(([r, c]) => r === nRow && c === nCol)) {
          openSet.push([nRow, nCol]);
        }
      }
    }
  }
  
  yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), message: 'No path found' };
}

export function* bfs(grid: GridCell[][]): Generator<AlgorithmStep> {
  const startCell = grid.flat().find(cell => cell.isStart)!;
  const endCell = grid.flat().find(cell => cell.isEnd)!;
  
  yield { type: 'init', grid, message: 'Starting BFS' };
  
  const queue: [number, number][] = [[startCell.row, startCell.col]];
  const visited = new Set<string>([`${startCell.row},${startCell.col}`]);
  const cameFrom = new Map<string, [number, number]>();
  
  while (queue.length > 0) {
    const [currentRow, currentCol] = queue.shift()!;
    
    if (!grid[currentRow][currentCol].isStart && !grid[currentRow][currentCol].isEnd) {
      grid[currentRow][currentCol].isVisited = true;
    }
    
    yield {
      type: 'visit',
      grid: grid.map(row => row.map(cell => ({ ...cell }))),
      current_node: [currentRow, currentCol],
      message: `Visiting (${currentRow}, ${currentCol})`
    };
    
    if (currentRow === endCell.row && currentCol === endCell.col) {
      const path = reconstructPath(cameFrom, [currentRow, currentCol]);
      for (const [r, c] of path) {
        if (!grid[r][c].isStart && !grid[r][c].isEnd) {
          grid[r][c].isPath = true;
        }
      }
      yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), path, message: 'Path found!' };
      return;
    }
    
    const neighbors = getNeighbors(grid, currentRow, currentCol);
    
    for (const [nRow, nCol] of neighbors) {
      const neighborKey = `${nRow},${nCol}`;
      if (!visited.has(neighborKey)) {
        visited.add(neighborKey);
        cameFrom.set(neighborKey, [currentRow, currentCol]);
        queue.push([nRow, nCol]);
      }
    }
  }
  
  yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), message: 'No path found' };
}

export function* dfs(grid: GridCell[][]): Generator<AlgorithmStep> {
  const startCell = grid.flat().find(cell => cell.isStart)!;
  const endCell = grid.flat().find(cell => cell.isEnd)!;
  
  yield { type: 'init', grid, message: 'Starting DFS' };
  
  const stack: [number, number][] = [[startCell.row, startCell.col]];
  const visited = new Set<string>();
  const cameFrom = new Map<string, [number, number]>();
  
  while (stack.length > 0) {
    const [currentRow, currentCol] = stack.pop()!;
    const currentKey = `${currentRow},${currentCol}`;
    
    if (visited.has(currentKey)) continue;
    visited.add(currentKey);
    
    if (!grid[currentRow][currentCol].isStart && !grid[currentRow][currentCol].isEnd) {
      grid[currentRow][currentCol].isVisited = true;
    }
    
    yield {
      type: 'visit',
      grid: grid.map(row => row.map(cell => ({ ...cell }))),
      current_node: [currentRow, currentCol],
      message: `Visiting (${currentRow}, ${currentCol})`
    };
    
    if (currentRow === endCell.row && currentCol === endCell.col) {
      const path = reconstructPath(cameFrom, [currentRow, currentCol]);
      for (const [r, c] of path) {
        if (!grid[r][c].isStart && !grid[r][c].isEnd) {
          grid[r][c].isPath = true;
        }
      }
      yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), path, message: 'Path found!' };
      return;
    }
    
    const neighbors = getNeighbors(grid, currentRow, currentCol);
    
    for (const [nRow, nCol] of neighbors) {
      const neighborKey = `${nRow},${nCol}`;
      if (!visited.has(neighborKey)) {
        cameFrom.set(neighborKey, [currentRow, currentCol]);
        stack.push([nRow, nCol]);
      }
    }
  }
  
  yield { type: 'done', grid: grid.map(row => row.map(cell => ({ ...cell }))), message: 'No path found' };
}