import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Scale, Check, X } from 'lucide-react';
import { runBFS } from '../algorithms/bfs';
import { runDFS } from '../algorithms/dfs';
import { getLocationMap } from '../algorithms/graphUtils';
import { useGraphStore } from '../store/graphStore';

export function Comparison() {
  const navigate = useNavigate();
  const {
    locations,
    startId,
    targetId,
    setStartId,
    setTargetId,
    computeRoute,
  } = useGraphStore();

  const locMap = getLocationMap(locations);

  const sortedLocations = useMemo(
    () =>
      [...locations].sort((a, b) =>
        a.floor !== b.floor ? a.floor - b.floor : a.name.localeCompare(b.name)
      ),
    [locations]
  );

  const bfsRes = useMemo(
    () => runBFS(locations, startId, targetId),
    [locations, startId, targetId]
  );
  const dfsRes = useMemo(
    () => runDFS(locations, startId, targetId),
    [locations, startId, targetId]
  );

  const maxMetric = Math.max(
    bfsRes.visitedCount,
    dfsRes.visitedCount,
    bfsRes.totalSteps,
    dfsRes.totalSteps,
    bfsRes.pathLength,
    dfsRes.pathLength,
    1
  );

  const chartBars = [
    {
      label: 'Tekshirilgan joylar',
      bfs: bfsRes.visitedCount,
      dfs: dfsRes.visitedCount,
    },
    {
      label: 'Qidirish qadamlari',
      bfs: bfsRes.totalSteps,
      dfs: dfsRes.totalSteps,
    },
    {
      label: 'Yo‘l uzunligi (qirra)',
      bfs: bfsRes.pathLength,
      dfs: dfsRes.pathLength,
    },
  ];

  const formatPath = (ids: string[]) =>
    ids.length > 0
      ? ids.map((id) => locMap[id]?.roomNumber || locMap[id]?.name || id).join(' → ')
      : 'Yo‘l topilmadi';

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1440px] mx-auto">
      {/* Control Bar */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
          <Scale className="w-4 h-4" />
          <span>BFS va DFS algoritmlarini bir xil nuqtalarda taqqoslash</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label
              htmlFor="cmp-start"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Boshlang‘ich nuqta
            </label>
            <select
              id="cmp-start"
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {sortedLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.floor}-qavat · {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cmp-target"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Manzil
            </label>
            <select
              id="cmp-target"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {sortedLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.floor}-qavat · {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                computeRoute('BFS', { autoPlay: true });
                navigate('/bfs');
              }}
              className="flex-1 h-10 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              BFS animatsiyasi
            </button>
            <button
              type="button"
              onClick={() => {
                computeRoute('DFS', { autoPlay: true });
                navigate('/dfs');
              }}
              className="flex-1 h-10 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              DFS animatsiyasi
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic Comparison Table */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Natijalar jadvali
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0B1120]/60 text-xs text-slate-400">
                <th className="py-3 px-5 font-medium">Ko‘rsatkich</th>
                <th className="py-3 px-5 font-semibold text-cyan-400">
                  BFS (Breadth-First Search)
                </th>
                <th className="py-3 px-5 font-semibold text-purple-400">
                  DFS (Depth-First Search)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-5 text-slate-300 font-medium">
                  Tekshirilgan joylar
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-100">
                  {bfsRes.visitedCount} ta tugun
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-100">
                  {dfsRes.visitedCount} ta tugun
                </td>
              </tr>
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-5 text-slate-300 font-medium">
                  Qidirish qadamlari
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-100">
                  {bfsRes.totalSteps} qadam
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-100">
                  {dfsRes.totalSteps} qadam
                </td>
              </tr>
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-5 text-slate-300 font-medium">
                  Topilgan yo‘l
                </td>
                <td className="py-3.5 px-5 text-xs text-slate-200 max-w-sm">
                  {formatPath(bfsRes.path)}
                </td>
                <td className="py-3.5 px-5 text-xs text-slate-200 max-w-sm">
                  {formatPath(dfsRes.path)}
                </td>
              </tr>
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-5 text-slate-300 font-medium">
                  Yo‘l uzunligi
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-emerald-400 font-semibold">
                  {bfsRes.found ? `${bfsRes.pathLength} qirra` : '—'}
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-100 font-semibold">
                  {dfsRes.found ? `${dfsRes.pathLength} qirra` : '—'}
                </td>
              </tr>
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-5 text-slate-300 font-medium">
                  Ma’lumotlar tuzilmasi
                </td>
                <td className="py-3.5 px-5 text-cyan-300 font-mono text-xs">
                  Queue (Navbat · FIFO)
                </td>
                <td className="py-3.5 px-5 text-purple-300 font-mono text-xs">
                  Stack (Stek · LIFO)
                </td>
              </tr>
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-5 text-slate-300 font-medium">
                  Eng qisqa yo‘l
                </td>
                <td className="py-3.5 px-5 text-emerald-400 text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    Vaznsiz grafda kafolatlanadi
                  </span>
                </td>
                <td className="py-3.5 px-5 text-amber-400 text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <X className="w-4 h-4" />
                    Kafolatlanmaydi
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Visual Diagram + Traversal Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Ko‘rsatkichlar diagrammasi
            </h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" />
                BFS
              </span>
              <span className="inline-flex items-center gap-1.5 text-purple-300">
                <span className="w-2.5 h-2.5 rounded-xs bg-purple-500" />
                DFS
              </span>
            </div>
          </div>

          <div className="space-y-4 pt-1">
            {chartBars.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{item.label}</span>
                  <span className="font-mono tabular-nums text-slate-400">
                    BFS: {item.bfs} / DFS: {item.dfs}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 bg-[#0B1120] rounded overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 rounded transition-all duration-300"
                      style={{
                        width: `${Math.max(4, (item.bfs / maxMetric) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="h-3 bg-[#0B1120] rounded overflow-hidden">
                    <div
                      className="h-full bg-purple-500 rounded transition-all duration-300"
                      style={{
                        width: `${Math.max(4, (item.dfs / maxMetric) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Tekshirish tartibi (Traversal Order)
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <div className="text-cyan-400 font-medium mb-1.5">
                BFS tartibi ({bfsRes.traversalOrder.length} ta tugun)
              </div>
              <div className="p-3 rounded-lg bg-[#0B1120] border border-slate-800 flex flex-wrap items-center gap-1 text-slate-300">
                {bfsRes.traversalOrder.map((id, i) => (
                  <span key={`${id}_${i}`} className="inline-flex items-center gap-1">
                    <span className="font-mono">
                      {locMap[id]?.roomNumber || locMap[id]?.name || id}
                    </span>
                    {i < bfsRes.traversalOrder.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-slate-600" />
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-purple-400 font-medium mb-1.5">
                DFS tartibi ({dfsRes.traversalOrder.length} ta tugun)
              </div>
              <div className="p-3 rounded-lg bg-[#0B1120] border border-slate-800 flex flex-wrap items-center gap-1 text-slate-300">
                {dfsRes.traversalOrder.map((id, i) => (
                  <span key={`${id}_${i}`} className="inline-flex items-center gap-1">
                    <span className="font-mono">
                      {locMap[id]?.roomNumber || locMap[id]?.name || id}
                    </span>
                    {i < dfsRes.traversalOrder.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-slate-600" />
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
