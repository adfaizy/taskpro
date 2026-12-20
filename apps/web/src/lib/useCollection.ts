import { useEffect, useState } from "react";
import { onSnapshot, Query } from "firebase/firestore";

export type WithId<T = any> = T & { id: string };

/**
 * Subscribe to a Firestore query in real time.
 * Pass null to skip (for example while the user is not signed in yet).
 * `deps` must change whenever the query changes.
 */
export function useCollection<T = any>(makeQuery: () => Query | null, deps: unknown[]) {
  const [data, setData] = useState<WithId<T>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const q = makeQuery();
    if (!q) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setData(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as T) })));
        setError("");
        setLoading(false);
      },
      (err) => {
        console.error("Firestore subscription error:", err);
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}
