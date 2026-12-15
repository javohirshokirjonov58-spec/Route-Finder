import { useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
} from 'lucide-react';
import { useGraphStore } from '../store/graphStore';

interface AlgorithmControlsProps {
  accent?: 'indigo' | 'cyan' | 'purple';
}

export function AlgorithmControls({ accent = 'indigo' }: AlgorithmControlsProps) {
  const {
    result,
    currentStepIndex,
    isPlaying,
    playbackSpeedMs,
    setIsPlaying,
    stepForward,
    stepBackward,
    setCurrentStepIndex,
    resetPlayback,
    setPlaybackSpeedMs,
  } = useGraphStore();

  useEffect(() => {
    if (!isPlaying || !result || result.steps.length === 0) return;

    const timer = window.setInterval(() => {
      stepForward();
    }, playbackSpeedMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSpeedMs, result, stepForward]);

  if (!result || result.steps.length === 0) {
    return null;
  }

  const total = result.steps.length;
  const activeStep = result.steps[currentStepIndex];

  const accentBtn =
    accent === 'cyan'
      ? 'bg-cyan-600 hover:bg-cyan-500'
      : accent === 'purple'
      ? 'bg-purple-600 hover:bg-purple-500'
      : 'bg-indigo-600 hover:bg-indigo-500';

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetPlayback}
            aria-label="Animatsiyani boshiga qaytarish"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={stepBackward}
            disabled={currentStepIndex === 0}
            aria-label="Oldingi qadam"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isPlaying && currentStepIndex >= total - 1) {
                setCurrentStepIndex(0);
              }
              setIsPlaying(!isPlaying);
            }}
            aria-label={isPlaying ? 'Pauza' : 'Ijro etish'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${accentBtn} text-white text-xs font-medium transition-colors whitespace-nowrap`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pauza</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>{currentStepIndex >= total - 1 ? 'Qayta ijro' : 'Ijro etish'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={stepForward}
            disabled={currentStepIndex >= total - 1}
            aria-label="Keyingi qadam"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs">
            {[
              { label: '0.5x', ms: 1000 },
              { label: '1x', ms: 550 },
              { label: '2x', ms: 240 },
            ].map((spd) => (
              <button
                key={spd.label}
                type="button"
                onClick={() => setPlaybackSpeedMs(spd.ms)}
                className={`px-2 py-1 rounded-md font-mono tabular-nums transition-colors ${
                  playbackSpeedMs === spd.ms
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono tabular-nums text-slate-300">
            Qadam {currentStepIndex + 1} / {total}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="step-scrubber" className="sr-only">
          Algoritm qadami slayderi
        </label>
        <input
          id="step-scrubber"
          type="range"
          min={0}
          max={Math.max(0, total - 1)}
          value={currentStepIndex}
          onChange={(e) => {
            setIsPlaying(false);
            setCurrentStepIndex(Number(e.target.value));
          }}
          className="w-full accent-indigo-500 cursor-pointer"
        />
        {activeStep && (
          <p
            className={`text-xs leading-relaxed ${
              activeStep.isBacktrack ? 'text-amber-300' : 'text-slate-300'
            }`}
          >
            {activeStep.message}
          </p>
        )}
      </div>
    </div>
  );
}
