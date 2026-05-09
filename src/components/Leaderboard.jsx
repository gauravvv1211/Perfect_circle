import React, { useEffect, useState } from "react";
import { fetchTopScores } from "../firebase";

export default function Leaderboard() {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetchTopScores(10);
        if (mounted) setScores(res);
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  return (
    <div className="glass p-4 w-full max-w-md">
      <h3 className="font-bold neon-text">Global Leaderboard</h3>
      {loading ? <div className="mt-4">Loading...</div> :
        <ol className="mt-3 space-y-2">
          {scores.length === 0 && <div className="text-sm text-slate-400">No scores yet. Be the first!</div>}
          {scores.map((s, i) => (
            <li key={s.id} className="flex justify-between items-center border-b border-slate-800 py-2">
              <div>
                <div className="text-sm font-medium">{i+1}. {s.name || "anon"}</div>
                <div className="text-xs text-slate-400">Acc {Math.round(s.score)}% • {new Date(s.timestamp).toLocaleString()}</div>
              </div>
              <div className="font-mono text-lg">{Math.round(s.score)}%</div>
            </li>
          ))}
        </ol>
      }
    </div>
  );
}
