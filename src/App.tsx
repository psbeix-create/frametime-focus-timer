import { KeyboardEvent } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { CircularTimer } from './components/CircularTimer';
import { TimerMode, useFocusTimer } from './hooks/useFocusTimer';

export default function App() {
  const {
    mode,
    status,
    remainingMs,
    totalMs,
    progressRatio,
    todayCount,
    formattedTime,
    start,
    pause,
    reset,
    switchMode,
    startModeSession,
  } = useFocusTimer();

  const isRunning = status === 'running';
  const isCompleted = status === 'completed';
  const isAtInitialIdle = status === 'idle' && remainingMs === totalMs;

  const handleModeKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: TimerMode) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next: TimerMode = current === 'focus' ? 'break' : 'focus';
      switchMode(next);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#080D1A] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-[#192644] bg-[#080D1A]/95">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              프레임타임
            </h1>
            <span
              className="hidden sm:inline text-xs font-medium text-slate-400 whitespace-nowrap shrink-0"
              aria-hidden="true"
            >
              작업 집중 타이머
            </span>
          </div>

          <div
            className="text-xs sm:text-sm font-medium text-slate-300 whitespace-nowrap shrink-0 tabular-timer"
            aria-label={`오늘 완료한 집중 세션 ${todayCount}회`}
          >
            <span className="text-slate-400">오늘 완료한 집중</span>
            <span className="mx-1.5 text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-blue-300">{todayCount}회</span>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:px-8 sm:py-10">
        <section
          aria-label="집중 타이머"
          className="w-full max-w-xl rounded-2xl border border-[#1B2A4A] bg-[#0D1528] p-5 sm:p-10 shadow-2xl shadow-black/40"
        >
          {/* Context line */}
          <p className="text-center text-xs sm:text-sm text-slate-400">
            Blender · 디자인 작업을 위한 25분 집중 / 5분 휴식 리듬
          </p>

          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="타이머 모드 선택"
            className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-[#080D1A] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'focus'}
              onClick={() => switchMode('focus')}
              onKeyDown={(e) => handleModeKeyDown(e, 'focus')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D1A] ${
                mode === 'focus'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#121D36] hover:text-white'
              }`}
            >
              25분 집중
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'break'}
              onClick={() => switchMode('break')}
              onKeyDown={(e) => handleModeKeyDown(e, 'break')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D1A] ${
                mode === 'break'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#121D36] hover:text-white'
              }`}
            >
              5분 휴식
            </button>
          </div>

          {/* Circular Timer Focal Anchor */}
          <div className="my-7 sm:my-9">
            <CircularTimer
              mode={mode}
              status={status}
              formattedTime={formattedTime}
              progressRatio={progressRatio}
            />
          </div>

          {/* Controls / Post-Completion Choice */}
          {!isCompleted ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={isRunning ? pause : start}
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm sm:text-base font-semibold text-white whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1528] ${
                  isRunning
                    ? 'bg-[#1A2848] border border-[#31487A] hover:bg-[#23345C]'
                    : mode === 'focus'
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500'
                      : 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>일시정지</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>시작</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={reset}
                disabled={isAtInitialIdle}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#24365D] bg-[#111C35] px-4 py-3 text-sm sm:text-base font-semibold text-slate-200 whitespace-nowrap transition-colors duration-150 hover:bg-[#19284B] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#111C35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1528]"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>초기화</span>
              </button>
            </div>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="border-t border-[#1E2E52] pt-5 text-center"
            >
              <p className="text-sm sm:text-base font-semibold text-white">
                {mode === 'focus'
                  ? '25분 집중 세션을 마쳤습니다.'
                  : '5분 휴식 세션을 마쳤습니다.'}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                {mode === 'focus'
                  ? `오늘 집중 ${todayCount}회가 기록되었습니다. 다음 세션을 선택하세요.`
                  : '다음 작업 또는 휴식을 버튼으로 직접 선택하세요.'}
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {mode === 'focus' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => startModeSession('break')}
                      className="min-h-[48px] rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:from-violet-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1528]"
                    >
                      5분 휴식 시작
                    </button>
                    <button
                      type="button"
                      onClick={() => startModeSession('focus')}
                      className="min-h-[48px] rounded-xl border border-[#2D4476] bg-[#162342] px-4 py-3 text-sm font-semibold text-slate-100 whitespace-nowrap transition-colors duration-150 hover:bg-[#1E2F57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1528]"
                    >
                      25분 집중 다시 시작
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => startModeSession('focus')}
                      className="min-h-[48px] rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:from-blue-500 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1528]"
                    >
                      25분 집중 시작
                    </button>
                    <button
                      type="button"
                      onClick={() => startModeSession('break')}
                      className="min-h-[48px] rounded-xl border border-[#2D4476] bg-[#162342] px-4 py-3 text-sm font-semibold text-slate-100 whitespace-nowrap transition-colors duration-150 hover:bg-[#1E2F57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1528]"
                    >
                      5분 휴식 다시 시작
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={reset}
                className="mt-3 min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                현재 타이머 초기화
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
