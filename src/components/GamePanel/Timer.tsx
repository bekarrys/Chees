interface TimerProps {
  ms: number;
  active: boolean;
  label: string;
}

function padTwo(n: number) {
  return String(n).padStart(2, "0");
}

export function Timer({ ms, active, label }: TimerProps) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const isLow = ms < 30_000;

  return (
    <div
      className={`flex items-center justify-between px-4 py-2.5 rounded-xl font-mono text-xl font-bold transition-all duration-200 ${
        active
          ? isLow
            ? "bg-[#e94560] text-white animate-pulse shadow-[0_4px_12px_rgba(233,69,96,0.4)]"
            : "bg-[#16213e] text-[#f8f9fa] border border-[#e94560]/40 shadow-[0_2px_8px_rgba(233,69,96,0.15)]"
          : "bg-[#1a1a2e] text-[#94a3b8] border border-[#16213e]"
      }`}
    >
      <span className="text-xs font-sans font-medium opacity-70 tracking-wide uppercase">{label}</span>
      <span className="tabular-nums tracking-widest">
        {padTwo(minutes)}:{padTwo(seconds)}
      </span>
    </div>
  );
}
