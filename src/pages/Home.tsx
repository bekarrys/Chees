import { Link } from "react-router-dom";
import { Button } from "../components/UI/Button";
import { useAuthStore } from "../store/authStore";

const FEATURES = [
  { icon: "🤖", title: "AI-противник",  desc: "Stockfish на 20 уровнях сложности — от новичка до гроссмейстера" },
  { icon: "👥", title: "Мультиплеер",   desc: "Онлайн-игра с реальными соперниками в режиме реального времени" },
  { icon: "📈", title: "Рейтинг Elo",   desc: "Рейтинговая система и глобальный лидерборд по Blitz и Rapid" },
];

export function Home() {
  const { user } = useAuthStore();

  return (
    <main className="min-h-screen bg-[#0f0f1a] text-[#f8f9fa]">

      {/* Hero */}
      <section
        aria-label="Герой-секция"
        className="relative overflow-hidden"
      >
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#e94560]/8 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 md:px-6 lg:px-12 py-20 md:py-28 flex flex-col items-center text-center gap-6">
          <div aria-hidden="true" className="text-5xl md:text-6xl select-none">♟</div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.15]">
            Chess<span className="text-[#e94560]">Platform</span>
          </h1>

          <p className="text-base md:text-lg text-[#94a3b8] max-w-xl leading-relaxed">
            Играй, развивайся и совершенствуй своё мастерство. Шахматы с AI-движком Stockfish и рейтинговой системой.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <Link to="/play">
              <Button size="lg">Играть сейчас</Button>
            </Link>
            {!user ? (
              <Link to="/login">
                <Button size="lg" variant="secondary">Войти / Регистрация</Button>
              </Link>
            ) : (
              <Link to="/profile">
                <Button size="lg" variant="secondary">Мой профиль</Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section aria-label="Возможности" className="max-w-5xl mx-auto px-4 md:px-6 lg:px-12 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          {FEATURES.map((f) => (
            <article
              key={f.title}
              className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-6 shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:border-[#e94560]/30 hover:shadow-[0_4px_20px_rgba(233,69,96,0.1)] transition-all duration-300"
            >
              <div aria-hidden="true" className="text-3xl mb-4">{f.icon}</div>
              <h3 className="text-base font-semibold text-[#f8f9fa] mb-2">{f.title}</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}
