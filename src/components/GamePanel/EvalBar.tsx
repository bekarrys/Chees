import type { EvalResult } from "../../hooks/useStockfish";

interface EvalBarProps {
  eval_: EvalResult | null;
  orientation?: "white" | "black";
}

function cpToPercent(cp: number): number {
  return 50 + 50 * Math.tanh(cp / 400);
}

function formatScore(e: EvalResult): string {
  if (e.mate !== null) {
    return e.mate > 0 ? `M${e.mate}` : `-M${Math.abs(e.mate)}`;
  }
  if (e.cp !== null) {
    const pawns = e.cp / 100;
    return pawns >= 0 ? `+${pawns.toFixed(1)}` : pawns.toFixed(1);
  }
  return "0.0";
}

export function EvalBar({ eval_, orientation = "white" }: EvalBarProps) {
  if (!eval_) return null;

  const whitePercent =
    eval_.mate !== null
      ? eval_.mate > 0 ? 95 : 5
      : cpToPercent(eval_.cp ?? 0);

  const bottomPercent = orientation === "white" ? whitePercent : 100 - whitePercent;
  const score = formatScore(eval_);
  const isWhiteAhead = eval_.mate !== null ? eval_.mate > 0 : (eval_.cp ?? 0) >= 0;

  return (
    <div className="flex items-center gap-2">
      {/* Vertical bar (desktop) */}
      <div className="relative w-3 h-full min-h-[200px] bg-[#16213e] rounded-lg overflow-hidden flex flex-col-reverse hidden lg:flex">
        <div
          className="bg-[#f8f9fa] transition-all duration-500 ease-in-out"
          style={{ height: `${bottomPercent}%` }}
        />
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#94a3b8]/20" />
      </div>

      {/* Horizontal bar (mobile) */}
      <div className="w-full lg:hidden">
        <div className="relative h-2.5 bg-[#16213e] rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-[#f8f9fa] transition-all duration-500 ease-in-out rounded-full"
            style={{ width: `${whitePercent}%` }}
          />
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className={`font-mono ${isWhiteAhead ? "text-[#f8f9fa]" : "text-[#94a3b8]/40"}`}>
            {isWhiteAhead ? score : ""}
          </span>
          <span className={`font-mono ${!isWhiteAhead ? "text-[#94a3b8]" : "text-[#94a3b8]/40"}`}>
            {!isWhiteAhead ? score : ""}
          </span>
        </div>
      </div>

      <span className="hidden lg:block text-xs font-mono text-[#94a3b8] whitespace-nowrap">{score}</span>
    </div>
  );
}
