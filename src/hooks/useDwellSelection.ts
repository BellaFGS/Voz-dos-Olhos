import { useEffect, useRef, useState } from 'react';

/**
 * Seleção por permanência: nesta versão, o foco pode ser simulado
 * com mouse/teclado. O rastreador ocular real será conectado depois.
 */
export function useDwellSelection(durationMs: number, onSelect: () => void) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const startedAt = useRef(0);

  const start = () => {
    window.clearInterval(timer.current);
    startedAt.current = Date.now();
    setProgress(0);
    timer.current = window.setInterval(() => {
      const next = Math.min(100, ((Date.now() - startedAt.current) / durationMs) * 100);
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer.current);
        onSelect();
        setProgress(0);
      }
    }, 40);
  };

  const cancel = () => {
    window.clearInterval(timer.current);
    setProgress(0);
  };

  useEffect(() => () => window.clearInterval(timer.current), []);
  return { progress, start, cancel };
}