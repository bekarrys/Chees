# ChessPlatform

Шахматная веб-платформа — игра против AI, Hot-Seat и онлайн-мультиплеер с персональным AI-тренером на базе Claude.

## Возможности

- **Игра против Stockfish** — 20 уровней сложности от новичка до мастера
- **Hot-Seat** — двое на одном устройстве
- **Онлайн-мультиплеер** — через Firebase Realtime Database, синхронизация ходов в реальном времени
- **Игра по ссылке** — создай комнату и отправь URL другу
- **Контроль времени** — Bullet (1+0), Blitz (3+2, 5+0), Rapid (10+0), Classical (30+0)
- **Рейтинг Elo** — отдельно для Blitz и Rapid, обновляется после рейтинговых партий
- **Лидерборд** — топ-100 с фильтром по городу
- **Авторизация** — Google, Email/пароль, анонимная игра
- **Eval bar** — оценка позиции в реальном времени через Stockfish
- **AI-тренер** — разбор партии через Claude (Anthropic SDK)

## Стек

| Слой | Технология |
|------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Стили | Tailwind CSS v4 |
| Шахматная логика | chess.js + react-chessboard |
| AI-движок | Stockfish 18 (npm пакет, WASM) |
| AI-тренер | Anthropic SDK (`@anthropic-ai/sdk`) |
| Backend / БД | Firebase (Firestore, Auth, Realtime Database) |
| Мультиплеер | Firebase Realtime Database |
| Состояние | Zustand |
| Роутинг | React Router v7 |
| Деплой | Firebase Hosting |

## Быстрый старт

### 1. Установить зависимости

```bash
npm install
```

> Stockfish устанавливается как npm-пакет и копируется в `public/` автоматически через `postinstall`.

### 2. Настроить Firebase

1. Создайте проект на [firebase.google.com](https://firebase.google.com)
2. Включите **Authentication** (Google + Email/Password + Anonymous)
3. Создайте **Firestore** и **Realtime Database**
4. Скопируйте конфиг в `.env.local`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_DATABASE_URL=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Добавить Anthropic API Key (для AI-тренера)

```env
VITE_ANTHROPIC_API_KEY=...
```

> В продакшне ключ должен передаваться через Cloud Function, а не `VITE_*`. Подробнее в разделе **Безопасность**.

### 4. Запустить

```bash
npm run dev
# → http://localhost:5173
```

## Деплой

```bash
# Собрать фронтенд
npm run build

# Деплой Cloud Functions
cd functions && npm install
firebase functions:secrets:set ANTHROPIC_API_KEY

# Деплой всего
firebase deploy
```

## Структура проекта

```
chess-platform/
├── public/
│   └── stockfish.js          # Копируется автоматически из node_modules
├── src/
│   ├── components/
│   │   ├── Board/
│   │   │   └── ChessBoard.tsx
│   │   ├── GamePanel/
│   │   │   ├── CapturedPieces.tsx
│   │   │   ├── EvalBar.tsx
│   │   │   ├── MoveHistory.tsx
│   │   │   └── Timer.tsx
│   │   └── UI/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Modal.tsx
│   │       └── Navbar.tsx
│   ├── hooks/
│   │   ├── useStockfish.ts   # Eval + getBestMove через Stockfish WASM
│   │   └── useGameTimer.ts   # Контроль времени с инкрементом
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Play.tsx          # Выбор режима и настроек партии
│   │   ├── Game.tsx          # Основной игровой экран
│   │   ├── Analysis.tsx      # Разбор партии (в разработке)
│   │   ├── Profile.tsx       # Профиль и статистика (в разработке)
│   │   ├── Leaderboard.tsx   # Лидерборд (в разработке)
│   │   └── Login.tsx
│   ├── firebase/
│   │   ├── config.ts
│   │   ├── auth.ts
│   │   ├── games.ts
│   │   └── users.ts
│   ├── store/
│   │   └── authStore.ts      # Zustand — глобальный стейт авторизации
│   └── types/
│       └── index.ts
├── functions/src/index.ts    # Cloud Functions — плейсхолдер
├── firestore.rules
├── database.rules.json
└── firebase.json
```

## Итерации разработки

| Итерация | Статус | Содержание |
|----------|--------|------------|
| 1 — Игровое ядро | ✅ | Доска, chess.js, Stockfish, таймер, eval bar |
| 2 — Firebase | ✅ | Auth, Firestore, сохранение партий |
| 3 — Мультиплеер | 🔜 | Realtime Database, комнаты, синхронизация |
| 4 — AI-тренер | 🔜 | Cloud Function, разбор партии через Claude |
| 5 — Профиль и рейтинг | 🔜 | Elo, страница профиля, лидерборд |
| 6 — Полировка | 🔜 | Мобайл, темы досок, streak, достижения |

## Безопасность

- `ANTHROPIC_API_KEY` должен храниться **только** в Firebase Secret Manager — никогда в `VITE_*` переменных (иначе ключ попадёт в бандл)
- В разработке допустимо использовать `VITE_ANTHROPIC_API_KEY`, но в продакшне вызовы к Claude должны проксироваться через Cloud Function
- Firestore Rules требуют авторизации для записи
- Realtime Database Rules ограничивают доступ к комнатам только авторизованными пользователями
