import { create } from 'zustand';
import { INITIAL_FLOORS } from '../data/floors';
import { INITIAL_LOCATIONS } from '../data/university';
import { runBFS } from '../algorithms/bfs';
import { runDFS } from '../algorithms/dfs';
import {
  AlgorithmResult,
  FloorInfo,
  RouteHistoryItem,
  UniversityLocation,
} from '../types/graph';

const STORAGE_KEY_GRAPH = 'uninavigate_graph_v1';
const STORAGE_KEY_HISTORY = 'uninavigate_history_v1';
const STORAGE_KEY_FAVORITES = 'uninavigate_favorites_v1';

interface PersistedGraph {
  floors: FloorInfo[];
  locations: UniversityLocation[];
}

function loadGraphFromStorage(): PersistedGraph {
  if (typeof window === 'undefined') {
    return { floors: INITIAL_FLOORS, locations: INITIAL_LOCATIONS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_GRAPH);
    if (!raw) return { floors: INITIAL_FLOORS, locations: INITIAL_LOCATIONS };
    const parsed = JSON.parse(raw) as PersistedGraph;
    if (
      Array.isArray(parsed.floors) &&
      parsed.floors.length > 0 &&
      Array.isArray(parsed.locations) &&
      parsed.locations.length > 0
    ) {
      return parsed;
    }
  } catch {
    // Fallback to initial seed data
  }
  return { floors: INITIAL_FLOORS, locations: INITIAL_LOCATIONS };
}

function loadHistoryFromStorage(): RouteHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!raw) {
      return [
        {
          id: 'seed_hist_1',
          startId: 'entrance',
          targetId: 'room_305',
          algorithm: 'BFS',
          pathLength: 6,
          visitedCount: 19,
          found: true,
          timestamp: Date.now() - 1000 * 60 * 25,
        },
        {
          id: 'seed_hist_2',
          startId: 'library',
          targetId: 'lab_302',
          algorithm: 'DFS',
          pathLength: 10,
          visitedCount: 24,
          found: true,
          timestamp: Date.now() - 1000 * 60 * 65,
        },
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadFavoritesFromStorage(): string[] {
  if (typeof window === 'undefined') {
    return ['room_305', 'library', 'deans_office', 'lab_302'];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_FAVORITES);
    if (!raw) return ['room_305', 'library', 'deans_office', 'lab_302'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ['room_305', 'library', 'deans_office', 'lab_302'];
  }
}

function saveGraph(floors: FloorInfo[], locations: UniversityLocation[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY_GRAPH,
      JSON.stringify({ floors, locations })
    );
  } catch {
    // ignore quota errors
  }
}

function saveHistory(history: RouteHistoryItem[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  } catch {
    // ignore
  }
}

function saveFavorites(favorites: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favorites));
  } catch {
    // ignore
  }
}

interface GraphState {
  floors: FloorInfo[];
  locations: UniversityLocation[];
  selectedFloor: number;
  selectedLocationId: string | null;
  startId: string;
  targetId: string;
  activeAlgorithm: 'BFS' | 'DFS';
  result: AlgorithmResult | null;
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeedMs: number;
  history: RouteHistoryItem[];
  favorites: string[];

  setSelectedFloor: (floor: number) => void;
  setSelectedLocationId: (id: string | null) => void;
  setStartId: (id: string) => void;
  setTargetId: (id: string) => void;
  setActiveAlgorithm: (algo: 'BFS' | 'DFS') => void;
  computeRoute: (
    algo?: 'BFS' | 'DFS',
    options?: { autoPlay?: boolean; jumpToEnd?: boolean; startOverride?: string; targetOverride?: string }
  ) => AlgorithmResult;
  setCurrentStepIndex: (index: number) => void;
  stepForward: () => void;
  stepBackward: () => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackSpeedMs: (ms: number) => void;
  resetPlayback: () => void;
  clearRoute: () => void;
  toggleFavorite: (id: string) => void;
  clearHistory: () => void;

  // Admin operations
  addFloor: (floor: FloorInfo) => void;
  deleteFloor: (floorId: number) => void;
  addLocation: (loc: UniversityLocation) => void;
  updateLocation: (id: string, patch: Partial<UniversityLocation>) => void;
  deleteLocation: (id: string) => void;
  addConnection: (sourceId: string, targetId: string) => void;
  removeConnection: (sourceId: string, targetId: string) => void;
  resetDemoData: () => void;
}

const initialGraph = loadGraphFromStorage();

