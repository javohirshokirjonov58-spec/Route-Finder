import { AlgorithmStep, UniversityLocation } from '../types/graph';

export function buildAdjacencyList(
  locations: UniversityLocation[]
): Record<string, string[]> {
  const validIds = new Set(locations.map((l) => l.id));
  const graph: Record<string, string[]> = {};

  for (const loc of locations) {
    graph[loc.id] = [];
  }

  for (const loc of locations) {
    for (const neighborId of loc.connections) {
      if (validIds.has(neighborId) && neighborId !== loc.id) {
        if (!graph[loc.id].includes(neighborId)) {
          graph[loc.id].push(neighborId);
        }
        if (!graph[neighborId].includes(loc.id)) {
          graph[neighborId].push(loc.id);
        }
      }
    }
  }

  return graph;
}

export function getLocationMap(
  locations: UniversityLocation[]
): Record<string, UniversityLocation> {
  const map: Record<string, UniversityLocation> = {};
  for (const loc of locations) {
    map[loc.id] = loc;
  }
  return map;
}

export function countUniqueEdges(locations: UniversityLocation[]): number {
  const edges = new Set<string>();
  const validIds = new Set(locations.map((l) => l.id));

  for (const loc of locations) {
    for (const target of loc.connections) {
      if (!validIds.has(target) || target === loc.id) continue;
      const key = [loc.id, target].sort().join('--');
      edges.add(key);
    }
  }
  return edges.size;
}

export function generateTurnByTurnInstructions(
  path: string[],
  locations: UniversityLocation[]
): string[] {
  if (path.length === 0) return [];
  const locMap = getLocationMap(locations);

  if (path.length === 1) {
    const only = locMap[path[0]];
    return only
      ? [`Siz allaqachon "${only.name}" nuqtasidasiz.`]
      : ['Manzil tanlandi.'];
  }

  const instructions: string[] = [];

  for (let i = 0; i < path.length; i++) {
    const curr = locMap[path[i]];
    const prev = i > 0 ? locMap[path[i - 1]] : null;
    const next = i < path.length - 1 ? locMap[path[i + 1]] : null;

    if (!curr) continue;

    if (i === 0) {
      if (curr.type === 'entrance') {
        instructions.push(`${curr.name}dan bino ichiga kiring.`);
      } else {
        instructions.push(`Harakatni ${curr.name} (${curr.floor}-qavat) dan boshlang.`);
      }
      continue;
    }

    if (i === path.length - 1) {
      instructions.push(`${curr.name}ga yetib boring.`);
      continue;
    }

    // Floor transition detection
    if (prev && curr.floor !== prev.floor) {
      const direction = curr.floor > prev.floor ? 'chiqing' : 'tushing';
      const via = curr.type === 'elevator' ? 'Lift' : 'Zinapoya';
      instructions.push(
        `${via} orqali ${curr.floor}-qavatga ${direction} (${curr.name}).`
      );
      continue;
    }

    if (curr.type === 'stairs' && next && next.floor !== curr.floor) {
      const direction = next.floor > curr.floor ? 'yuqoriga chiqish' : 'pastga tushish';
      instructions.push(`${curr.name}ga o‘tib, ${next.floor}-qavatga ${direction}ga tayyorlaning.`);
      continue;
    }

    if (curr.type === 'elevator' && next && next.floor !== curr.floor) {
      instructions.push(`${curr.name}ga kiring va ${next.floor}-qavat tugmasini bosing.`);
      continue;
    }

    if (curr.type === 'corridor') {
      const dirHint = curr.name.toLowerCase().includes('sharq')
        ? 'O‘ng tomondagi '
        : curr.name.toLowerCase().includes('g‘arb') || curr.name.toLowerCase().includes("g'arb")
        ? 'Chap tomondagi '
        : '';
      instructions.push(`${dirHint}${curr.name} bo‘ylab harakatlaning.`);
      continue;
    }

    instructions.push(`${curr.name} orqali davom eting.`);
  }

  return instructions;
}

export function getNodeStateAtStep(
  nodeId: string,
  step: AlgorithmStep | null,
  finalPath: string[],
  isCompleted: boolean
): 'unvisited' | 'queued' | 'current' | 'visited' | 'path' {
  if (isCompleted && finalPath.includes(nodeId)) {
    return 'path';
  }
  if (!step) return 'unvisited';
  if (step.currentNodeId === nodeId) return 'current';
  if (step.frontier.includes(nodeId)) return 'queued';
  if (step.visited.includes(nodeId)) return 'visited';
  return 'unvisited';
}
