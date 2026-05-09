function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx*dx + dy*dy);
}

export function resamplePath(points, N = 128) {
  if (points.length < 2) return points;
  const dists = [0];
  for (let i = 1; i < points.length; i++) {
    dists[i] = dists[i-1] + distance(points[i], points[i-1]);
  }
  const total = dists[dists.length - 1];
  if (total === 0) return points.slice(0, 1);
  const resampled = [];
  let segIndex = 0;
  for (let i = 0; i < N; i++) {
    const t = (i / (N - 1)) * total;
    while (segIndex < dists.length - 1 && dists[segIndex+1] < t) segIndex++;
    const t0 = dists[segIndex];
    const t1 = dists[segIndex+1] || t0;
    const p0 = points[segIndex];
    const p1 = points[segIndex+1] || p0;
    const ratio = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
    resampled.push({
      x: p0.x + (p1.x - p0.x) * ratio,
      y: p0.y + (p1.y - p0.y) * ratio
    });
  }
  return resampled;
}

export function computeCentroid(points) {
  const l = points.length;
  if (l === 0) return { x: 0, y: 0 };
  let sx = 0, sy = 0;
  for (const p of points) { sx += p.x; sy += p.y; }
  return { x: sx / l, y: sy / l };
}

export function computeRadiusStats(points, center) {
  const radii = points.map(p => distance(p, center));
  const avg = radii.reduce((a,b) => a+b, 0) / radii.length;
  const variance = radii.reduce((a,b) => a + (b - avg)*(b - avg), 0) / radii.length;
  const std = Math.sqrt(variance);
  const relativeStd = std / avg;
  return { avg, std, relativeStd, radii };
}

export function scorePath(rawPoints) {
  if (!rawPoints || rawPoints.length < 8) {
    return { score: 0, reason: "too_few_points", percent: 0, center: null, avgRadius: 0, stdRadius: 0, coverage: 0 };
  }
  const pts = resamplePath(rawPoints, 160);
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = maxX - minX, h = maxY - minY;
  const diag = Math.sqrt(w*w + h*h);
  if (diag < 20) return { score: 0, reason: "too_small", percent: 0, center: null, avgRadius: 0, stdRadius: 0, coverage: 0 };

  const center = computeCentroid(pts);
  const { avg, std, relativeStd, radii } = computeRadiusStats(pts, center);

  const angles = pts.map(p => Math.atan2(p.y - center.y, p.x - center.x));
  const sorted = angles.slice().sort((a,b) => a - b);
  let maxGap = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    maxGap = Math.max(maxGap, sorted[i+1] - sorted[i]);
  }
  const wrapGap = (sorted[0] + Math.PI*2) - sorted[sorted.length - 1];
  maxGap = Math.max(maxGap, wrapGap);
  const coverage = 1 - (maxGap / (Math.PI*2));

  const radialScore = Math.max(0, 1 - relativeStd * 4);
  const centerOffset = Math.sqrt((center.x - (minX+maxX)/2)**2 + (center.y - (minY+maxY)/2)**2);
  const centerPenalty = Math.min(1, centerOffset / Math.max(1, avg));

  let quality = 0.5 * radialScore + 0.4 * coverage + (-0.3 * centerPenalty + 0.15);
  quality = Math.max(0, Math.min(1, quality));

  const jitter = Math.random() * 0.01;
  let percent = Math.round((quality * 100 + jitter*100));
  percent = Math.round(100 * Math.pow(percent/100, 0.9));

  const spacingStd = (function(){
    const spacings = [];
    for (let i=1;i<pts.length;i++) spacings.push(distance(pts[i], pts[i-1]));
    const mean = spacings.reduce((a,b)=>a+b,0)/spacings.length;
    const vari = spacings.reduce((a,b)=>a+(b-mean)*(b-mean),0)/spacings.length;
    return Math.sqrt(vari)/Math.max(1, mean);
  })();
  if (spacingStd < 0.002 && relativeStd < 0.0005) {
    percent = Math.min(percent, 98);
  }

  const finalScore = percent;

  return {
    score: finalScore,
    percent,
    center,
    avgRadius: avg,
    stdRadius: std,
    coverage,
    reason: "ok"
  };
}