export const useGraphStore = create<GraphState>((set, get) => ({
  floors: initialGraph.floors,
  locations: initialGraph.locations,
  selectedFloor: 1,
  selectedLocationId: 'room_305',
  startId: 'entrance',
  targetId: 'room_305',
  activeAlgorithm: 'BFS',
  result: null,
  currentStepIndex: 0,
  isPlaying: false,
  playbackSpeedMs: 550,
  history: loadHistoryFromStorage(),
  favorites: loadFavoritesFromStorage(),

  setSelectedFloor: (floor) => set({ selectedFloor: floor }),
  setSelectedLocationId: (id) => set({ selectedLocationId: id }),
  setStartId: (id) => set({ startId: id }),
  setTargetId: (id) => set({ targetId: id }),
  setActiveAlgorithm: (algo) => set({ activeAlgorithm: algo }),

  computeRoute: (algo, options) => {
    const state = get();
    const algorithm = algo ?? state.activeAlgorithm;
    const startId = options?.startOverride ?? state.startId;
    const targetId = options?.targetOverride ?? state.targetId;

    const res =
      algorithm === 'BFS'
        ? runBFS(state.locations, startId, targetId)
        : runDFS(state.locations, startId, targetId);

    const newItem: RouteHistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      startId,
      targetId,
      algorithm,
      pathLength: res.pathLength,
      visitedCount: res.visitedCount,
      found: res.found,
      timestamp: Date.now(),
    };

    const nextHistory = [newItem, ...state.history].slice(0, 15);
    saveHistory(nextHistory);

    const lastIdx = Math.max(0, res.steps.length - 1);
    const startIdx = options?.jumpToEnd ? lastIdx : 0;

    set({
      activeAlgorithm: algorithm,
      startId,
      targetId,
      result: res,
      currentStepIndex: startIdx,
      isPlaying: Boolean(options?.autoPlay && res.steps.length > 1),
      history: nextHistory,
    });

    return res;
  },

  setCurrentStepIndex: (index) => {
    const { result } = get();
    if (!result || result.steps.length === 0) return;
    const clamped = Math.max(0, Math.min(index, result.steps.length - 1));
    set({ currentStepIndex: clamped });
  },

  stepForward: () => {
    const { result, currentStepIndex } = get();
    if (!result || result.steps.length === 0) return;
    if (currentStepIndex < result.steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  stepBackward: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1, isPlaying: false });
    }
  },

  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setPlaybackSpeedMs: (ms) => set({ playbackSpeedMs: ms }),
  resetPlayback: () => set({ currentStepIndex: 0, isPlaying: false }),
  clearRoute: () => set({ result: null, currentStepIndex: 0, isPlaying: false }),

  toggleFavorite: (id) => {
    const { favorites } = get();
    const next = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    saveFavorites(next);
    set({ favorites: next });
  },

  clearHistory: () => {
    saveHistory([]);
    set({ history: [] });
  },

  addFloor: (floor) => {
    const { floors, locations } = get();
    if (floors.some((f) => f.id === floor.id)) return;
    const nextFloors = [...floors, floor].sort((a, b) => a.id - b.id);
    saveGraph(nextFloors, locations);
    set({ floors: nextFloors });
  },

  deleteFloor: (floorId) => {
    const { floors, locations, selectedFloor } = get();
    if (floors.length <= 1) return;
    const removedIds = new Set(
      locations.filter((l) => l.floor === floorId).map((l) => l.id)
    );
    const nextFloors = floors.filter((f) => f.id !== floorId);
    const nextLocations = locations
      .filter((l) => l.floor !== floorId)
      .map((l) => ({
        ...l,
        connections: l.connections.filter((c) => !removedIds.has(c)),
      }));
    saveGraph(nextFloors, nextLocations);
    set({
      floors: nextFloors,
      locations: nextLocations,
      selectedFloor:
        selectedFloor === floorId ? nextFloors[0].id : selectedFloor,
      result: null,
    });
  },

  addLocation: (loc) => {
    const { floors, locations } = get();
    if (locations.some((l) => l.id === loc.id)) return;
    const nextLocations = locations.map((existing) =>
      loc.connections.includes(existing.id)
        ? {
            ...existing,
            connections: existing.connections.includes(loc.id)
              ? existing.connections
              : [...existing.connections, loc.id],
          }
        : existing
    );
    nextLocations.push(loc);
    saveGraph(floors, nextLocations);
    set({ locations: nextLocations, result: null });
  },

  updateLocation: (id, patch) => {
    const { floors, locations } = get();
    const nextLocations = locations.map((loc) =>
      loc.id === id ? { ...loc, ...patch } : loc
    );
    saveGraph(floors, nextLocations);
    set({ locations: nextLocations, result: null });
  },

  deleteLocation: (id) => {
    const { floors, locations, selectedLocationId } = get();
    const nextLocations = locations
      .filter((l) => l.id !== id)
      .map((l) => ({
        ...l,
        connections: l.connections.filter((c) => c !== id),
      }));
    saveGraph(floors, nextLocations);
    set({
      locations: nextLocations,
      selectedLocationId:
        selectedLocationId === id
          ? nextLocations[0]?.id ?? null
          : selectedLocationId,
      result: null,
    });
  },

  addConnection: (sourceId, targetId) => {
    if (sourceId === targetId) return;
    const { floors, locations } = get();
    const nextLocations = locations.map((loc) => {
      if (loc.id === sourceId && !loc.connections.includes(targetId)) {
        return { ...loc, connections: [...loc.connections, targetId] };
      }
      if (loc.id === targetId && !loc.connections.includes(sourceId)) {
        return { ...loc, connections: [...loc.connections, sourceId] };
      }
      return loc;
    });
    saveGraph(floors, nextLocations);
    set({ locations: nextLocations, result: null });
  },

  removeConnection: (sourceId, targetId) => {
    const { floors, locations } = get();
    const nextLocations = locations.map((loc) => {
      if (loc.id === sourceId) {
        return {
          ...loc,
          connections: loc.connections.filter((c) => c !== targetId),
        };
      }
      if (loc.id === targetId) {
        return {
          ...loc,
          connections: loc.connections.filter((c) => c !== sourceId),
        };
      }
      return loc;
    });
    saveGraph(floors, nextLocations);
    set({ locations: nextLocations, result: null });
  },

  resetDemoData: () => {
    saveGraph(INITIAL_FLOORS, INITIAL_LOCATIONS);
    set({
      floors: INITIAL_FLOORS,
      locations: INITIAL_LOCATIONS,
      selectedFloor: 1,
      selectedLocationId: 'room_305',
      startId: 'entrance',
      targetId: 'room_305',
      result: null,
      currentStepIndex: 0,
      isPlaying: false,
    });
  },
}));
