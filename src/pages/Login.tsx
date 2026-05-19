import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginWithGoogle, loginWithEmail, registerWithEmail, loginAnonymously } from "../firebase/auth";
import { Button } from "../components/UI/Button";

const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-credential":   "Неверный email или пароль",
  "auth/user-not-found":       "Пользователь не найден",
  "auth/wrong-password":       "Неверный пароль",
  "auth/email-already-in-use": "Email уже используется",
  "auth/weak-password":        "Пароль слишком короткий (минимум 6 символов)",
  "auth/invalid-email":        "Неверный формат email",
  "auth/too-many-requests":    "Слишком много попыток. Попробуйте позже",
};

const inputCls =
  "w-full bg-[#16213e] border border-[#1e2a4a] rounded-xl px-4 py-2.5 text-sm text-[#f8f9fa] placeholder-[#94a3b8]/50 focus:outline-none focus:border-[#e94560]/60 transition-colors duration-200";

export function Login() {
  const navigate = useNavigate();
  const [tab,      setTab]      = useState<"login" | "register">("login");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  async function handle(fn: () => Promise<unknown>) {
    setLoading(true);
    setError("");
    try {
      await fn();
      navigate("/");
    } catch (e: unknown) {
      const code = (e as { code?: string }).code ?? "";
      setError(AUTH_ERRORS[code] ?? (e instanceof Error ? e.message : "Ошибка авторизации"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0f0f1a] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm space-y-5">
        {/* Header */}
        <div className="text-center">
          <span aria-hidden="true" className="text-4xl text-[#e94560]">♟</span>
          <h1 className="text-2xl font-bold text-[#f8f9fa] mt-2">ChessPlatform</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Войдите, чтобы сохранять партии и рейтинг</p>
        </div>

        {/* Card */}
        <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] p-6 space-y-4">

          {/* Tab switcher */}
          <div className="flex rounded-xl overflow-hidden border border-[#16213e]" role="tablist">
            {(["login", "register"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 text-sm font-medium transition-all duration-200 ${
                  tab === t
                    ? "bg-[#e94560] text-white"
                    : "text-[#94a3b8] hover:text-[#f8f9fa] hover:bg-[#16213e]"
                }`}
              >
                {t === "login" ? "Войти" : "Регистрация"}
              </button>
            ))}
          </div>

          {/* Fields */}
          {tab === "register" && (
            <div>
              <label htmlFor="username" className="text-xs text-[#94a3b8] mb-1.5 block">Никнейм</label>
              <input
                id="username"
                type="text"
                placeholder="Ваш игровой ник"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputCls}
                autoComplete="username"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="text-xs text-[#94a3b8] mb-1.5 block">Email</label>
            <input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-xs text-[#94a3b8] mb-1.5 block">Пароль</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
            />
          </div>

          {error && (
            <p role="alert" aria-live="polite" className="text-sm text-[#e94560] bg-[#e94560]/10 border border-[#e94560]/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <Button
            className="w-full"
            disabled={loading}
            onClick={() =>
              handle(() =>
                tab === "login"
                  ? loginWithEmail(email, password)
                  : registerWithEmail(email, password, username)
              )
            }
          >
            {loading ? "Загрузка..." : tab === "login" ? "Войти" : "Зарегистрироваться"}
          </Button>

          {/* Divider */}
          <div className="relative flex items-center">
            <div className="flex-1 border-t border-[#16213e]" />
            <span className="mx-3 text-xs text-[#94a3b8]">или</span>
            <div className="flex-1 border-t border-[#16213e]" />
          </div>

          <Button variant="secondary" className="w-full" disabled={loading} onClick={() => handle(loginWithGoogle)}>
            Войти через Google
          </Button>

          <Button variant="ghost" className="w-full text-sm" disabled={loading} onClick={() => handle(loginAnonymously)}>
            Играть без регистрации
          </Button>
        </div>
      </div>
    </main>
  );
}
