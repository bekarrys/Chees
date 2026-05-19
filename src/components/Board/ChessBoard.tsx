 import { useState, useCallback } from "react";
import { Chessboard } from "react-chessboard";
import { Chess, type Square } from "chess.js";
import type { BoardTheme, Color } from "../../types";

interface ChessBoardProps {
  game: Chess;
  onMove: (from: Square, to: Square, promotion?: string) => boolean;
  playerColor?: Color;
  disabled?: boolean;
  theme?: BoardTheme;
  lastMove?: { from: Square; to: Square } | null;
}

const BOARD_THEMES: Record<string, BoardTheme> = {
  classic: { id: "classic", name: "Classic", lightSquare: "#f0d9b5", darkSquare: "#b58863" },
  wood:    { id: "wood",    name: "Wood",    lightSquare: "#e8c99a", darkSquare: "#8b5e3c" },
  ice:     { id: "ice",     name: "Ice",     lightSquare: "#dce9f3", darkSquare: "#6a9bc4" },
  neon:    { id: "neon",    name: "Neon",    lightSquare: "#1a1a2e", darkSquare: "#16213e", isPro: true },
};

export function ChessBoard({
  game,
  onMove,
  playerColor = "white",
  disabled = false,
  theme = BOARD_THEMES.classic,
  lastMove,
}: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [moveSquares, setMoveSquares] = useState<Record<string, { background: string }>>({});

  const getMoveDots = useCallback(
    (square: Square): Record<string, { background: string }> => {
      const moves = game.moves({ square, verbose: true });
      if (!moves.length) return {};
      const highlights: Record<string, { background: string }> = {};
      moves.forEach((m) => {
        highlights[m.to] = {
          background: game.get(m.to)
            ? "radial-gradient(circle, rgba(0,0,0,0.35) 85%, transparent 85%)"
            : "radial-gradient(circle, rgba(0,0,0,0.20) 25%, transparent 25%)",
        };
      });
      highlights[square] = { background: "rgba(255, 255, 0, 0.5)" };
      return highlights;
    },
    [game]
  );

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (disabled) return;

      // Second click: try to make a move
      if (selectedSquare) {
        // Clicking the same square again = deselect
        if (selectedSquare === square) {
          setSelectedSquare(null);
          setMoveSquares({});
          return;
        }
        const moved = onMove(selectedSquare, square);
        setSelectedSquare(null);
        setMoveSquares({});
        if (moved) return;

        // Move failed — maybe clicked own piece: re-select
        const piece = game.get(square);
        if (piece && piece.color === (playerColor === "white" ? "w" : "b")) {
          setSelectedSquare(square);
          setMoveSquares(getMoveDots(square));
        }
        return;
      }

      // First click: select piece
      const piece = game.get(square);
      const myColor = playerColor === "white" ? "w" : "b";
      if (piece && piece.color === myColor) {
        setSelectedSquare(square);
        setMoveSquares(getMoveDots(square));
      }
    },
    [disabled, selectedSquare, game, playerColor, onMove, getMoveDots]
  );

  const handleDragBegin = useCallback(
    (_: string, square: Square) => {
      if (disabled) return;
      setSelectedSquare(square);
      setMoveSquares(getMoveDots(square));
    },
    [disabled, getMoveDots]
  );

  const handleDrop = useCallback(
    (from: string, to: string): boolean => {
      setSelectedSquare(null);
      setMoveSquares({});
      return onMove(from as Square, to as Square);
    },
    [onMove]
  );

  // Build square styles
  const customSquareStyles: Record<string, { background: string }> = { ...moveSquares };

  if (lastMove) {
    customSquareStyles[lastMove.from] = { background: "rgba(255, 255, 0, 0.3)" };
    customSquareStyles[lastMove.to] = { background: "rgba(255, 255, 0, 0.3)" };
  }

  // King in check highlight
  if (game.inCheck()) {
    const board = game.board();
    for (const row of board) {
      for (const cell of row) {
        if (cell && cell.type === "k" && cell.color === game.turn()) {
          customSquareStyles[cell.square] = { background: "rgba(255, 0, 0, 0.55)" };
        }
      }
    }
  }

  return (
    <Chessboard
      options={{
        position: game.fen(),
        boardOrientation: playerColor,
        allowDragging: !disabled,

        canDragPiece: ({ piece }: { piece: any }) => {
          const myColor = playerColor === "white" ? "w" : "b";
          const pieceStr = typeof piece === "string" ? piece : String(piece);
          return pieceStr[0] === myColor;
        },

        onSquareClick: ({ square }: { square: string }) => {
          handleSquareClick(square as Square);
        },

        onPieceDrag: ({ square }: any) => {
          const sq = square as Square | undefined;
          if (sq) handleDragBegin("", sq);
        },

        onPieceDrop: ({ sourceSquare, targetSquare }: any) => {
          return handleDrop(sourceSquare as Square, targetSquare as Square);
        },

        squareStyles: customSquareStyles as any,
        lightSquareStyle: { backgroundColor: theme.lightSquare } as any,
        darkSquareStyle: { backgroundColor: theme.darkSquare } as any,
      }}
    />
  );
}

export { BOARD_THEMES };
