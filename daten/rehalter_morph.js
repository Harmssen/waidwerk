// Foto-Morphing für „Altersansprache Rehwild“: zwei echte Fotos werden über ein Dreiecksnetz aus Passpunkten
// (daten/rehalter_marken.js) auf die Zwischenform verzerrt und überblendet. Die Ansicht bleibt gleich, das Reh altert.
window.REHALTER_MORPH = (() => {
  const MARKEN = (window.REHALTER_MARKEN || {}).bilder || {};
  const cache = new Map();              // datei → {img, w, h, pts} (ggf. gespiegelt)

  function lade(datei) {
    if (cache.has(datei)) return cache.get(datei);
    const m = MARKEN[datei];
    const e = { ok: false, pts: null, img: null };
    cache.set(datei, e);
    if (!m) return e;
    const img = new Image();
    img.onload = () => {
      let src = img, w = img.naturalWidth, h = img.naturalHeight;
      let pts = m.p.map(([x, y]) => [x * w, y * h]);          // Marken sind relativ (0–1) gespeichert
      if (m.spiegeln) {                                        // alle Seitenansichten blicken nach links
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const g = c.getContext("2d"); g.translate(w, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
        src = c; pts = pts.map(([x, y]) => [w - x, y]);
      }
      Object.assign(e, { ok: true, img: src, w, h, pts });
      if (e.onready) e.onready();
    };
    img.src = datei;
    return e;
  }

  /* ---- Ähnlichkeitstransformation (Procrustes, 2D): pts → ziel, kleinste Quadrate ---- */
  function procrustes(pts, ziel) {
    const n = pts.length;
    let mx = 0, my = 0, tx = 0, ty = 0;
    for (let i = 0; i < n; i++) { mx += pts[i][0]; my += pts[i][1]; tx += ziel[i][0]; ty += ziel[i][1]; }
    mx /= n; my /= n; tx /= n; ty /= n;
    let a = 0, b = 0, d = 0;
    for (let i = 0; i < n; i++) {
      const x = pts[i][0] - mx, y = pts[i][1] - my, u = ziel[i][0] - tx, v = ziel[i][1] - ty;
      a += x * u + y * v; b += x * v - y * u; d += x * x + y * y;
    }
    const s = Math.hypot(a, b) / d, th = Math.atan2(b, a), c = Math.cos(th) * s, si = Math.sin(th) * s;
    // p' = R·s·(p − m) + t
    return { c, si, mx, my, tx, ty, ab: ([x, y]) => [c * (x - mx) - si * (y - my) + tx, si * (x - mx) + c * (y - my) + ty],
      rueck: ([u, v]) => { const x = u - tx, y = v - ty, q = c * c + si * si; return [(c * x + si * y) / q + mx, (-si * x + c * y) / q + my]; } };
  }

  /* ---- Delaunay (Bowyer-Watson) ---- */
  function delaunay(P) {
    const n = P.length;
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const [x, y] of P) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    const dx = maxX - minX, dy = maxY - minY, dm = Math.max(dx, dy), cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const pts = P.concat([[cx - 20 * dm, cy - dm], [cx, cy + 20 * dm], [cx + 20 * dm, cy - dm]]);
    const circ = (i, j, k) => {
      const [ax, ay] = pts[i], [bx, by] = pts[j], [cx2, cy2] = pts[k];
      const d = 2 * (ax * (by - cy2) + bx * (cy2 - ay) + cx2 * (ay - by));
      if (Math.abs(d) < 1e-12) return null;
      const ux = ((ax * ax + ay * ay) * (by - cy2) + (bx * bx + by * by) * (cy2 - ay) + (cx2 * cx2 + cy2 * cy2) * (ay - by)) / d;
      const uy = ((ax * ax + ay * ay) * (cx2 - bx) + (bx * bx + by * by) * (ax - cx2) + (cx2 * cx2 + cy2 * cy2) * (bx - ax)) / d;
      return { i, j, k, ux, uy, r2: (ax - ux) ** 2 + (ay - uy) ** 2 };
    };
    let tris = [circ(n, n + 1, n + 2)];
    for (let p = 0; p < n; p++) {
      const [px, py] = pts[p], bad = [], keep = [];
      for (const t of tris) ((px - t.ux) ** 2 + (py - t.uy) ** 2 < t.r2 ? bad : keep).push(t);
      const edges = new Map();
      for (const t of bad) for (const [u, v] of [[t.i, t.j], [t.j, t.k], [t.k, t.i]]) { const key = u < v ? u + "_" + v : v + "_" + u; edges.set(key, edges.has(key) ? null : [u, v]); }
      tris = keep;
      for (const e of edges.values()) if (e) { const t = circ(e[0], e[1], p); if (t) tris.push(t); }
    }
    return tris.filter(t => t.i < n && t.j < n && t.k < n).map(t => [t.i, t.j, t.k]);
  }

  /* ---- Mittelform je Ansicht (einmalig): alle Marken aufeinander ausrichten ---- */
  const formen = new Map();
  function mittelform(ansicht, dateien) {
    const key = ansicht + "|" + dateien.join(",");
    if (formen.has(key)) return formen.get(key);
    // relative Marken in ein unverzerrtes Koordinatensystem (x mit Seitenverhältnis skaliert), ggf. gespiegelt
    const rel = dateien.map(d => MARKEN[d]).filter(Boolean).map(m => m.p.map(([x, y]) => [(m.spiegeln ? 1 - x : x) * (m.ar || 1.5), y]));
    if (!rel.length) return null;
    const k = rel[0].length;
    let mean = rel[0].map(p => p.slice());
    for (let it = 0; it < 3; it++) {
      const acc = mean.map(() => [0, 0]);
      for (const p of rel) { const T = procrustes(p, mean); p.forEach((q, i) => { const [u, v] = T.ab(q); acc[i][0] += u; acc[i][1] += v; }); }
      mean = acc.map(([u, v]) => [u / rel.length, v / rel.length]);
    }
    const f = { mean, k };
    formen.set(key, f);
    return f;
  }

  /* ---- Zeichnen ---- */
  function warpDreieck(ctx, img, s, d) {   // s: 3 Quellpunkte, d: 3 Zielpunkte
    const [[x0, y0], [x1, y1], [x2, y2]] = d, [[u0, v0], [u1, v1], [u2, v2]] = s;
    const den = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
    if (Math.abs(den) < 1e-6) return;
    const a = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / den, b = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / den;
    const c = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / den, dd = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / den;
    const e = x0 - a * u0 - c * v0, f = y0 - b * u0 - dd * v0;
    // Clip-Dreieck um ~0,7 px nach außen schieben, sonst bleiben Haarlinien zwischen den Dreiecken
    const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3;
    const g = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 0.7, p[1] + dy / l * 0.7]; };
    const [q0, q1, q2] = d.map(g);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.clip();
    ctx.transform(a, b, c, dd, e, f);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  // Marken eines Bildes in den Zeichenraum (W×H) bringen: Procrustes auf die Mittelform, die ihrerseits mit Rand in W×H liegt
  function inRaum(e, form, W, H, rand) {
    const mean = form.mean;
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const [x, y] of mean) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    const s = Math.min((W * (1 - 2 * rand)) / (maxX - minX), (H * (1 - 2 * rand)) / (maxY - minY));
    const ox = W / 2 - s * (minX + maxX) / 2, oy = H / 2 - s * (minY + maxY) / 2;
    const ziel = mean.map(([x, y]) => [x * s + ox, y * s + oy]);
    const T = procrustes(e.pts, ziel);
    return { ziel, pts: e.pts.map(T.ab), T };
  }

  // Ring um die Marken: innerhalb wird verformt, außerhalb das Foto nur ähnlich ausgerichtet gezeigt (kein Hintergrund-Zerren)
  function ring(pts) {
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const [x, y] of pts) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, rx = (maxX - minX) / 2 * 1.45 + 24, ry = (maxY - minY) / 2 * 1.45 + 24;
    const R = [];
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; R.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return R;
  }
  function ringPfad(ctx, R, W, H) {      // Rechteck + Ring → mit evenodd = „alles außerhalb des Rings“
    ctx.beginPath(); ctx.rect(0, 0, W, H);
    ctx.moveTo(R[0][0], R[0][1]); for (let i = 1; i < R.length; i++) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath();
  }
  function plain(ctx, e, T, R, W, H) {   // Foto nur ähnlich transformiert, außerhalb des Rings
    const { c, si, mx, my, tx, ty } = T;
    // 1) weich gezeichnete, vergrößerte Fassung als Hintergrundfüllung (kaschiert Fotoränder)
    if ("filter" in ctx) {
      ctx.save(); ctx.filter = "blur(18px)";
      ctx.translate(W / 2, H / 2); ctx.scale(1.35, 1.35); ctx.translate(-W / 2, -H / 2);
      ctx.transform(c, si, -si, c, tx - c * mx + si * my, ty - si * mx - c * my);
      ctx.drawImage(e.img, 0, 0);
      ctx.restore();
    }
    // 2) scharfes Foto außerhalb des Rings
    ctx.save(); ringPfad(ctx, R, W, H); ctx.clip("evenodd");
    ctx.transform(c, si, -si, c, tx - c * mx + si * my, ty - si * mx - c * my);
    ctx.drawImage(e.img, 0, 0);
    ctx.restore();
  }

  /**
   * Zeichnet die Überblendung zweier Fotos (a, b: Dateipfade) mit Gewicht t (0 = a, 1 = b) auf das Canvas.
   * dateien: alle Fotos der Ansicht (für die gemeinsame Mittelform). Gibt false zurück, wenn (noch) nicht möglich.
   */
  function zeichne(canvas, ansicht, dateien, a, b, t, onready) {
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext("2d");
    const ea = lade(a), eb = b ? lade(b) : null;
    const form = mittelform(ansicht, dateien.filter(d => MARKEN[d]));
    if (!form || !ea.pts || (eb && !eb.pts)) { for (const e of [ea, eb]) if (e && !e.ok) e.onready = onready; return false; }
    const rand = ansicht === "gebiss" ? 0.06 : ansicht === "kopf" ? 0.07 : 0.1;
    const A = inRaum(ea, form, W, H, rand), B = eb ? inRaum(eb, form, W, H, rand) : null;
    const mid = B ? A.pts.map((p, i) => [p[0] * (1 - t) + B.pts[i][0] * t, p[1] * (1 - t) + B.pts[i][1] * t]) : A.pts;
    const R = ring(A.ziel.concat(B ? B.pts : [], A.pts));
    const tris = delaunay(mid.concat(R));
    const dstAll = mid.concat(R);
    const srcA = ea.pts.concat(R.map(A.T.rueck)), srcB = B ? eb.pts.concat(R.map(B.T.rueck)) : null;   // Quellpunkte in Bildpixeln
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#2b2823"; ctx.fillRect(0, 0, W, H);
    const male = (e, src, T, alpha) => {
      ctx.globalAlpha = alpha;
      plain(ctx, e, T, R, W, H);
      for (const [i, j, k] of tris) warpDreieck(ctx, e.img, [src[i], src[j], src[k]], [dstAll[i], dstAll[j], dstAll[k]]);
    };
    const ta = B ? t * t * (3 - 2 * t) : 0;
    if (!B || ta < 0.995) male(ea, srcA, A.T, 1);
    if (B && ta > 0.005) male(eb, srcB, B.T, ta);
    ctx.globalAlpha = 1;
    // weiche Vignette, damit die verschiedenen Hintergründe nicht stören
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.58);
    g.addColorStop(0, "rgba(43,40,35,0)"); g.addColorStop(1, "rgba(43,40,35,.75)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    return true;
  }

  return { zeichne, hat: d => !!MARKEN[d], MARKEN };
})();
