import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  doc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";
import type { GameRecord, AnalysisResult } from "../types";

export async function saveGame(game: Omit<GameRecord, "id" | "createdAt" | "playerIds">): Promise<string> {
  const ref = await addDoc(collection(db, "games"), {
    ...game,
    playerIds: [game.whitePlayerId, game.blackPlayerId],
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getGame(gameId: string): Promise<GameRecord | null> {
  const snap = await getDoc(doc(db, "games", gameId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as GameRecord;
}

export async function getUserGames(uid: string, count = 20): Promise<GameRecord[]> {
  const q = query(
    collection(db, "games"),
    where("playerIds", "array-contains", uid),
    orderBy("createdAt", "desc"),
    limit(count)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GameRecord);
}

export async function saveAnalysis(
  analysis: Omit<AnalysisResult, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "analyses"), {
    ...analysis,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAnalysis(gameId: string, playerId: string): Promise<AnalysisResult | null> {
  const q = query(
    collection(db, "analyses"),
    where("gameId", "==", gameId),
    where("playerId", "==", playerId),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as AnalysisResult;
}
