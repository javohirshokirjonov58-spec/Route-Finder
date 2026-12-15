import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LOCATIONS } from '../data/university';
import { runBFS } from './bfs';
import { runDFS } from './dfs';
import {
  buildAdjacencyList,
  countUniqueEdges,
  generateTurnByTurnInstructions,
} from './graphUtils';
import { UniversityLocation } from '../types/graph';

test('university dataset has valid symmetric graph connections and all 10 location types', () => {
  const ids = new Set(INITIAL_LOCATIONS.map((l) => l.id));
  const types = new Set(INITIAL_LOCATIONS.map((l) => l.type));

  assert.equal(types.size, 10, 'All 10 required location types must be present');

  for (const loc of INITIAL_LOCATIONS) {
    for (const target of loc.connections) {
      assert.ok(ids.has(target), `Connection ${target} from ${loc.id} must exist`);
    }
  }

  const adj = buildAdjacencyList(INITIAL_LOCATIONS);
  for (const [u, neighbors] of Object.entries(adj)) {
    for (const v of neighbors) {
      assert.ok(
        adj[v].includes(u),
        `Graph must be undirected: ${v} should include ${u}`
      );
    }
  }

  assert.ok(countUniqueEdges(INITIAL_LOCATIONS) >= 34);
});

test('BFS finds shortest unweighted edge path from entrance to 305-auditoriya', () => {
  const res = runBFS(INITIAL_LOCATIONS, 'entrance', 'room_305');
  assert.equal(res.found, true);
  assert.equal(res.path[0], 'entrance');
  assert.equal(res.path[res.path.length - 1], 'room_305');
  // Shortest path in edges: entrance -> corridor_1_main -> stairs_1_east -> stairs_2_east -> stairs_3_east -> corridor_3_east -> room_305 (6 edges)
  assert.equal(res.pathLength, 6);
  assert.ok(res.steps.length > 0);
});

test('DFS finds a valid path from entrance to 305-auditoriya and records backtracking', () => {
  const res = runDFS(INITIAL_LOCATIONS, 'entrance', 'room_305');
  assert.equal(res.found, true);
  assert.equal(res.path[0], 'entrance');
  assert.equal(res.path[res.path.length - 1], 'room_305');
  assert.ok(
    res.steps.some((s) => s.isBacktrack === true),
    'DFS should backtrack when exploring dead-end classrooms'
  );
  assert.ok(
    res.pathLength >= runBFS(INITIAL_LOCATIONS, 'entrance', 'room_305').pathLength,
    'DFS path length must be >= BFS shortest path length'
  );
});

test('BFS and DFS handle non-existent nodes and disconnected components gracefully', () => {
  const missingRes = runBFS(INITIAL_LOCATIONS, 'entrance', 'room_999');
  assert.equal(missingRes.found, false);
  assert.ok(missingRes.error);

  const isolated: UniversityLocation = {
    id: 'isolated_bunker',
    name: 'Ulanmagan xona',
    floor: 1,
    type: 'classroom',
    connections: [],
    mapBounds: { x: 0, y: 0, w: 50, h: 50 },
    flowPos: { x: 0, y: 0 },
  };
  const withIsolated = [...INITIAL_LOCATIONS, isolated];

  const bfsDisconnected = runBFS(withIsolated, 'entrance', 'isolated_bunker');
  const dfsDisconnected = runDFS(withIsolated, 'entrance', 'isolated_bunker');
  assert.equal(bfsDisconnected.found, false);
  assert.equal(dfsDisconnected.found, false);
  assert.ok(bfsDisconnected.error);
  assert.ok(dfsDisconnected.error);
});

test('turn-by-turn Uzbek instructions reflect floor transitions and destination', () => {
  const res = runBFS(INITIAL_LOCATIONS, 'entrance', 'room_305');
  const stepsText = generateTurnByTurnInstructions(res.path, INITIAL_LOCATIONS);
  assert.ok(stepsText.length >= 4);
  assert.ok(stepsText[0].includes('Asosiy kirish eshigi'));
  assert.ok(stepsText[stepsText.length - 1].includes('305-auditoriya'));
});
