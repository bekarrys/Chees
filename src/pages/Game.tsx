import { useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Chess, type Square } from "chess.js";
import { ChessBoard } from "../components/Board/ChessBoard";
import { Timer } from "../components/GamePanel/Timer";
import { MoveHistory } from "../components/GamePanel/MoveHistory";
import { CapturedPieces } from "../components/GamePanel/CapturedPieces";
import { EvalBar } from "../components/GamePanel/EvalBar";
import { Modal } from "../components/UI/Modal";
import { Button } from "../components/UI/Button";
import { useStockfish, type EvalResult } from "../hooks/useStockfish";
import { useGameTimer } from "../hooks/useGameTimer";
import { useAuthStore } from "../store/authStore";
import { saveGame } from "../firebase/games";
import type { GameResult, Color } from "../types";

export function Game() {
  // ═══════════════════════════════════════════════════════════════════════════
  // ALL hooks are declared here, unconditionally, before any logic or return.
  // React requires a fixed, stable hook call count on every render.
  // ═══════════════════════════════════════════════════════════════════════════

  // 1. Router
  const [searchParams] = useSearchParams();
  const navigate        = useNavigate();

  // 2. Auth store
  const { user } = useAuthStore();

  // 3. Derive URL params — pure computation, NOT hooks
  const mode        = (searchParams.get("mode")      ?? "ai")     as "ai" | "local" | "online" | "friend";
  const minutes     =  Number(searchParams.get("minutes")         ?? "5");
  const inc         =  Number(searchParams.get("increment")       ?? "0");
  const aiLevel     =  Number(searchParams.get("aiLevel")         ?? "5");
  const playerColor = (searchParams.get("color")     ?? "white")  as Color;
  const tcLabel     = `${minutes}+${inc}`;

  // 4. Custom hooks (depend on params above, still unconditional)
  const stockfish = useStockfish();
  const timer     = useGameTimer(minutes, inc);

  // 5. Local state
  const [game,       setGame]       = useState(() => new Chess());
  const [history,    setHistory]    = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [result,     setResult]     = useState<GameResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [lastMove,   setLastMove]   = useState<{ from: Square; to: Square } | null>(null);
  const [viewColor,  setViewColor]  = useState<Color>(playerColor);
  const [evalResult, setEvalResult] = useState<EvalResult | null>(null);

  // 6. Stable refs — let callbacks read current values without re-creating
  const gameRef    = useRef(game);
  const historyRef = useRef(history);
  const resultRef  = useRef(result);
  const timerRef   = useRef(timer);

  // 7. Keep refs current after every render
  useEffect(() => {
    gameRef.current    = game;
    historyRef.current = history;
    resultRef.current  = result;
    timerRef.current   = timer;
  }, [game, history, result, timer]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Callbacks & effects — all hooks above this line
  // ═══════════════════════════════════════════════════════════════════════════

  // ── Finish game ────────────────────────────────────────────────────────────
  const finishGame = useCallback(async (res: GameResult) => {
    if (resultRef.current) return;
    setResult(res);
    setShowResult(true);
    timerRef.current.pause();
    if (user && mode !== "local") {
      saveGame({
        whitePlayerId: playerColor === "white" ? user.uid : "ai",
        blackPlayerId: playerColor === "black" ? user.uid : "ai",
        pgn:           gameRef.current.pgn(),
        result:        res,
        timeControl:   tcLabel,
        mode,
        aiLevel:       mode === "ai" ? aiLevel : null,
        isRated:       mode === "online",
      }).catch(console.error);
    }
  }, [user, mode, playerColor, aiLevel, tcLabel]);

  // ── Make move ──────────────────────────────────────────────────────────────
  // timer is read via timerRef → NOT in deps → makeMove stays stable across ticks
  const makeMove = useCallback((from: Square, to: Square, promotion = "q", isAI = false): boolean => {
    if (resultRef.current) return false;

    const currentGame = gameRef.current;

    if (mode === "ai" && !isAI) {
      const myColor = playerColor === "white" ? "w" : "b";
      if (currentGame.turn() !== myColor) return false;
    }

    const clone = new Chess(currentGame.fen());
    const move  = clone.move({ from, to, promotion });
    if (!move) return false;

    setGame(clone);
    setLastMove({ from, to });

    const newHistory = [...historyRef.current, move.san];
    setHistory(newHistory);
    setHistoryIdx(newHistory.length - 1);

    const t         = timerRef.current;
    const nextColor: Color = currentGame.turn() === "w" ? "black" : "white";
    if (t.activeColor === null) {
      t.start(nextColor);
    } else {
      t.switch(nextColor);
    }

    if (mode === "local") setViewColor(nextColor);

    if (clone.isGameOver()) {
      const res: GameResult = clone.isCheckmate()
        ? (clone.turn() === "w" ? "0-1" : "1-0")
        : "1/2-1/2";
      finishGame(res);
    }

    return true;
  }, [mode, playerColor, finishGame]);

  // ── Stockfish eval after every move ───────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    stockfish
      .getEval(game.fen(), 14)
      .then((ev) => {
        if (!cancelled) setEvalResult(ev);
      })
      .catch((e) => {
        // Avoid unhandled promise rejections and keep UI alive
        console.error(e);
        if (!cancelled) setEvalResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [game.fen()]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Stockfish AI move ─────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== "ai" || resultRef.current || game.isGameOver()) return;
    // Don't trigger AI moves while user is browsing history
    if (historyIdx < history.length - 1) return;
    const aiColor = playerColor === "white" ? "b" : "w";
    if (game.turn() !== aiColor) return;

    let cancelled = false;
    stockfish
      .getBestMove(game.fen(), aiLevel, 15)
      .then((best) => {
        if (cancelled || !best || best === "(none)") return;
        const from = best.slice(0, 2) as Square;
        const to = best.slice(2, 4) as Square;
        const promo = best[4] ?? "q";
        setTimeout(() => {
          if (!cancelled) makeMove(from, to, promo, true);
        }, 350);
      })
      .catch((e) => {
        // Avoid unhandled promise rejections and keep UI alive
        console.error(e);
      });

    return () => {
      cancelled = true;
    };
  }, [game.fen(), mode, result, historyIdx, history.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Timer expiry ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (result || timer.activeColor === null) return;
    if (timer.whiteTime <= 0) finishGame("0-1");
    if (timer.blackTime <= 0) finishGame("1-0");
  }, [timer.whiteTime, timer.blackTime, timer.activeColor, result, finishGame]);

  // ── History navigation (read-only replay) ─────────────────────────────────
  const navigateHistory = (idx: number) => {
    const chess = new Chess();
    try {
      history.slice(0, idx + 1).forEach((m) => {
        // chess.js returns null for illegal moves; guard to avoid crashes
        const r = chess.move(m);
        if (!r) throw new Error(`Illegal move in history: ${m}`);
      });
      setGame(chess);
      setHistoryIdx(idx);
    } catch (e) {
      console.error(e);
      // Keep previous UI state if replay fails
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  const boardOrientation: Color = mode === "local" ? viewColor : playerColor;
  const isReplay = historyIdx < history.length - 1;

  const topTime   = boardOrientation === "white" ? timer.blackTime : timer.whiteTime;
  const topActive = timer.activeColor === (boardOrientation === "white" ? "black" : "white");
  const botTime   = boardOrientation === "white" ? timer.whiteTime : timer.blackTime;
  const botActive = timer.activeColor === boardOrientation;

  const resultLabel =
    result === "1-0" ? "Белые победили!" :
    result === "0-1" ? "Чёрные победили!" : "Ничья";

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa] flex flex-col lg:flex-row items-start justify-center gap-4 p-4">

      {/* ── Eval bar (vertical, desktop) ── */}
      <div className="hidden lg:flex self-stretch">
        <EvalBar eval_={evalResult} orientation={boardOrientation} />
      </div>

      {/* ── Board column ── */}
      <div className="w-full max-w-[560px]">
        <CapturedPieces fen={game.fen()} color={boardOrientation === "white" ? "b" : "w"} />

        <div className="lg:hidden my-1">
          <EvalBar eval_={evalResult} orientation={boardOrientation} />
        </div>

        <div className="my-2">
          <ChessBoard
            key={boardOrientation}
            game={game}
            onMove={makeMove}
            playerColor={boardOrientation}
            disabled={!!result || isReplay}
            lastMove={lastMove}
          />
        </div>

        <CapturedPieces fen={game.fen()} color={boardOrientation === "white" ? "w" : "b"} />
      </div>

      {/* ── Side panel ── */}
      <div className="w-full max-w-xs flex flex-col gap-3">
        <Timer ms={topTime} active={topActive} label="Соперник" />

        <MoveHistory
          moves={history}
          currentIndex={historyIdx}
          onSelect={navigateHistory}
        />

        <Timer ms={botTime} active={botActive} label="Вы" />

        {isReplay && (
          <p className="text-xs text-yellow-400 text-center bg-yellow-400/10 border border-yellow-400/20 rounded-lg px-2 py-1.5">
            Просмотр — кликните на последний ход, чтобы вернуться
          </p>
        )}

        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            disabled={!!result}
            onClick={() => finishGame(playerColor === "white" ? "0-1" : "1-0")}
          >
            Сдаться
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              navigate(`/analysis?pgn=${encodeURIComponent(game.pgn())}&color=${playerColor}`)
            }
          >
            Разбор партии
          </Button>
        </div>
      </div>

      {/* ── Result modal ── */}
      <Modal open={showResult} title={resultLabel}>
        <div className="space-y-3">
          <Button className="w-full" onClick={() => navigate("/play")}>
            Новая партия
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() =>
              navigate(`/analysis?pgn=${encodeURIComponent(gameRef.current.pgn())}&color=${playerColor}`)
            }
          >
            Разобрать партию
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => navigate("/")}>
            На главную
          </Button>
        </div>
      </Modal>
    </div>
  );
}
