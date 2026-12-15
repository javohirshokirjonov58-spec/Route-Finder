import { useEffect } from 'react';
import { Info } from 'lucide-react';
import { AlgorithmControls } from '../components/AlgorithmControls';
import { MapView } from '../components/MapView';
import { RoutePanel } from '../components/RoutePanel';
import { useGraphStore } from '../store/graphStore';

export function RouteFinder() {
  const { result, activeAlgorithm, computeRoute } = useGraphStore();

  useEffect(() => {
    if (!result) {
      computeRoute(activeAlgorithm, { jumpToEnd: true });
    }
  }, [result, activeAlgorithm, computeRoute]);

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1440px] mx-auto">
      <div className="bg-[#111827] border border-slate-800 rounded-xl px-4 py-3 flex items-start sm:items-center gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 sm:mt-0" />
        <p>
          <strong>Eslatma:</strong> BFS vaznsiz grafda eng kam qirrali (tugunlar soni bo‘yicha eng qisqa) yo‘lni topadi;
          bu har doim metrlarda o‘lchanadigan eng qisqa jismoniy masofa degani emas.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          <MapView defaultMode="2d" />
          <AlgorithmControls />
        </div>
        <div className="xl:col-span-4">
          <RoutePanel />
        </div>
      </div>
    </div>
  );
}
