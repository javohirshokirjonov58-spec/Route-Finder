export type LocationType =
  | 'entrance'
  | 'classroom'
  | 'laboratory'
  | 'library'
  | 'deans_office'
  | 'department'
  | 'restroom'
  | 'stairs'
  | 'elevator'
  | 'corridor';

export interface FloorInfo {
  id: number;
  name: string;
  shortName: string;
  description: string;
}

export interface UniversityLocation {
  id: string;
  name: string;
  floor: number;
  type: LocationType;
  roomNumber?: string;
  description?: string;
  connections: string[];
  // 2D floorplan box coordinates inside a 1000 x 560 canvas
  mapBounds: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  // Multi-floor React Flow node coordinates
  flowPos: {
    x: number;
    y: number;
  };
}

export type NodeVisualState =
  | 'unvisited'
  | 'queued'
  | 'current'
  | 'visited'
  | 'path';

export interface AlgorithmStep {
  stepIndex: number;
  currentNodeId: string;
  frontier: string[]; // Queue for BFS, Stack for DFS
  visited: string[];
  traversalOrder: string[];
  currentPath: string[];
  isBacktrack?: boolean;
  backtrackFrom?: string;
  message: string;
}

export interface AlgorithmResult {
  algorithm: 'BFS' | 'DFS';
  found: boolean;
  path: string[];
  steps: AlgorithmStep[];
  visitedCount: number;
  totalSteps: number;
  pathLength: number; // number of edges (path.length - 1)
  traversalOrder: string[];
  error?: string;
}

export interface RouteHistoryItem {
  id: string;
  startId: string;
  targetId: string;
  algorithm: 'BFS' | 'DFS';
  pathLength: number;
  visitedCount: number;
  found: boolean;
  timestamp: number;
}
