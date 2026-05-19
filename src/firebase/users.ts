import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "./config";
import type { UserProfile } from "../types";

export async function createUserProfile(user: User, username?: string): Promise<void> {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;

  await setDoc(ref, {
    uid: user.uid,
    username: username ?? user.displayName ?? `player_${user.uid.slice(0, 6)}`,
    displayName: user.displayName ?? username ?? "Anonymous",
    avatarUrl: user.photoURL ?? "",
    eloBlitz: 1200,
    eloRapid: 1200,
    city: "",
    country: "",
    streak: 0,
    lastPlayedAt: null,
    stats: { totalGames: 0, wins: 0, losses: 0, draws: 0 },
    createdAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function updateUserProfile(
  uid: string,
  data: Partial<UserProfile>
): Promise<void> {
  await updateDoc(doc(db, "users", uid), data as Record<string, unknown>);
}

export async function getLeaderboard(
  ratingType: "eloBlitz" | "eloRapid",
  city?: string
): Promise<UserProfile[]> {
  let q = query(
    collection(db, "users"),
    orderBy(ratingType, "desc"),
    limit(100)
  );
  if (city) {
    q = query(
      collection(db, "users"),
      where("city", "==", city),
      orderBy(ratingType, "desc"),
      limit(100)
    );
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as UserProfile);
}
