import React, { useState, useEffect } from 'react';
import CanvasGame from './components/CanvasGame';
import ScoreModal from './components/ScoreModal';

export default function App() {
  const [result, setResult] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [key, setKey] = useState(0);

  // NEW: store and show local best score
  const [best, setBest] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('perfect-circle-best');
      if (raw) setBest(JSON.parse(raw));
    } catch (e) {
      console.error('Failed to read best score', e);
    }
  }, []);

  function handleResult(res) {
    setResult(res);
    setModalOpen(true);
  }

  function handleRetry() {
    setModalOpen(false);
    setResult(null);
    setKey(k => k + 1);
  }

  // NEW: save best locally and update state
  function handleSaveLocal({ name, score, accuracy }) {
    try {
      const entry = { name: (name || 'You').slice(0,24), score, accuracy, timestamp: Date.now() };
      const prevRaw = localStorage.getItem('perfect-circle-best');
      const prev = prevRaw ? JSON.parse(prevRaw) : null;
      // update only when new score is better
      if (!prev || entry.score > prev.score) {
        localStorage.setItem('perfect-circle-best', JSON.stringify(entry));
        setBest(entry);
      }
    } catch (e) {
      console.error('Failed to save best score', e);
    }
  }

  function handleShare() {
    if (!result) return;
    const text = `I scored ${result.percent}% on Draw a Perfect Circle! Try it: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: 'My Circle Score', text, url: window.location.href }).catch(()=>{});
    } else {
      navigator.clipboard.writeText(text);
      alert('Result copied to clipboard!');
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="p-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold neon-text">Draw a Perfect Circle</h1>
          <div className="text-xs text-slate-400">Neon glassmorphism • Mobile friendly</div>
        </div>

        {/* REPLACED: global leaderboard removed — show your best score */}
        <div className="text-right">
          {best ? (
            <div className="glass p-3 rounded">
              <div className="text-xs text-slate-400">Your best</div>
              <div className="text-lg font-mono">{Math.round(best.score)}% <span className="text-xs text-slate-400">— {best.name}</span></div>
              <div className="text-xs text-slate-400">{new Date(best.timestamp).toLocaleString()}</div>
            </div>
          ) : (
            <div className="text-sm text-slate-400">No best score yet — draw to set one!</div>
          )}
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="glass rounded-lg h-[70vh] overflow-hidden flex flex-col" role="main" aria-label="Drawing area">
          <CanvasGame key={key} onResult={handleResult} />
        </div>
      </main>

      <footer className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="text-xs text-slate-400">Created by Gaurav</div>
      </footer>

      {/* PASS the local save handler to the modal */}
      <ScoreModal open={modalOpen} onClose={()=>setModalOpen(false)} result={result} onRetry={handleRetry} onShare={handleShare} onSaveLocal={handleSaveLocal}/>
    </div>
  );
}
