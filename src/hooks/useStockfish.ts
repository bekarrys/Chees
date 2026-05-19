import { useEffect, useRef, useCallback } from "react";

export interface EvalResult {
  cp: number | null;
  mate: number | null;
  depth: number;
}

interface StockfishHook {
  getBestMove: (fen: string, skillLevel: number, depth?: number) => Promise<string>;
  getEval: (fen: string, depth?: number) => Promise<EvalResult>;
  terminate: () => void;
}

function parseScore(line: string): { cp: number | null; mate: number | null } | null {
  const cpMatch = line.match(/score cp (-?\d+)/);
  if (cpMatch) return { cp: parseInt(cpMatch[1]), mate: null };
  const mateMatch = line.match(/score mate (-?\d+)/);
  if (mateMatch) return { cp: null, mate: parseInt(mateMatch[1]) };
  return null;
}

export function useStockfish(): StockfishHook {
  // ── ALL hooks unconditionally at the top ───────────────────────────────────
  const workerRef = useRef<Worker | null>(null);
  const busyRef   = useRef(false);
  const queueRef  = useRef<Array<() => Promise<unknown>>>([]);

  const drain = useCallback(() => {
    if (busyRef.current || queueRef.current.length === 0) return;
    const task = queueRef.current.shift()!;
    busyRef.current = true;
    task().finally(() => {
      busyRef.current = false;
      drain();
    });
  }, []);

  useEffect(() => {
    // Reset queue state on every (re)mount — critical for React StrictMode which
    // mounts → unmounts → remounts, leaving busyRef=true from the first mount's
    // hung promise after the worker was terminated.
    busyRef.current = false;
    queueRef.current = [];
    try {
      const w = new Worker("/stockfish.js");
      workerRef.current = w;
      w.postMessage("uci");
    } catch {
      console.warn("Stockfish WebWorker unavailable — AI/eval disabled");
    }
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  // enqueue: push a task and kick the drain loop.
  // Uses `unknown` internally to avoid an unstable generic inside useCallback.
  const enqueue = useCallback(
    (factory: () => Promise<unknown>): Promise<unknown> =>
      new Promise((resolve, reject) => {
        queueRef.current.push(() => factory().then(resolve, reject));
        drain();
      }),
    [drain]
  );

  const getBestMove = useCallback(
    (fen: string, skillLevel: number, depth = 15): Promise<string> =>
      enqueue(() =>
        new Promise<string>((resolve) => {
          const worker = workerRef.current;
          if (!worker) { resolve("e2e4"); return; }

          const handler = (e: MessageEvent<string>) => {
            if (e.data.startsWith("bestmove")) {
              worker.removeEventListener("message", handler);
              resolve(e.data.split(" ")[1] ?? "e2e4");
            }
          };
          worker.addEventListener("message", handler);
          worker.postMessage(`setoption name Skill Level value ${skillLevel}`);
          worker.postMessage(`position fen ${fen}`);
          worker.postMessage(`go depth ${depth}`);
        })
      ) as Promise<string>,
    [enqueue]
  );

  const getEval = useCallback(
    (fen: string, depth = 12): Promise<EvalResult> =>
      enqueue(() =>
        new Promise<EvalResult>((resolve) => {
          const worker = workerRef.current;
          if (!worker) { resolve({ cp: 0, mate: null, depth: 0 }); return; }

          let latest: EvalResult = { cp: 0, mate: null, depth: 0 };

          const handler = (e: MessageEvent<string>) => {
            const line = e.data;
            const depthMatch = line.match(/info depth (\d+)/);
            if (depthMatch) {
              const parsed = parseScore(line);
              if (parsed) latest = { ...parsed, depth: parseInt(depthMatch[1]) };
            }
            if (line.startsWith("bestmove")) {
              worker.removeEventListener("message", handler);
              resolve(latest);
            }
          };
          worker.addEventListener("message", handler);
          worker.postMessage(`position fen ${fen}`);
          worker.postMessage(`go depth ${depth}`);
        })
      ) as Promise<EvalResult>,
    [enqueue]
  );

  const terminate = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  return { getBestMove, getEval, terminate };
}
