import { useCallback, useEffect, useRef, useState } from 'react';
import { getTodayFocusCount, incrementTodayFocusCount } from '../utils/timerStorage';

export type TimerMode = 'focus' | 'break';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export const FOCUS_DURATION_MS = 25 * 60 * 1000;
export const BREAK_DURATION_MS = 5 * 60 * 1000;

export function getDurationForMode(mode: TimerMode): number {
  return mode === 'focus' ? FOCUS_DURATION_MS : BREAK_DURATION_MS;
}

export function formatRemainingTime(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function useFocusTimer() {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [remainingMs, setRemainingMs] = useState<number>(FOCUS_DURATION_MS);
  const [todayCount, setTodayCount] = useState<number>(() => getTodayFocusCount());

  const endAtRef = useRef<number | null>(null);
  const completionRecordedRef = useRef<boolean>(false);
  const modeRef = useRef<TimerMode>(mode);
  const statusRef = useRef<TimerStatus>(status);
  const remainingRef = useRef<number>(remainingMs);

  modeRef.current = mode;
  statusRef.current = status;
  remainingRef.current = remainingMs;

  const completeActiveSession = useCallback(() => {
    endAtRef.current = null;
    setRemainingMs(0);
    setStatus('completed');

    if (!completionRecordedRef.current) {
      completionRecordedRef.current = true;
      if (modeRef.current === 'focus') {
        const updated = incrementTodayFocusCount();
        setTodayCount(updated);
      }
    }
  }, []);

  const syncWithWallClock = useCallback(() => {
    setTodayCount(getTodayFocusCount());

    if (statusRef.current !== 'running' || endAtRef.current === null) {
      return;
    }

    const nextRemaining = Math.max(0, endAtRef.current - Date.now());
    if (nextRemaining <= 0) {
      completeActiveSession();
    } else {
      setRemainingMs(nextRemaining);
    }
  }, [completeActiveSession]);

  useEffect(() => {
    if (status !== 'running') {
      return;
    }

    const intervalId = window.setInterval(() => {
      syncWithWallClock();
    }, 200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [status, syncWithWallClock]);

  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      syncWithWallClock();
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('pageshow', handleVisibilityOrFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('pageshow', handleVisibilityOrFocus);
    };
  }, [syncWithWallClock]);

  useEffect(() => {
    const baseTitle = '프레임타임 | 작업 집중 타이머';
    if (status === 'running') {
      const modeLabel = mode === 'focus' ? '집중' : '휴식';
      document.title = `${formatRemainingTime(remainingMs)} · ${modeLabel} · 프레임타임`;
    } else if (status === 'completed') {
      const doneLabel = mode === 'focus' ? '집중 완료' : '휴식 완료';
      document.title = `${doneLabel} · 프레임타임`;
    } else {
      document.title = baseTitle;
    }
  }, [mode, remainingMs, status]);

  const start = useCallback(() => {
    if (statusRef.current === 'running') {
      return;
    }
    const baseMs =
      remainingRef.current > 0 && statusRef.current !== 'completed'
        ? remainingRef.current
        : getDurationForMode(modeRef.current);

    completionRecordedRef.current = false;
    endAtRef.current = Date.now() + baseMs;
    setRemainingMs(baseMs);
    setStatus('running');
  }, []);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') {
      return;
    }
    const exactRemaining =
      endAtRef.current !== null
        ? Math.max(0, endAtRef.current - Date.now())
        : remainingRef.current;

    endAtRef.current = null;
    if (exactRemaining <= 0) {
      completeActiveSession();
    } else {
      setRemainingMs(exactRemaining);
      setStatus('paused');
    }
  }, [completeActiveSession]);

  const reset = useCallback(() => {
    endAtRef.current = null;
    completionRecordedRef.current = false;
    const duration = getDurationForMode(modeRef.current);
    setRemainingMs(duration);
    setStatus('idle');
  }, []);

  const switchMode = useCallback((nextMode: TimerMode) => {
    endAtRef.current = null;
    completionRecordedRef.current = false;
    const duration = getDurationForMode(nextMode);
    setMode(nextMode);
    setRemainingMs(duration);
    setStatus('idle');
  }, []);

  const startModeSession = useCallback((nextMode: TimerMode) => {
    const duration = getDurationForMode(nextMode);
    completionRecordedRef.current = false;
    endAtRef.current = Date.now() + duration;
    setMode(nextMode);
    setRemainingMs(duration);
    setStatus('running');
  }, []);

  const totalMs = getDurationForMode(mode);
  const progressRatio = totalMs > 0 ? Math.min(1, Math.max(0, remainingMs / totalMs)) : 0;

  return {
    mode,
    status,
    remainingMs,
    totalMs,
    progressRatio,
    todayCount,
    formattedTime: formatRemainingTime(remainingMs),
    start,
    pause,
    reset,
    switchMode,
    startModeSession,
  };
}
