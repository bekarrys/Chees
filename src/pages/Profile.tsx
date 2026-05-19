import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getUserProfile } from "../firebase/users";
import { getUserGames } from "../firebase/games";
import { Card } from "../components/UI/Card";
import { Button } from "../components/UI/Button";
import type { UserProfile, GameRecord } from "../types";

function StatBlock({ value, label, color = "text-[#f8f9fa]" }: { value: number | string; label: string; color?: string }) {
  return (
    <div className="text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-[#94a3b8] mt-0.5">{label}</p>
    </div>
  );
}

export function Profile() {
  const { user, logout } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [games,   setGames]   = useState<GameRecord[]>([]);

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid).then((p) => { if (p) setProfile(p); });
    getUserGames(user.uid).then(setGames);
  }, [user]);

  if (!user) {
    return (
      <main className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa] flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-[#94a3b8]">Войдите, чтобы увидеть профиль</p>
          <Link to="/login"><Button>Войти</Button></Link>
        </div>
      </main>
    );
  }

  const winRate = profile && profile.stats.totalGames > 0
    ? Math.round((profile.stats.wins / profile.stats.totalGames) * 100)
    : 0;

  return (
    <main className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa] p-4 md:p-6">
      <div className="max-w-2xl mx-auto space-y-4">

        {/* User header */}
        <Card className="flex items-center gap-4">
          <img
            loading="lazy"
            width={64}
            height={64}
            src={user.photoURL ?? `https://api.dicebear.com/9.x/initials/svg?seed=${user.displayName}`}
            alt={user.displayName ?? "Аватар"}
            className="w-16 h-16 rounded-full bg-[#16213e] border-2 border-[#e94560]/30 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-[#f8f9fa] truncate">
              {profile?.displayName ?? user.displayName ?? "Игрок"}
            </h1>
            <p className="text-sm text-[#94a3b8]">@{profile?.username ?? "—"}</p>
            {profile?.city && (
              <p className="text-xs text-[#94a3b8]/60 mt-0.5">{profile.city}, {profile.country}</p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="shrink-0">
            Выйти
          </Button>
        </Card>

        {/* ELO */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="text-center">
            <p className="text-xs text-[#94a3b8] mb-1 uppercase tracking-widest">Blitz</p>
            <p className="text-3xl font-bold text-[#e94560]">{profile?.eloBlitz ?? 1200}</p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-[#94a3b8] mb-1 uppercase tracking-widest">Rapid</p>
            <p className="text-3xl font-bold text-[#e94560]">{profile?.eloRapid ?? 1200}</p>
          </Card>
        </div>

        {/* Stats */}
        {profile && (
          <Card>
            <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-4">Статистика</h2>
            <div className="grid grid-cols-4 gap-4">
              <StatBlock value={profile.stats.totalGames} label="Партий" />
              <StatBlock value={profile.stats.wins}   label="Побед"      color="text-green-400" />
              <StatBlock value={profile.stats.losses} label="Поражений"  color="text-[#e94560]" />
              <StatBlock value={`${winRate}%`}        label="Win rate"   color="text-yellow-400" />
            </div>
          </Card>
        )}

        {/* Game history */}
        <Card className="p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#16213e]">
            <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest">Последние партии</h2>
          </div>
          {games.length === 0 ? (
            <p className="text-[#94a3b8] text-sm text-center py-8">Партий пока нет</p>
          ) : (
            <div>
              {games.map((g, i) => {
                const isWin =
                  (g.whitePlayerId === user.uid && g.result === "1-0") ||
                  (g.blackPlayerId === user.uid && g.result === "0-1");
                const isDraw = g.result === "1/2-1/2";
                return (
                  <Link
                    key={g.id}
                    to={`/analysis?pgn=${encodeURIComponent(g.pgn)}&color=${
                      g.whitePlayerId === user.uid ? "white" : "black"
                    }`}
                    className={`flex items-center justify-between px-4 py-3 transition-colors duration-150 hover:bg-[#16213e] ${
                      i !== 0 ? "border-t border-[#16213e]" : ""
                    }`}
                  >
                    <span className="text-sm text-[#94a3b8]">
                      {g.mode === "ai" ? `AI (ур. ${g.aiLevel})` : g.mode} · {g.timeControl}
                    </span>
                    <span
                      className={`text-sm font-mono font-bold ${
                        isDraw ? "text-yellow-400" : isWin ? "text-green-400" : "text-[#e94560]"
                      }`}
                    >
                      {g.result}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

      </div>
    </main>
  );
}
