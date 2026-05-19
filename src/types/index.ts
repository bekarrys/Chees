export type Color = "white" | "black";
export type GameResult = "1-0" | "0-1" | "1/2-1/2" | "*";
export type GameMode = "ai" | "local" | "online" | "friend";
export type GameStatus = "waiting" | "playing" | "finished";
export type TimeControlKey = "bullet" | "blitz3" | "blitz5" | "rapid" | "classical";

export interface TimeControl {
  label: string;
  minutes: number;
  increment: number;
  key: TimeControlKey;
}

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  eloBlitz: number;
  eloRapid: number;
  city: string;
  country: string;
  streak: number;
  lastPlayedAt: Date | null;
  stats: {
    totalGames: number;
    wins: number;
    losses: number;
    draws: number;
  };
  createdAt: Date;
}

export interface GameRecord {
  id?: string;
  whitePlayerId: string;
  blackPlayerId: string;
  playerIds: string[];
  pgn: string;
  result: GameResult;
  timeControl: string;
  mode: GameMode;
  aiLevel: number | null;
  isRated: boolean;
  createdAt: Date;
}

export interface AnalysisMistake {
  move: string;
  explanation: string;
  betterMove: string;
}

export interface AnalysisResult {
  id?: string;
  gameId: string;
  playerId: string;
  playerColor: Color;
  mistakes: AnalysisMistake[];
  phaseScores: {
    opening: number;
    middlegame: number;
    endgame: number;
  };
  mainAdvice: string;
  createdAt: Date;
}

export interface RoomState {
  fen: string;
  pgn: string;
  whiteId: string;
  blackId: string;
  turn: "w" | "b";
  status: GameStatus;
  timeControl: string;
}

export interface BoardTheme {
  id: string;
  name: string;
  lightSquare: string;
  darkSquare: string;
  isPro?: boolean;
}

export type AppTheme = "dark" | "light";
