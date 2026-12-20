import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { dbRealtime, isFirebaseConfigured } from "./firebase";

export interface Presence {
  online: boolean;
  lastSeen: number | null;
}

/** Live online/offline status of every user, from Realtime Database `status/{uid}`. */
export function usePresence(): Record<string, Presence> {
  const [presence, setPresence] = useState<Record<string, Presence>>({});

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onValue(
      ref(dbRealtime, "status"),
      (snap) => setPresence(snap.val() || {}),
      (error) => console.error("Presence subscription error:", error)
    );
    return () => unsub();
  }, []);

  return presence;
}
