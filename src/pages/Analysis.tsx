import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { MoveHistory } from "../components/GamePanel/MoveHistory";
import type { Color } from "../types";

export function Analysis() {
  const [params] = useSearchParams();
  const pgn         = decodeURIComponent(params.get("pgn") ?? "");
  const playerColor = (params.get("color") ?? "white") as Color;

  const moves = (() => {
    const c = new Chess();
    try { c.loadPgn(pgn); } catch { return []; }
    return c.history();
  })();

  const [currentIndex, setCurrentIndex] = useState(moves.length - 1);
  const [displayGame,  setDisplayGame]  = useState(() => {
    const c = new Chess();
    try { c.loadPgn(pgn); } catch { /* invalid pgn */ }
    return c;
  });

  function navigateHistory(index: number) {
    const c = new Chess();
    moves.slice(0, index + 1).forEach((m) => c.move(m));
    setDisplayGame(c);
    setCurrentIndex(index);
  }

  return (
    <main className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa] flex flex-col lg:flex-row gap-4 p-4 items-start justify-center">
      <div className="w-full max-w-[520px]">
        <Chessboard
          options={{
            position:         displayGame.fen(),
            boardOrientation: playerColor,
            allowDragging:    false,
          }}
        />
        <div className="mt-3">
          <MoveHistory moves={moves} currentIndex={currentIndex} onSelect={navigateHistory} />
        </div>
      </div>
    </main>
  );
}
