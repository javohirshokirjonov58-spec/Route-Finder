import { useState } from 'react';
import { Volume2, VolumeX, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { generateTurnByTurnInstructions, getLocationMap } from '../algorithms/graphUtils';
import { useGraphStore } from '../store/graphStore';

interface RoutePanelProps {
  lockedAlgorithm?: 'BFS' | 'DFS';
}

export function RoutePanel({ lockedAlgorithm }: RoutePanelProps) {
  const {
    locations,
    startId,
    targetId,
    activeAlgorithm,
    result,
    currentStepIndex,
    setStartId,
    setTargetId,
    setActiveAlgorithm,
    computeRoute,
  } = useGraphStore();

  const [isSpeaking, setIsSpeaking] = useState(false);

  const effectiveAlgo = lockedAlgorithm ?? activeAlgorithm;
  const locMap = getLocationMap(locations);

  const sortedLocations = [...locations].sort((a, b) => {
    if (a.floor !== b.floor) return a.floor - b.floor;
    return a.name.localeCompare(b.name);
  });

  const activeStep =
    result && result.steps.length > 0
      ? result.steps[Math.min(currentStepIndex, result.steps.length - 1)]
      : null;

  const isCompleted =
    Boolean(result?.found) &&
    Boolean(result && currentStepIndex >= result.steps.length - 1);

  const instructions =
    result && result.found
      ? generateTurnByTurnInstructions(result.path, locations)
      : [];

  const handleSpeakInstructions = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    if (instructions.length === 0) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      instructions.map((text, idx) => `${idx + 1}-qadam. ${text}`).join(' ')
    );
    utterance.lang = 'uz-UZ';
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <aside className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-5">
      <div className="space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-100">
          Yo‘nalish boshqaruvi
        </h2>

        <div className="space-y-2.5">
          <div>
            <label
              htmlFor="route-start-select"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Boshlang‘ich nuqta (Starting Point)
            </label>
            <select
              id="route-start-select"
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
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
              htmlFor="route-target-select"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Manzil (Destination)
            </label>
            <select
              id="route-target-select"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {sortedLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.floor}-qavat · {loc.name}
                </option>
              ))}
            </select>
          </div>

          {!lockedAlgorithm && (
            <div>
              <span className="block text-xs font-medium text-slate-400 mb-1.5">
                Algoritm
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B1120] border border-slate-800 rounded-lg">
                {(['BFS', 'DFS'] as const).map((algo) => (
                  <button
                    key={algo}
                    type="button"
                    onClick={() => setActiveAlgorithm(algo)}
                    className={`py-1.5 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      effectiveAlgo === algo
                        ? algo === 'BFS'
                          ? 'bg-cyan-600 text-white'
                          : 'bg-purple-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {algo} ({algo === 'BFS' ? 'Queue' : 'Stack'})
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => computeRoute(effectiveAlgo, { autoPlay: true })}
            className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium text-white transition-colors whitespace-nowrap ${
              effectiveAlgo === 'BFS'
                ? 'bg-cyan-600 hover:bg-cyan-500'
                : effectiveAlgo === 'DFS'
                ? 'bg-purple-600 hover:bg-purple-500'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {effectiveAlgo} bilan yo‘nalish topish
          </button>
        </div>
      </div>

      {result && result.error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{result.error}</span>
        </div>
      )}

      {result && activeStep && (
        <div className="space-y-4 pt-3 border-t border-slate-800/80">
          {/* Current Location & Metrics */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 rounded-lg bg-[#0B1120] border border-slate-800">
              <span className="text-slate-400">Hozirgi tugun</span>
              <p className="text-amber-300 font-medium mt-1 truncate">
                {locMap[activeStep.currentNodeId]?.name ?? activeStep.currentNodeId}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#0B1120] border border-slate-800">
              <span className="text-slate-400">Jami qadamlar</span>
              <p className="text-slate-100 font-mono font-semibold tabular-nums mt-1">
                {currentStepIndex + 1} / {result.totalSteps}
              </p>
            </div>
          </div>

          {/* Queue or Stack */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-300">
                {result.algorithm === 'BFS'
                  ? 'Queue (Navbat · FIFO)'
                  : 'Stack (Stek · LIFO)'}
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                {activeStep.frontier.length} ta
              </span>
            </div>
            <div className="min-h-[44px] max-h-28 overflow-y-auto p-2 rounded-lg bg-[#0B1120] border border-slate-800 flex flex-wrap gap-1.5">
              {activeStep.frontier.length > 0 ? (
                (result.algorithm === 'DFS'
                  ? [...activeStep.frontier].reverse()
                  : activeStep.frontier
                ).map((id, idx) => (
                  <span
                    key={`${id}_${idx}`}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      idx === 0
                        ? 'bg-blue-500/20 border-blue-500/50 text-blue-200'
                        : 'bg-slate-800/70 border-slate-700 text-slate-300'
                    }`}
                  >
                    {locMap[id]?.roomNumber || locMap[id]?.name || id}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-slate-500">Bo‘sh</span>
              )}
            </div>
          </div>

          {/* Visited & Traversal Order */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-300">
                Tekshirilgan joylar (Traversal Order)
              </span>
              <span className="font-mono tabular-nums text-emerald-400">
                {activeStep.traversalOrder.length} ta
              </span>
            </div>
            <div className="max-h-28 overflow-y-auto p-2 rounded-lg bg-[#0B1120] border border-slate-800 flex flex-wrap gap-1.5">
              {activeStep.traversalOrder.map((id, idx) => (
                <span
                  key={`${id}_${idx}`}
                  className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300"
                >
                  {idx + 1}. {locMap[id]?.roomNumber || locMap[id]?.name || id}
                </span>
              ))}
            </div>
          </div>

          {/* Final Path & Turn-by-turn */}
          {result.found && (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Topilgan yo‘l ({result.pathLength} qirra)
                </span>
                {instructions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSpeakInstructions}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 transition-colors"
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-red-400" />
                        <span>To‘xtatish</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Ovozli yo‘riqnoma</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1 text-xs">
                {result.path.map((id, idx) => (
                  <span key={`${id}_${idx}`} className="inline-flex items-center gap-1">
                    <span
                      className={`px-2 py-0.5 rounded border ${
                        isCompleted
                          ? 'bg-red-500/15 border-red-500/40 text-red-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      {locMap[id]?.name ?? id}
                    </span>
                    {idx < result.path.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-slate-500" />
                    )}
                  </span>
                ))}
              </div>

              <ol className="space-y-1.5 text-xs text-slate-300 bg-[#0B1120] border border-slate-800 rounded-lg p-3">
                {instructions.map((stepText, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono tabular-nums text-indigo-400 shrink-0">
                      {idx + 1}.
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
