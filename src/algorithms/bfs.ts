import { AlgorithmResult, AlgorithmStep, UniversityLocation } from '../types/graph';
import { buildAdjacencyList, getLocationMap } from './graphUtils';

export function runBFS(
  locations: UniversityLocation[],
  startId: string,
  targetId: string
): AlgorithmResult {
  const locMap = getLocationMap(locations);

  if (!locMap[startId] || !locMap[targetId]) {
    return {
      algorithm: 'BFS',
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
  const queue: string[][] = [[startId]];
  const visited = new Set<string>([startId]);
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
      algorithm: 'BFS',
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

  while (queue.length > 0) {
    const path = queue.shift()!;
    const node = path[path.length - 1];
    traversalOrder.push(node);

    const neighbors = graph[node] || [];
    const newlyQueued: string[] = [];

    if (node === targetId) {
      steps.push({
        stepIndex: stepIdx++,
        currentNodeId: node,
        frontier: queue.map((p) => p[p.length - 1]),
        visited: Array.from(visited),
        traversalOrder: [...traversalOrder],
        currentPath: path,
        message: `Manzil topildi! ${locMap[node].name} ga ${path.length - 1} qirrali eng qisqa yo‘l aniqlandi.`,
      });

      return {
        algorithm: 'BFS',
        found: true,
        path,
        steps,
        visitedCount: traversalOrder.length,
        totalSteps: steps.length,
        pathLength: path.length - 1,
        traversalOrder,
      };
    }

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
        newlyQueued.push(neighbor);
      }
    }

    const frontierNodes = queue.map((p) => p[p.length - 1]);
    const addedNames = newlyQueued.map((id) => locMap[id]?.name || id).join(', ');

    steps.push({
      stepIndex: stepIdx++,
      currentNodeId: node,
      frontier: frontierNodes,
      visited: [...traversalOrder],
      traversalOrder: [...traversalOrder],
      currentPath: path,
      message: newlyQueued.length
        ? `${locMap[node].name} tekshirildi. Navbatga qo‘shildi: ${addedNames}.`
        : `${locMap[node].name} tekshirildi. Yangi qo‘shni topilmadi.`,
    });
  }

  return {
    algorithm: 'BFS',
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
