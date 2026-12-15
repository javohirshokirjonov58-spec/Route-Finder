import { useEffect } from 'react';
import { GitBranch } from 'lucide-react';
import { AlgorithmControls } from '../components/AlgorithmControls';
import { MapView } from '../components/MapView';
import { RoutePanel } from '../components/RoutePanel';
import { useGraphStore } from '../store/graphStore';

export function BFSPage() {
  const { result, computeRoute } = useGraphStore();

  useEffect(() => {
    if (!result || result.algorithm !== 'BFS') {
      computeRoute('BFS', { autoPlay: true });
    }
  }, [result, computeRoute]);

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1440px] mx-auto">
      <section className="bg-[#111827] border border-cyan-500/30 rounded-xl p-4 lg:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
            <GitBranch className="w-4 h-4" />
            <span>Breadth-First Search · Queue (FIFO)</span>
          </div>
          <h2 className="font-display text-lg font-bold text-slate-50">
            Kenglik bo‘yicha qidirish (BFS Navigation)
          </h2>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            BFS boshlang‘ich tugundan boshlab avval barcha bevosita qo‘shnilarni Queue (Navbat) ga qo‘shadi
            va qatlam-baqatlam tekshiradi. Manzil topilishi bilan eng kam qirrali yo‘l kafolatlanadi.
          </p>
        </div>
        <div className="text-xs font-mono text-cyan-300 bg-[#0B1120] border border-slate-800 rounded-lg px-3.5 py-2 shrink-0">
          Vaqt: O(V + E) · Tuzilma: Queue
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          <MapView defaultMode="flow" />
          <AlgorithmControls accent="cyan" />
        </div>
        <div className="xl:col-span-4">
          <RoutePanel lockedAlgorithm="BFS" />
        </div>
      </div>
    </div>
  );
}
