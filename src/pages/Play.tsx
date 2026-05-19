import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/UI/Button";
import { Card } from "../components/UI/Card";
import type { TimeControl, GameMode } from "../types";

const TIME_CONTROLS: TimeControl[] = [
  { label: "Bullet 1+0",     minutes: 1,  increment: 0, key: "bullet"    },
  { label: "Blitz 3+2",      minutes: 3,  increment: 2, key: "blitz3"    },
  { label: "Blitz 5+0",      minutes: 5,  increment: 0, key: "blitz5"    },
  { label: "Rapid 10+0",     minutes: 10, increment: 0, key: "rapid"     },
  { label: "Classical 30+0", minutes: 30, increment: 0, key: "classical" },
];

type ColorChoice = "white" | "black" | "random";

const MODE_LABELS: Record<GameMode, string> = {
  ai:     "Против AI",
  local:  "Hot-Seat",
  online: "Онлайн",
  friend: "По ссылке",
};

const selectCls = (active: boolean) =>
  `py-2.5 px-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
    active
      ? "border-[#e94560] bg-[#e94560]/10 text-[#e94560]"
      : "border-[#16213e] bg-[#16213e]/50 text-[#94a3b8] hover:border-[#e94560]/30 hover:text-[#f8f9fa]"
  }`;

export function Play() {
  const navigate = useNavigate();
  const [mode, setMode]               = useState<GameMode>("ai");
  const [tc, setTc]                   = useState<TimeControl>(TIME_CONTROLS[1]);
  const [aiLevel, setAiLevel]         = useState(5);
  const [colorChoice, setColorChoice] = useState<ColorChoice>("white");

  function start() {
    const resolvedColor: "white" | "black" =
      colorChoice === "random"
        ? Math.random() < 0.5 ? "white" : "black"
        : colorChoice;

    const params = new URLSearchParams({
      mode,
      tc: tc.key,
      minutes: String(tc.minutes),
      increment: String(tc.increment),
      color: resolvedColor,
      ...(mode === "ai" ? { aiLevel: String(aiLevel) } : {}),
    });
    navigate(`/game?${params}`);
  }

  return (
    <main className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa] flex items-center justify-center px-4 py-8">
      <div className="max-w-lg w-full space-y-4">
        <h1 className="text-2xl md:text-3xl font-bold text-center text-[#f8f9fa]">Новая партия</h1>

        {/* Game mode */}
        <Card>
          <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-3">Режим игры</h2>
          <div className="grid grid-cols-2 gap-2">
            {(["ai", "local", "online", "friend"] as GameMode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={selectCls(mode === m)}>
                {MODE_LABELS[m]}
              </button>
            ))}
          </div>
        </Card>

        {/* Color choice (AI mode only) */}
        {mode === "ai" && (
          <Card>
            <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-3">Играть за</h2>
            <div className="grid grid-cols-3 gap-2">
              {([
                { value: "white",  label: "Белые",    icon: "♔" },
                { value: "black",  label: "Чёрные",   icon: "♚" },
                { value: "random", label: "Случайно", icon: "🎲" },
              ] as { value: ColorChoice; label: string; icon: string }[]).map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColorChoice(c.value)}
                  className={`${selectCls(colorChoice === c.value)} flex flex-col items-center gap-1`}
                >
                  <span className="text-2xl" aria-hidden="true">{c.icon}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Time control */}
        <Card>
          <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-3">Контроль времени</h2>
          <div className="grid grid-cols-3 gap-2">
            {TIME_CONTROLS.map((t) => (
              <button key={t.key} onClick={() => setTc(t)} className={selectCls(tc.key === t.key)}>
                {t.label}
              </button>
            ))}
          </div>
        </Card>

        {/* AI level */}
        {mode === "ai" && (
          <Card>
            <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-3">
              Уровень AI: <span className="text-[#e94560]">{aiLevel}</span>
            </h2>
            <input
              type="range"
              min={1}
              max={20}
              value={aiLevel}
              onChange={(e) => setAiLevel(Number(e.target.value))}
              className="w-full accent-[#e94560] h-1.5"
              aria-label="Уровень сложности AI"
            />
            <div className="flex justify-between text-xs text-[#94a3b8] mt-2">
              <span>Новичок</span>
              <span>Мастер</span>
            </div>
          </Card>
        )}

        <Button size="lg" className="w-full" onClick={start}>
          Начать игру
        </Button>
      </div>
    </main>
  );
}
