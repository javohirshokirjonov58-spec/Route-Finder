import { useEffect } from 'react';
import { Layers, CornerDownLeft } from 'lucide-react';
import { AlgorithmControls } from '../components/AlgorithmControls';
import { MapView } from '../components/MapView';
import { RoutePanel } from '../components/RoutePanel';
import { useGraphStore } from '../store/graphStore';

export function DFSPage() {
  const { result, currentStepIndex, computeRoute } = useGraphStore();

  useEffect(() => {
    if (!result || result.algorithm !== 'DFS') {
      computeRoute('DFS', { autoPlay: true });
    }
  }, [result, computeRoute]);

  const activeStep =
    result && result.steps.length > 0
      ? result.steps[Math.min(currentStepIndex, result.steps.length - 1)]
      : null;

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1440px] mx-auto">
      <section className="bg-[#111827] border border-purple-500/30 rounded-xl p-4 lg:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold">
            <Layers className="w-4 h-4" />
            <span>Depth-First Search · Stack (LIFO)</span>
          </div>
          <h2 className="font-display text-lg font-bold text-slate-50">
            Chuqurlik bo‘yicha qidirish (DFS Navigation)
          </h2>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            DFS bir yo‘nalishda imkon qadar chuqurroq kirib boradi. Berk ko‘chaga duch kelganda Stack
            yordamida orqaga qaytadi (backtracking). Topilgan yo‘l eng qisqa bo‘lishi shart emas.
          </p>
        </div>
        <div className="text-xs font-mono text-purple-300 bg-[#0B1120] border border-slate-800 rounded-lg px-3.5 py-2 shrink-0">
          Vaqt: O(V + E) · Tuzilma: Stack
        </div>
      </section>

      {activeStep?.isBacktrack && (
        <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl px-4 py-2.5 flex items-center gap-2.5 text-xs text-amber-200">
          <CornerDownLeft className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Orqaga qaytish (Backtracking):</strong> Oldingi tarmoqda manzil topilmadi, algoritm stekdan keyingi ochiq shoxobchaga qaytdi.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          <MapView defaultMode="flow" />
          <AlgorithmControls accent="purple" />
        </div>
        <div className="xl:col-span-4">
          <RoutePanel lockedAlgorithm="DFS" />
        </div>
      </div>
    </div>
  );
}
