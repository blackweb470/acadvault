import { useEffect, useRef, useState } from 'react';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const WARNING_BEFORE_MS = 60 * 1000;

interface UseIdleTimeoutOptions {
  enabled: boolean;
  timeoutMs?: number;
  warningMs?: number;
  onTimeout: () => void;
}

export function useIdleTimeout({
  enabled,
  timeoutMs = FIFTEEN_MINUTES_MS,
  warningMs = WARNING_BEFORE_MS,
  onTimeout,
}: UseIdleTimeoutOptions) {
  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.floor(warningMs / 1000));
  const lastActivityRef = useRef<number>(Date.now());
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  const resetTimer = () => {
    lastActivityRef.current = Date.now();
    setShowWarning(false);
    setSecondsLeft(Math.floor(warningMs / 1000));
  };

  useEffect(() => {
    if (!enabled) {
      setShowWarning(false);
      return;
    }

    lastActivityRef.current = Date.now();

    const handleActivity = () => {
      // Only auto-reset if not currently showing the warning modal
      if (!showWarning) {
        lastActivityRef.current = Date.now();
      }
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
    ];
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }));

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const remaining = timeoutMs - elapsed;

      if (remaining <= 0) {
        setShowWarning(false);
        onTimeoutRef.current();
      } else if (remaining <= warningMs) {
        setShowWarning(true);
        setSecondsLeft(Math.ceil(remaining / 1000));
      } else {
        setShowWarning(false);
      }
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
      window.clearInterval(interval);
    };
  }, [enabled, timeoutMs, warningMs, showWarning]);

  return { showWarning, secondsLeft, resetTimer };
}
