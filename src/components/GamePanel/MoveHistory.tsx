import { useEffect, useRef } from "react";

interface MoveHistoryProps {
  moves: string[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export function MoveHistory({ moves, currentIndex, onSelect }: MoveHistoryProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [moves.length]);

  const pairs: [string, string | undefined][] = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push([moves[i], moves[i + 1]]);
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#1a1a2e] border border-[#16213e] rounded-xl p-2 font-mono text-sm max-h-48">
      {pairs.length === 0 && (
        <p className="text-center text-[#94a3b8] text-xs py-4">Ходов пока нет</p>
      )}
      {pairs.map(([white, black], i) => (
        <div key={i} className="flex gap-1 mb-0.5 items-center">
          <span className="text-[#94a3b8]/50 w-7 shrink-0 text-xs">{i + 1}.</span>
          <button
            onClick={() => onSelect(i * 2)}
            className={`px-1.5 py-0.5 rounded transition-colors duration-150 ${
              currentIndex === i * 2
                ? "bg-[#e94560] text-white"
                : "text-[#f8f9fa] hover:bg-[#16213e]"
            }`}
          >
            {white}
          </button>
          {black && (
            <button
              onClick={() => onSelect(i * 2 + 1)}
              className={`px-1.5 py-0.5 rounded transition-colors duration-150 ${
                currentIndex === i * 2 + 1
                  ? "bg-[#e94560] text-white"
                  : "text-[#f8f9fa] hover:bg-[#16213e]"
              }`}
            >
              {black}
            </button>
          )}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}
