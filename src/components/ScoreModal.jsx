import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function ScoreModal({ open, onClose, result, onRetry, onShare, onSaveLocal }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  if (!open || !result) return null;

  const message = result.percent >= 99 ? "Are you secretly a compass?" : (result.percent <= 20 ? "Potato detected" : "");

  // UPDATED: save to local storage via parent callback instead of Firebase
  async function handleSave() {
    if (!name) return alert('Enter a display name.');
    setSaving(true);
    try {
      if (typeof onSaveLocal === 'function') {
        onSaveLocal({ name: name.slice(0,24), score: result.percent, accuracy: result });
        alert('Saved as your best (if it was a personal best).');
      } else {
        // fallback local save
        const entry = { name: name.slice(0,24), score: result.percent, accuracy: result, timestamp: Date.now() };
        localStorage.setItem('perfect-circle-best', JSON.stringify(entry));
        alert('Saved locally.');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to save score locally.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      <motion.div initial={{y:40,opacity:0}} animate={{y:0,opacity:1}} exit={{y:40,opacity:0}} className="glass max-w-lg w-full p-6 z-10">
        <h2 className="text-2xl font-bold neon-text">Your Circle</h2>
        <p className="mt-2 text-slate-300">Score: <span className="font-mono text-3xl">{result.percent}%</span></p>
        {message && <p className="mt-2 text-sm text-indigo-200/90 italic">"{message}"</p>}
        <div className="mt-4 grid gap-2">
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name" className="p-3 rounded bg-transparent border border-slate-700 outline-none" />
          <div className="flex gap-2 mt-2">
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2 rounded bg-gradient-to-r from-neon-blue to-neon-purple text-black font-semibold">Save</button>
            <button onClick={onShare} className="py-2 px-4 rounded border border-slate-700">Share</button>
            <button onClick={onRetry} className="py-2 px-4 rounded border border-slate-700">Retry</button>
          </div>
          <div className="mt-3 text-xs text-slate-400">Score breakdown — Radial deviation: {Math.round(result.stdRadius)} px · Coverage {(result.coverage*100).toFixed(0)}%</div>
          <div className="mt-3 text-right">
            <button onClick={onClose} className="text-sm text-slate-400">Close</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
