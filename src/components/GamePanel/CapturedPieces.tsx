const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const PIECE_UNICODE: Record<string, string> = {
  wP: "♙", wN: "♘", wB: "♗", wR: "♖", wQ: "♕",
  bP: "♟", bN: "♞", bB: "♝", bR: "♜", bQ: "♛",
};

interface CapturedPiecesProps {
  fen: string;
  color: "w" | "b";
}

function countPieces(fen: string) {
  const board = fen.split(" ")[0];
  const counts: Record<string, number> = {};
  for (const ch of board) {
    if (ch.match(/[pnbrqPNBRQ]/)) {
      counts[ch] = (counts[ch] ?? 0) + 1;
    }
  }
  return counts;
}

const START: Record<string, number> = { P: 8, N: 2, B: 2, R: 2, Q: 1, p: 8, n: 2, b: 2, r: 2, q: 1 };

export function CapturedPieces({ fen, color }: CapturedPiecesProps) {
  const on = countPieces(fen);
  const captured: string[] = [];
  let score = 0;

  Object.entries(START).forEach(([piece, startCount]) => {
    const isOpponent = color === "w" ? piece === piece.toLowerCase() : piece === piece.toUpperCase();
    if (!isOpponent) return;
    const onBoard = on[piece] ?? 0;
    const diff = startCount - onBoard;
    for (let i = 0; i < diff; i++) {
      const key = (color === "w" ? "w" : "b") + piece.toUpperCase();
      captured.push(PIECE_UNICODE[key] ?? "");
      score += PIECE_VALUES[piece.toLowerCase()] ?? 0;
    }
  });

  return (
    <div className="flex items-center gap-1 min-h-6">
      <span className="text-base leading-none">{captured.join("")}</span>
      {score > 0 && <span className="text-xs text-green-400 font-mono">+{score}</span>}
    </div>
  );
}
