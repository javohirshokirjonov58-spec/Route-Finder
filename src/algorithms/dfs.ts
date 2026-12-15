import { AlgorithmResult, AlgorithmStep, UniversityLocation } from '../types/graph';
import { buildAdjacencyList, getLocationMap } from './graphUtils';

export function runDFS(
  locations: UniversityLocation[],
  startId: string,
  targetId: string
): AlgorithmResult {
  const locMap = getLocationMap(locations);

  if (!locMap[startId] || !locMap[targetId]) {
    return {
      algorithm: 'DFS',
      found: false,
      path: [],
      steps: [],
      visitedCount: 0,
      totalSteps: 0,
      pathLength: 0,
      traversalOrder: [],
      error: 'Tanlangan boshlang‘ich yoki yakuniy xona tizimda topilmadi.',
    };
  }

  const graph = buildAdjacencyList(locations);
  const stack: string[][] = [[startId]];
  const visited = new Set<string>();
  const traversalOrder: string[] = [];
  const steps: AlgorithmStep[] = [];

  if (startId === targetId) {
    steps.push({
      stepIndex: 0,
      currentNodeId: startId,
      frontier: [],
      visited: [startId],
      traversalOrder: [startId],
      currentPath: [startId],
      message: `Boshlang‘ich nuqta va manzil bir xil: ${locMap[startId].name}.`,
    });

    return {
      algorithm: 'DFS',
      found: true,
      path: [startId],
      steps,
      visitedCount: 1,
      totalSteps: 1,
      pathLength: 0,
      traversalOrder: [startId],
    };
  }

  let stepIdx = 0;
  let lastVisitedNode: string | null = null;

  while (stack.length > 0) {
    const path = stack.pop()!;
    const node = path[path.length - 1];

    if (visited.has(node)) continue;
    visited.add(node);
    traversalOrder.push(node);

    // Detect backtracking: previous node was not the direct parent of the current node
    const parentOfCurrent = path.length > 1 ? path[path.length - 2] : null;
    const isBacktrack =
      lastVisitedNode !== null &&
      parentOfCurrent !== null &&
      lastVisitedNode !== parentOfCurrent;

    if (node === targetId) {
      steps.push({
        stepIndex: stepIdx++,
        currentNodeId: node,
        frontier: stack.map((p) => p[p.length - 1]),
        visited: [...traversalOrder],
        traversalOrder: [...traversalOrder],
        currentPath: path,
        isBacktrack,
        backtrackFrom: isBacktrack ? lastVisitedNode ?? undefined : undefined,
        message: `Manzil topildi! DFS ${locMap[node].name} ga ${path.length - 1} qirrali yo‘l bilan yetib bordi.`,
      });

      return {
        algorithm: 'DFS',
        found: true,
        path,
        steps,
        visitedCount: traversalOrder.length,
        totalSteps: steps.length,
        pathLength: path.length - 1,
        traversalOrder,
      };
    }

    const neighbors = graph[node] || [];
    const pushed: string[] = [];

    // Push in reverse order so connections[0] sits at the top of the Stack
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const neighbor = neighbors[i];
      if (!visited.has(neighbor)) {
        stack.push([...path, neighbor]);
        pushed.push(neighbor);
      }
    }

    const stackTopNodes = stack.map((p) => p[p.length - 1]);
    const deadEndText =
      pushed.length === 0
        ? ` Yo‘l tugadi — stekdan oldingi shoxobchaga orqaga qaytiladi.`
        : ` Stekka qo‘shildi: ${pushed.reverse().map((id) => locMap[id]?.name || id).join(', ')}.`;

    const backtrackPrefix = isBacktrack && lastVisitedNode
      ? `Orqaga qaytish (${locMap[lastVisitedNode]?.name} dan) → `
      : '';

    steps.push({
      stepIndex: stepIdx++,
      currentNodeId: node,
      frontier: stackTopNodes,
      visited: [...traversalOrder],
      traversalOrder: [...traversalOrder],
      currentPath: path,
      isBacktrack,
      backtrackFrom: isBacktrack ? lastVisitedNode ?? undefined : undefined,
      message: `${backtrackPrefix}${locMap[node].name} tekshirildi.${deadEndText}`,
    });

    lastVisitedNode = node;
  }

  return {
    algorithm: 'DFS',
    found: false,
    path: [],
    steps,
    visitedCount: traversalOrder.length,
    totalSteps: steps.length,
    pathLength: 0,
    traversalOrder,
    error: `“${locMap[startId].name}” va “${locMap[targetId].name}” o‘rtasida bog‘langan yo‘l mavjud emas.`,
  };
}
