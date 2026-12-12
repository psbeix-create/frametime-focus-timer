import { TimerMode, TimerStatus } from '../hooks/useFocusTimer';

interface CircularTimerProps {
  mode: TimerMode;
  status: TimerStatus;
  formattedTime: string;
  progressRatio: number;
}

const VIEWBOX_SIZE = 320;
const CENTER = VIEWBOX_SIZE / 2;
const RADIUS = 132;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const TICK_COUNT = 60;

const STATUS_LABELS: Record<TimerStatus, string> = {
  idle: '준비됨',
  running: '진행 중',
  paused: '일시정지',
  completed: '완료',
};

export function CircularTimer({
  mode,
  status,
  formattedTime,
  progressRatio,
}: CircularTimerProps) {
  const clampedRatio = Math.min(1, Math.max(0, progressRatio));
  const strokeDashoffset = CIRCUMFERENCE * (1 - clampedRatio);
  const modeLabel = mode === 'focus' ? '25분 집중' : '5분 휴식';
  const statusLabel = STATUS_LABELS[status];
  const gradientId = mode === 'focus' ? 'frametime-focus-grad' : 'frametime-break-grad';

  return (
    <div className="relative mx-auto flex w-[256px] h-[256px] sm:w-[320px] sm:h-[320px] items-center justify-center select-none">
      <svg
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        className="h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="frametime-focus-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="frametime-break-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>

        {/* Subtle dial tick marks */}
        {Array.from({ length: TICK_COUNT }).map((_, index) => {
          const angle = (index / TICK_COUNT) * Math.PI * 2;
          const isMajor = index % 5 === 0;
          const innerR = isMajor ? RADIUS + 13 : RADIUS + 15;
          const outerR = RADIUS + 19;
          const x1 = CENTER + innerR * Math.cos(angle);
          const y1 = CENTER + innerR * Math.sin(angle);
          const x2 = CENTER + outerR * Math.cos(angle);
          const y2 = CENTER + outerR * Math.sin(angle);

          return (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isMajor ? '#31446D' : '#1B2947'}
              strokeWidth={isMajor ? 1.75 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Base track circle */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="#15213D"
          strokeWidth={11}
        />

        {/* Active progress ring */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          className="transition-[stroke-dashoffset] duration-200 ease-linear"
        />
      </svg>

      {/* Center readout */}
      <div
        role="timer"
        aria-label={`${modeLabel} ${statusLabel}, 남은 시간 ${formattedTime}`}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
      >
        <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-300">
          <span>{modeLabel}</span>
          <span className="mx-1.5 text-slate-500" aria-hidden="true">
            ·
          </span>
          <span
            className={
              status === 'completed'
                ? 'text-violet-300 font-semibold'
                : status === 'running'
                  ? mode === 'focus'
                    ? 'text-blue-300 font-semibold'
                    : 'text-violet-300 font-semibold'
                  : 'text-slate-400'
            }
          >
            {statusLabel}
          </span>
        </p>

        <div className="mt-2 sm:mt-3 text-[3.35rem] sm:text-[4.35rem] font-bold leading-none tracking-[-0.03em] text-white tabular-timer">
          {formattedTime}
        </div>

        <p className="mt-2.5 sm:mt-3 text-xs text-slate-400 tabular-timer">
          {mode === 'focus' ? '목표 25:00' : '목표 05:00'}
        </p>
      </div>
    </div>
  );
}
