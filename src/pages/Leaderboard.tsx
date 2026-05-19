import { useEffect, useState } from "react";
import { getLeaderboard } from "../firebase/users";
import { Card } from "../components/UI/Card";
import type { UserProfile } from "../types";

const MEDAL = ["🥇", "🥈", "🥉"];

export function Leaderboard() {
  const [ratingType, setRatingType] = useState<"eloBlitz" | "eloRapid">("eloBlitz");
  const [city,    setCity]    = useState("");
  const [players, setPlayers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getLeaderboard(ratingType, city || undefined)
      .then((res) => { if (!cancelled) setPlayers(res); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [ratingType, city]);

  return (
    <main className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa] p-4 md:p-6">
      <div className="max-w-2xl mx-auto space-y-5">

        <h1 className="text-2xl md:text-3xl font-bold">Рейтинговая таблица</h1>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <div
            className="flex rounded-xl overflow-hidden border border-[#16213e]"
            role="tablist"
            aria-label="Тип рейтинга"
          >
            {(["eloBlitz", "eloRapid"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={ratingType === t}
                onClick={() => setRatingType(t)}
                className={`px-5 py-2 text-sm font-medium transition-all duration-200 ${
                  ratingType === t
                    ? "bg-[#e94560] text-white"
                    : "text-[#94a3b8] hover:text-[#f8f9fa] hover:bg-[#16213e]"
                }`}
              >
                {t === "eloBlitz" ? "Blitz" : "Rapid"}
              </button>
            ))}
          </div>

          <input
            type="search"
            placeholder="Фильтр по городу..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Фильтр по городу"
            className="bg-[#1a1a2e] border border-[#16213e] rounded-xl px-4 py-2 text-sm text-[#f8f9fa] placeholder-[#94a3b8]/50 focus:outline-none focus:border-[#e94560]/60 transition-colors duration-200"
          />
        </div>

        {/* Table */}
        <Card className="p-0 overflow-hidden">
          {loading && (
            <p className="text-center text-[#94a3b8] py-10 text-sm">Загрузка...</p>
          )}
          {!loading && players.length === 0 && (
            <p className="text-center text-[#94a3b8] py-10 text-sm">Нет данных</p>
          )}
          <div>
            {players.map((p, i) => (
              <div
                key={p.uid}
                className={`flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-[#16213e] ${
                  i !== 0 ? "border-t border-[#16213e]" : ""
                }`}
              >
                <span className="w-8 text-center text-base shrink-0">
                  {i < 3 ? MEDAL[i] : <span className="text-[#94a3b8] text-sm font-mono">{i + 1}</span>}
                </span>
                <img
                  loading="lazy"
                  width={32}
                  height={32}
                  src={p.avatarUrl || `https://api.dicebear.com/9.x/initials/svg?seed=${p.displayName}`}
                  alt={p.displayName}
                  className="w-8 h-8 rounded-full bg-[#16213e] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#f8f9fa] truncate">{p.displayName}</p>
                  {p.city && <p className="text-xs text-[#94a3b8]">{p.city}</p>}
                </div>
                <span className="font-mono font-bold text-[#e94560] text-base tabular-nums">
                  {ratingType === "eloBlitz" ? p.eloBlitz : p.eloRapid}
                </span>
              </div>
            ))}
          </div>
        </Card>

      </div>
    </main>
  );
}
