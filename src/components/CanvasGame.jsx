import React, { useRef, useEffect, useState } from "react";
import { Howl } from "howler";
import confetti from "canvas-confetti";
import { scorePath } from "../utils/score";

const tapSound = new Howl({ src: ["/sounds/tap.wav"], volume: 0.7 });
const successSound = new Howl({ src: ["/sounds/success.wav"], volume: 0.8 });
const failSound = new Howl({ src: ["/sounds/fail.wav"], volume: 0.8 });

export default function CanvasGame({ onResult }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const pointsRef = useRef([]);
  const ctxRef = useRef(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    function resize() {
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctxRef.current = ctx;
      redraw();
    }
    window.addEventListener("resize", resize);
    resize();
    return () => window.removeEventListener("resize", resize);
  }, []);

  function redraw() {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    if (!ctx) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const pts = pointsRef.current;
    if (pts.length === 0) return;
    ctx.beginPath();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(78,225,255,0.9)";
    ctx.shadowColor = "rgba(179,60,255,0.65)";
    ctx.shadowBlur = 20;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function addPoint(x,y) {
    pointsRef.current.push({ x, y, t: Date.now() });
    redraw();
  }

  function getPointFromEvent(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    if (e.touches && e.touches[0]) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handleStart(e) {
    e.preventDefault();
    try { tapSound.play(); } catch(e){}
    setDrawing(true);
    pointsRef.current = [];
    const p = getPointFromEvent(e);
    addPoint(p.x, p.y);
  }

  function handleMove(e) {
    if (!drawing) return;
    e.preventDefault();
    const p = getPointFromEvent(e);
    addPoint(p.x, p.y);
  }

  async function handleEnd(e) {
    if (!drawing) return;
    setDrawing(false);
    setLoading(true);
    const raw = pointsRef.current.slice();
    setTimeout(() => {
      const res = scorePath(raw);
      if (res.score >= 85) {
        try { successSound.play(); } catch(e){}
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#4ee1ff", "#b33cff", "#ffffff"]
        });
      } else {
        try { failSound.play(); } catch(e){}
      }
      onResult(res);
      setLoading(false);
    }, 350);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.addEventListener("mousedown", handleStart);
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleEnd);

    canvas.addEventListener("touchstart", handleStart, { passive: false });
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", handleEnd);

    return () => {
      canvas.removeEventListener("mousedown", handleStart);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleEnd);

      canvas.removeEventListener("touchstart", handleStart);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [drawing]);

  function clearCanvas() {
    pointsRef.current = [];
    redraw();
  }

  return (
    <div ref={containerRef} className="relative flex-1 w-full h-full">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 glass p-2 flex gap-2 items-center">
        <button onClick={clearCanvas} className="px-3 py-1 text-sm rounded border border-slate-700">Clear</button>
        <div className="text-xs text-slate-300">Draw with finger or mouse. Release to score.</div>
      </div>
      {loading && <div className="absolute inset-0 flex items-center justify-center">
        <div className="glass p-4 rounded text-center">Scoring...</div>
      </div>}
    </div>
  );
}
