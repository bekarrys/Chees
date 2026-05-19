import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

const NAV = [
  { to: "/",           label: "Главная"  },
  { to: "/play",       label: "Играть"   },
  { to: "/leaderboard",label: "Рейтинг"  },
  { to: "/profile",    label: "Профиль"  },
];

export function Navbar() {
  const { user } = useAuthStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  // Close on Escape + focus trap
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const linkCls = (to: string) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      pathname === to
        ? "bg-[#e94560]/15 text-[#e94560]"
        : "text-[#94a3b8] hover:text-[#f8f9fa] hover:bg-[#16213e]"
    }`;

  return (
    <nav
      className="bg-[#1a1a2e] border-b border-[#16213e] sticky top-0 z-40 shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
      aria-label="Основная навигация"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-[#f8f9fa] text-lg focus-visible:outline-2 focus-visible:outline-[#e94560] focus-visible:rounded-lg"
        >
          <span aria-hidden="true" className="text-[#e94560] text-xl">♟</span>
          <span>Chess<span className="text-[#e94560]">Platform</span></span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV.map(({ to, label }) => (
            <Link key={to} to={to} className={linkCls(to)}>
              {label}
            </Link>
          ))}
          {!user && (
            <Link
              to="/login"
              className="ml-2 px-3 py-1.5 bg-[#e94560] hover:bg-[#d63651] text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-[0_2px_8px_rgba(233,69,96,0.3)]"
            >
              Войти
            </Link>
          )}
        </div>

        {/* Mobile burger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 rounded-lg hover:bg-[#16213e] transition-colors"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`block w-5 h-0.5 bg-[#f8f9fa] transition-all duration-200 ${open ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`block w-5 h-0.5 bg-[#f8f9fa] transition-all duration-200 ${open ? "opacity-0" : ""}`} />
          <span className={`block w-5 h-0.5 bg-[#f8f9fa] transition-all duration-200 ${open ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          ref={menuRef}
          className="md:hidden border-t border-[#16213e] bg-[#1a1a2e] px-4 py-3 space-y-1"
        >
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                pathname === to
                  ? "bg-[#e94560]/15 text-[#e94560]"
                  : "text-[#94a3b8] hover:text-[#f8f9fa] hover:bg-[#16213e]"
              }`}
            >
              {label}
            </Link>
          ))}
          {!user && (
            <Link
              to="/login"
              className="block mt-2 px-3 py-2 bg-[#e94560] hover:bg-[#d63651] text-white rounded-xl text-sm font-medium text-center transition-all duration-200"
            >
              Войти
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
