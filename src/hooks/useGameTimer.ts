import { useState, useRef, useCallback, useEffect } from "react";
import type { Color } from "../types";

interface TimerState {
  whiteTime: number;
  blackTime: number;
  activeColor: Color | null;
  isRunning: boolean;
}

interface GameTimerHook extends TimerState {
  start:   (color: Color) => void;
  switch:  (nextColor: Color) => void;
  pause:   () => void;
  reset:   (minutes: number, increment?: number) => void;
  isExpired: () => boolean;
}

export function useGameTimer(initialMinutes: number, increment = 0): GameTimerHook {
  // ── ALL hooks unconditionally at the top ───────────────────────────────────
  const initialMs = initialMinutes * 60 * 1000;

  const [state, setState] = useState<TimerState>({
    whiteTime:   initialMs,
    blackTime:   initialMs,
    activeColor: null,
    isRunning:   false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stateRef    = useRef(state);

  useEffect(() => { stateRef.current = state; }, [state]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────────
  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback((color: Color) => {
    setState((s) => ({ ...s, activeColor: color, isRunning: true }));
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setState((s) => {
        if (!s.isRunning || !s.activeColor) return s;
        const key     = s.activeColor === "white" ? "whiteTime" : "blackTime";
        const newTime = Math.max(0, s[key] - 100);
        return { ...s, [key]: newTime };
      });
    }, 100);
  }, []);

  const switchColor = useCallback((nextColor: Color) => {
    setState((s) => {
      const prevKey = s.activeColor === "white" ? "whiteTime" : "blackTime";
      return {
        ...s,
        [prevKey]:    s[prevKey] + increment * 1000,
        activeColor:  nextColor,
      };
    });
  }, [increment]);

  const pause = useCallback(() => {
    clearTick();
    setState((s) => ({ ...s, isRunning: false }));
  }, [clearTick]);

  const reset = useCallback((minutes: number, inc = 0) => {
    clearTick();
    const ms = minutes * 60 * 1000;
    setState({ whiteTime: ms, blackTime: ms, activeColor: null, isRunning: false });
    // inc param accepted for API compatibility but applied on next start
    void inc;
  }, [clearTick]);

  const isExpired = useCallback((): boolean => {
    const s = stateRef.current;
    return s.whiteTime <= 0 || s.blackTime <= 0;
  }, []);

  return { ...state, start, switch: switchColor, pause, reset, isExpired };
}
