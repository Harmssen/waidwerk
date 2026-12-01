// Altersansprache Rehwild – interaktives Lernmodul (Schieberegler Alter, Geschlecht, Monat).
// Zeichnungen sind schematisch nachgebaut (keine Fotos). Merkmale nach den unten genannten Quellen.
window.REHALTER = {
 "stand": "2026-12-01",
 "quellen": [
  { "t": "FRANKONIA Jägerfibel „Rehwild richtig ansprechen“ (Waldpoet)", "u": "https://blog.frankonia.de/wp-content/uploads/2024/04/FRANKONIA_Rehwild_richtig_ansprechen.pdf" },
  { "t": "P. Scherer: Altersschätzung am lebenden Rehwild (Parey/WILD UND HUND)", "u": "https://parey-jagdausbildung.de/altersschaetzung-am-lebenden-rehwild/" },
  { "t": "Amt für Jagd und Fischerei Graubünden: Anleitung Altersbestimmung Paarhufer (2017)", "u": "https://www.gr.ch/DE/institutionen/verwaltung/diem/ajf/jagd/JagdDokumente/Merkbl%C3%A4tter,%20Publikationen,%20Projekte/6500-199.171_Altersbestimmung_Paarhufer.pdf" },
  { "t": "„Wie alt ist der Bock?“ – Forschungsstelle für Jagdkunde Bonn, Stubbe-Test (NATUR UND JAGD 27/2009)", "u": "https://www.wildoekologie-heute.de/app/download/8267277/Wie+alt+ist+der+Bock.pdf" },
  { "t": "A. Deutz: Altersbestimmung anhand von Zahnabrieb (PIRSCH) – Reimoser et al. 1991, Rieck 1970", "u": "https://www.pirsch.de/jagdwissen/wildkrankheiten/altersbestimmung-anhand-von-zahnabrieb-wie-alt-ist-das-reh-39077" },
  { "t": "PIRSCH: Wie alt ist das Reh? – Reimoser et al. 1999/2004 (markierte Rehe, Niederösterreich)", "u": "https://www.pirsch.de/jagdwissen/wildbiologie/wie-alt-ist-das-reh-altersbestimmung-beim-rehwild-36465" },
  { "t": "Jagdkompass: Den Jährling verrät der Kalender, nicht das Gehörn", "u": "https://jagdkompass.com/magazin/wild-natur/rehwild-ansprechen-jagdpraxis-tipps" },
  { "t": "Jägerausbildung Wüst: Dauer- und Milchgebiss des Rehwildes", "u": "https://jaegerausbildung-wuest.de/dauergebiss-rehwild/" },
  { "t": "Albrecht & Jenke von Bayern: Über Rehe in einem steirischen Gebirgsrevier (BLV, 2. Aufl. 1977) – Gehörnsammlung im Rehmuseum Berchtesgaden", "u": "https://de.wikipedia.org/wiki/Albrecht_Herzog_von_Bayern" }
 ]
};

(() => {
  const root = document.getElementById("rehalter-app");
  if (!root) return;
  const $ = s => root.querySelector(s);
  const MON = ["Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez", "Jan", "Feb", "Mär"]; // Jagdjahr ab 1. April
  const MONL = ["April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember", "Januar", "Februar", "März"];
  const st = { n: 1, x: 1, sex: "m", j: 1 };   // n = Altersjahr (gerundet), x = stufenlose Reglerstellung
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const tab = (arr, n) => arr[Math.min(arr.length - 1, Math.max(0, Math.round(n)))];
  const f1 = v => v.toFixed(1);

  /* ---------- Modell: was hängt woran? ---------- */
  // Alter in Monaten (Setzzeit Ende Mai/Juni ≈ j = 2)
  const monate = () => st.x * 12 + st.j - 2;
  // Tabellenwert stufenlos zwischen zwei Altersjahren
  const ip = (arr, x) => { x = clamp(x, 0, arr.length - 1); const a = Math.floor(x), b = Math.min(arr.length - 1, a + 1); return lerp(arr[a], arr[b], x - a); };
  // Haar: 0 = Winterdecke (grau), 1 = Sommerdecke (rot). Jung vor Alt (Frankonia S. 25), Geiß mit Kitzen spät (S. 14)
  function sommer(n = st.n, sex = st.sex, j = st.j + 0.5) {
    if (n === 0) return j < 5.3 ? 1 : clamp(1 - (j - 5.3) / 0.6);
    let an, ab;
    if (n === 1) { an = 1.0; ab = 5.0; }
    else if (sex === "f") { an = n >= 10 ? 1.3 : 2.3; ab = n >= 10 ? 5.2 : 5.6; }   // Geltgeiß verfärbt früh
    else { an = n >= 5 ? 2.0 : 1.5; ab = n >= 5 ? 6.0 : 5.5; }
    if (j < an) return 0;
    if (j < an + 0.6) return (j - an) / 0.6;
    if (j < ab) return 1;
    return clamp(1 - (j - ab) / 0.6);
  }
  // Gehörn: Fegen „Alt vor Jung“ (alt März/Apr, jung Mai/Jun), Abwurf alt Okt/Nov, jung Dez/Jan (Frankonia S. 25)
  const fege = n => n <= 0 ? 8.3 : n === 1 ? 2.2 : n === 2 ? 1.2 : n <= 4 ? 0.6 : -0.6;
  const abwurf = n => n <= 0 ? 9.8 : n === 1 ? 8.8 : n <= 4 ? 7.8 : 6.8;
  function gehoern(n = st.n, j = st.j + 0.5) {
    if (n === 0) {
      if (j < 4.8) return { z: "keins", f: 0 };
      if (j < 6.2) return { z: "zapfen", f: (j - 4.8) / 1.4 };          // Rosenstöcke als behaarte Zapfen
      if (j < 8.3) return { z: "bast", f: 0.6 + (j - 6.2) / 2.1 * 0.4, knopf: 1 };
      if (j < 9.8) return { z: "gefegt", f: 1, knopf: 1 };
      return { z: "ab", f: (j - 9.8) / (fege(1) + 12 - 9.8), naechst: 1 };
    }
    const fe = fege(n), ab = abwurf(n), vorAb = abwurf(n - 1) - 12;
    if (j < fe) return { z: "bast", f: clamp((j - vorAb - 0.3) / (fe - vorAb - 0.6), 0.05, 1) };
    if (j < fe + 0.35) return { z: "fegen", f: 1 };
    if (j < ab) return { z: "gefegt", f: 1 };
    return { z: "ab", f: clamp((j - ab - 0.25) / (fege(n + 1) + 12 - ab - 0.6), 0, 1), naechst: 1 };
  }
  // Gehörnstärke: Höhepunkt im mittleren Alter, danach Zurücksetzen (Gesamtbild – individuell sehr verschieden)
  const STAERKE = [0.12, 0.5, 0.68, 0.82, 0.93, 1, 1, 0.97, 0.9, 0.8, 0.7, 0.62, 0.54, 0.47, 0.42];
  const FORM = ["Knöpfe", "Spießer", "Gabler", "Sechser", "Sechser", "Sechser", "Sechser", "Sechser", "Sechser", "Sechser", "Sechser (zurückgesetzt)", "Gabler (zurückgesetzt)", "Gabler (zurückgesetzt)", "Spießer/Gabler (zurückgesetzt)", "Spießer/Gabler (zurückgesetzt)"];
  const ENDEN = [1, 1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 1];
  // Rosenstock: jedes Abwerfen kostet etwas Knochen – kürzer und dicker mit dem Alter (Frankonia S. 29)
  const RSH = [10, 18, 15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5, 4.8, 4.2, 3.6, 3.2, 2.8];
  const RSD = [7, 9, 10.5, 11.5, 12.5, 13.5, 14, 14.5, 15, 15.5, 16, 16, 16, 16, 16];
  const ROSENKIPP = [0, 0, 0, 3, 6, 9, 12, 15, 18, 21, 24, 26, 28, 28, 28];
  // Körper (1 = alt/massig) und Wuchs (1 = ausgewachsen)
  const reife = x => ip([0, 0.08, 0.3, 0.55, 0.72, 0.85, 0.92, 1, 1, 1, 1, 1, 1, 1, 1], x);
  const verfall = n => clamp((n - 7.5) / 5);           // ab ~8 Jahren „Überaltern“ (Scherer)
  const wuchs = () => clamp(1 - 0.6 * Math.exp(-Math.max(0, monate()) / 5), 0.4, 1);

  function klasse(n = st.n, sex = st.sex) {
    if (n === 0) return sex === "m" ? "Bockkitz" : "Rickenkitz";
    if (n === 1) return sex === "m" ? "Jährling (einjähriger Bock)" : "Schmalreh";
    if (sex === "m") return n <= 4 ? "mittelalter Bock" : n <= 7 ? "alter, reifer Bock" : "überalterter Bock";
    return n <= 3 ? "junge Ricke (Geiß)" : n <= 7 ? "mittelalte Ricke" : n <= 9 ? "alte Ricke" : "sehr alte Ricke – oft Geltgeiß";
  }

  /* ---------- Farben ---------- */
  const mix = (a, b, t) => "#" + [0, 2, 4].map(i => Math.round(lerp(parseInt(a.substr(i + 1, 2), 16), parseInt(b.substr(i + 1, 2), 16), t)).toString(16).padStart(2, "0")).join("");
  const fell = () => { const a = Math.floor(st.x), t = st.x - a, s = lerp(sommer(a), sommer(Math.min(14, a + 1)), t); return { c: mix("#6f6253", "#b4562b", s), d: mix("#4f463c", "#7d3a1c", s), l: mix("#cfc6b8", "#e2b48a", s), s }; };
  const BAST = "#8a7a6a", BASTD = "#5e5246", HORN = "#4a3726", HORND = "#2e2117";

  /* ---------- SVG-Helfer ---------- */
  const P = pts => pts.map(p => p.map(f1).join(",")).join(" ");
  function smooth(pts, closed = true) {          // Catmull-Rom → Bézier
    const n = pts.length, g = i => pts[(i + n) % n];
    let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = closed ? g(i - 1) : pts[Math.max(0, i - 1)], p1 = g(i), p2 = g(i + 1), p3 = closed ? g(i + 2) : pts[Math.min(n - 1, i + 2)];
      d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  const tag = (lbl, x, y, anchor = "start") => `<text x="${x}" y="${y}" class="ra-lbl" text-anchor="${anchor}">${lbl}</text>`;

  // Eine Gehörnstange (Seitenansicht oder von vorn). Ursprung = Rose, nach oben; dir = ±1 Richtung Vorderspross
  function stange(x, y, h, w, enden, g, dir, front) {
    if (h < 1) return "";
    const bast = g.z === "bast" || g.z === "fegen";
    const f = g.f, H = h * f;
    const col = bast ? BAST : HORN, colD = bast ? BASTD : HORND;
    const lean = front ? dir * 0.18 : -0.12;          // von vorn leicht gespreizt, seitlich leicht nach hinten
    const top = [x + lean * H, y - H];
    const wb = w, wt = Math.max(1.6, w * (bast ? 0.75 : 0.42));
    let s = `<path d="M${f1(x - wb / 2)},${f1(y)} L${f1(top[0] - wt / 2)},${f1(top[1] + 2)} Q${f1(top[0])},${f1(top[1] - (bast ? 3 : 1))} ${f1(top[0] + wt / 2)},${f1(top[1] + 2)} L${f1(x + wb / 2)},${f1(y)}Z" fill="${col}" stroke="${colD}" stroke-width="1"/>`;
    const at = t => [x + lean * H * t, y - H * t];
    const spross = (t, len, ang) => {
      if (f < t + 0.1) return "";
      const [sx, sy] = at(t), L = len * clamp((f - t) / (1 - t)), a = ang * Math.PI / 180;
      const ex = sx + Math.sin(a) * L, ey = sy - Math.cos(a) * L;
      const q = Math.max(2, w * 0.32); return `<path d="M${f1(sx - q)},${f1(sy + q)} L${f1(ex)},${f1(ey)} L${f1(sx + q)},${f1(sy - q)}Z" fill="${col}" stroke="${colD}" stroke-width="${bast ? 2.2 : 1}" stroke-linejoin="round"/>`;
    };
    if (!front) {
      if (enden > 1.05) s += spross(0.55, (H * 0.28 / f || 0) * clamp(enden - 1), -55);   // Vorderspross
      if (enden > 2.05) s += spross(0.78, (H * 0.22 / f || 0) * clamp(enden - 2), 60);    // Hinterspross
    } else {
      if (enden > 1.05) s += spross(0.52, h * 0.26 * clamp(enden - 1), dir * 42);
      if (enden > 2.05) s += spross(0.8, h * 0.22 * clamp(enden - 2), -dir * 38);
    }
    if (!bast) {                                                           // Perlung unten, weiße Enden
      const perl = Math.round(w * 0.9);
      for (let i = 0; i < perl; i++) { const t = 0.05 + i / perl * 0.35, [px, py] = at(t); s += `<circle cx="${f1(px + (i % 2 ? w / 2.3 : -w / 2.3) * (1 - t))}" cy="${f1(py)}" r="1.3" fill="${HORND}"/>`; }
      s += `<circle cx="${f1(top[0])}" cy="${f1(top[1] + 1.5)}" r="${f1(wt / 2)}" fill="#efe6d4"/>`;
    }
    if (g.z === "fegen") s += `<path d="M${f1(x - wb / 2)},${f1(y - H * 0.5)} q${f1(-6)},6 ${f1(-3)},14 M${f1(x + wb / 2)},${f1(y - H * 0.35)} q6,5 2,12" stroke="#b9273a" stroke-width="2" fill="none"/>`;
    return s;
  }
  // Rosenstock + Rose (+ Stange). front: von vorn (dir = Seite)
  function kopfschmuck(x, y, scale, dir, front) {
    if (st.sex !== "m") return "";
    const n = st.n, g = gehoern();
    if (g.z === "keins") return "";
    const sc = scale;
    const X = Math.max(n === 0 ? 0 : 1, st.x);
    let rh = ip(RSH, X) * sc, rd = ip(RSD, X) * sc;
    if (n === 0) { rh = 10 * sc * clamp(g.z === "zapfen" ? g.f : 1); rd = 7 * sc; }
    const kipp = (front ? dir : 1) * ip(ROSENKIPP, X);
    const laenge = x2 => lerp(60, 95, clamp(x2 - 1));
    let s = `<g transform="rotate(${front ? f1(kipp * 0.6) : 0} ${f1(x)} ${f1(y)})">`;
    // Rosenstock (behaart, Fellfarbe)
    const fc = fell();
    s += `<path d="M${f1(x - rd / 2 - 2)},${f1(y + 3)} L${f1(x - rd / 2)},${f1(y - rh)} L${f1(x + rd / 2)},${f1(y - rh)} L${f1(x + rd / 2 + 2)},${f1(y + 3)}Z" fill="${fc.c}" stroke="${fc.d}" stroke-width="1"/>`;
    const ry = y - rh;
    if (n === 0 && g.z === "zapfen") return s + "</g>";
    if (g.z === "ab") {   // frische Abwurffläche bzw. neuer Bast
      s += `<ellipse cx="${f1(x)}" cy="${f1(ry)}" rx="${f1(rd / 2 + 1)}" ry="${f1(2.2 * sc)}" fill="${g.f < 0.08 ? "#7a2a22" : "#3b302a"}"/>`;
      if (g.naechst && g.f > 0.08 && n < 14) {
        const m = n + 1;
        s += stange(x, ry, laenge(X + 1) * ip(STAERKE, X + 1) * sc, ip(RSD, X + 1) * sc * 0.8, ip(ENDEN, X + 1), { z: "bast", f: g.f }, dir, front);
      }
      return s + "</g>";
    }
    // Rose
    if (n > 0 || g.knopf) s += `<ellipse cx="${f1(x)}" cy="${f1(ry)}" rx="${f1(rd / 2 + (n ? 3.2 : 1.5) * sc)}" ry="${f1(2.6 * sc)}" fill="${g.z === "bast" ? BASTD : HORND}"/>`;
    if (n === 0) {   // Knöpfe
      const kh = 6 * sc * g.f;
      s += `<ellipse cx="${f1(x)}" cy="${f1(ry - kh / 2)}" rx="${f1(rd / 2)}" ry="${f1(kh / 2 + 1)}" fill="${g.z === "bast" ? BAST : HORN}"/>`;
      return s + "</g>";
    }
    s += stange(x, ry, laenge(X) * ip(STAERKE, X) * sc, lerp(0.8, 1, clamp((X - 2) / 1)) * rd * 0.82, ip(ENDEN, X), g, dir, front);
    return s + "</g>";
  }

  /* ---------- Ansicht 1: Kopf von vorn ---------- */
  function svgKopf() {
    const n = st.n, w = wuchs(), r = reife(st.x), v = verfall(st.x), fc = fell(), fem = st.sex === "f";
    const cx = 150;
    const hw = lerp(30, fem ? 37 : 42, r) * lerp(0.82, 1, w);                // halbe Stirnbreite
    const hl = lerp(78, fem ? 112 : 104, clamp(r * 1.1)) * lerp(0.75, 1, w);  // Kopflänge
    const top = 120, chin = top + hl;
    const earL = lerp(66, 54, r) * lerp(0.92, 1, w), earW = lerp(24, 22, r);
    const neckW = lerp(n <= 1 ? 22 : 26, fem ? 40 : 50, r) * lerp(0.75, 1, w);
    const muzW = lerp(15, 21, r);
    let s = "";
    // Träger
    s += `<path d="M${cx - neckW},320 C${cx - neckW},${chin - 10} ${cx - hw * 0.7},${top + hl * 0.55} ${cx},${top + hl * 0.5} C${cx + hw * 0.7},${top + hl * 0.55} ${cx + neckW},${chin - 10} ${cx + neckW},320Z" fill="${fc.d}"/>`;
    // Lauscher
    for (const d of [-1, 1]) {
      const bx = cx + d * hw * 0.78, by = top + 10;
      const tx = bx + d * earL * 0.82, ty = by - earL * 0.62;
      s += `<path d="${smooth([[bx, by + 6], [bx + d * earL * 0.4, by - earW * 0.6 - earL * 0.25], [tx, ty], [bx + d * earL * 0.62, by + earW * 0.2], [bx + d * 6, by + 14]])}" fill="${fc.c}" stroke="${fc.d}" stroke-width="1.2"/>`;
      s += `<path d="${smooth([[bx + d * 6, by + 6], [bx + d * earL * 0.42, by - earW * 0.35 - earL * 0.2], [tx - d * 6, ty + 5], [bx + d * earL * 0.55, by + earW * 0.05]])}" fill="${mix(fc.l, "#f1e6d8", 0.4)}" opacity=".85"/>`;
      s += `<path d="M${f1(tx - d * 2)},${f1(ty + 1)} l${f1(d * 6)},${f1(-2)}" stroke="#1f1a16" stroke-width="3" stroke-linecap="round"/>`;
    }
    // Haupt
    const head = smooth([[cx, top - 4], [cx + hw, top + 8], [cx + hw * 0.95, top + hl * 0.36], [cx + muzW * 1.3, top + hl * 0.78], [cx + muzW, chin - 4], [cx, chin + 2], [cx - muzW, chin - 4], [cx - muzW * 1.3, top + hl * 0.78], [cx - hw * 0.95, top + hl * 0.36], [cx - hw, top + 8]]);
    s += `<path d="${head}" fill="${fc.c}" stroke="${fc.d}" stroke-width="1.3"/>`;
    // Maske/Stirn: graue Stirnpartie, im Alter oft heller – unsicheres Merkmal
    const grau = lerp(0.15, 0.6, clamp(r * 0.8 + v * 0.3));
    s += `<path d="${smooth([[cx, top + 2], [cx + hw * 0.7, top + 14], [cx + hw * 0.35, top + hl * 0.45], [cx, top + hl * 0.6], [cx - hw * 0.35, top + hl * 0.45], [cx - hw * 0.7, top + 14]])}" fill="${mix(fc.c, "#9c958a", grau)}" opacity=".9"/>`;
    // Lichter
    for (const d of [-1, 1]) {
      const ex = cx + d * hw * 0.72, ey = top + hl * 0.32;
      s += `<ellipse cx="${f1(ex)}" cy="${f1(ey)}" rx="${f1(lerp(8.5, 7, r))}" ry="${f1(lerp(7.5, 5.5, r))}" fill="#1b1512" transform="rotate(${d * 25} ${f1(ex)} ${f1(ey)})"/><circle cx="${f1(ex - d * 2)}" cy="${f1(ey - 2)}" r="1.6" fill="#fff"/>`;
    }
    // Muffel, Äser, Kinnfleck
    s += `<path d="${smooth([[cx, chin - 30], [cx + muzW * 1.05, chin - 22], [cx + muzW * 0.8, chin - 10], [cx, chin - 14], [cx - muzW * 0.8, chin - 10], [cx - muzW * 1.05, chin - 22]])}" fill="#16110e"/>`;
    s += `<path d="M${cx - muzW * 1.1},${chin - 33} Q${cx},${chin - 40} ${cx + muzW * 1.1},${chin - 33}" stroke="${mix(fc.l, "#fff", .4)}" stroke-width="3.5" fill="none" opacity=".8"/>`;
    s += `<ellipse cx="${cx}" cy="${chin - 3}" rx="${f1(muzW * 0.75)}" ry="6" fill="#f3efe6"/>`;
    // Kehlfleck (Winter)
    if (fc.s < 0.5) s += `<ellipse cx="${cx}" cy="${chin + 34}" rx="${f1(neckW * 0.45)}" ry="9" fill="#ebe4d8" opacity="${f1(1 - fc.s * 2)}"/>`;
    // Gehörn / Stirnzapfen
    if (st.sex === "m") {
      const sc = 1.05 * lerp(0.85, 1, w);
      for (const d of [-1, 1]) s += kopfschmuck(cx + d * hw * lerp(0.32, 0.4, r), top + 4, sc, d, true);
    }
    return `<svg viewBox="0 0 300 330" role="img" aria-label="Kopf von vorn">${s}</svg>`;
  }

  /* ---------- Ansicht 2: Seitenansicht ---------- */
  function svgSeite() {
    const n = st.n, w = wuchs(), r = reife(st.x), v = verfall(st.x), fc = fell(), fem = st.sex === "f", j = st.j;
    const hoch = fem && n >= 2 && j < 1.9;                          // hochtragend April/Mai
    const spinne = fem && n >= 2 && j >= 1.9 && j < 5;              // Säugezeit bis Ende August
    const ground = 300;
    const S = lerp(0.55, 1, clamp((w - 0.4) / 0.6));               // Gesamtgröße
    const legR = st.n === 0 ? lerp(1.0, 1.1, clamp(monate() / 10)) : lerp(1.14, 1, r);                                   // junge: lange, staksige Läufe
    const legH = 108 * legR;
    const depth = lerp(52, fem ? 70 : 72, r) + (hoch ? 6 : 0);
    const len = lerp(140, fem ? 176 : 172, r);                        // jung „quadratisch“, alt „rechteckig“
    const rx = 290, fx = rx - len;
    const bellyY = ground - legH, backY = bellyY - depth;
    const wDrop = lerp(0, 9, r) + v * 4;                             // alt: nach vorn abfallender Rücken
    const sag = v * 10;                                              // überaltert: durchhängender Ziemer
    const bulge = hoch ? 20 : fem && n >= 2 ? lerp(4, 8, r) : lerp(-6, 4, r) - v * 3;
    const body = [
      [fx + 30, backY + wDrop - 4], [fx + len * 0.55, backY + wDrop * 0.4 + sag], [rx - 26, backY - 3], [rx + 2, backY + 16],
      [rx + 8, backY + depth * 0.6], [rx - 6, bellyY + 6], [rx - 40, bellyY - 2], [fx + len * 0.5, bellyY + bulge],
      [fx + 22, bellyY + 4], [fx - 2, bellyY - depth * 0.3], [fx - 6, backY + depth * 0.3 + wDrop]
    ];
    // Träger
    const ang = (fem ? lerp(62, 48, r) : lerp(70, 34, r)) * Math.PI / 180;   // jung fast senkrecht, alt fast waagrecht
    const nl = lerp(78, fem ? 68 : 58, r);
    const nt = lerp(18, fem ? 28 : 38, r);
    const bx = fx + 10, by = backY + depth * 0.25 + wDrop;
    const hx = bx - Math.cos(ang) * nl, hy = by - Math.sin(ang) * nl;
    const nx = Math.sin(ang), ny = -Math.cos(ang);
    const neck = [[bx + 26, backY + wDrop - 2], [hx + nx * nt * 0.55 + 8, hy + ny * nt * 0.55 + 2], [hx - nx * nt * 0.5 + 2, hy - ny * nt * 0.5 + 14], [fx - 6, by + depth * 0.25]];
    // Kopf
    const hl = lerp(40, fem ? 54 : 50, clamp(r * 1.1)) * lerp(0.85, 1, w);   // Jung: kurzes Haupt, Geiß: lang wirkend
    const tilt = lerp(18, 34, r) * (fem ? 0.8 : 1);
    let s = "";
    const leg = (x, front, far) => {
      const top = front ? bellyY - 14 : bellyY - 22;
      const c = far ? fc.d : fc.c;
      if (front) return `<path d="M${x - 9},${top} L${x - 5},${ground - 46} L${x - 3},${ground - 4} L${x + 4},${ground} L${x + 5},${ground - 46} L${x + 8},${top}Z" fill="${c}"/><path d="M${x - 3},${ground - 4} l7,4 l-8,0z" fill="#1d1714"/>`;
      return `<path d="M${x - 14},${top} C${x - 12},${bellyY + 30} ${x + 10},${bellyY + 40} ${x + 8},${ground - 52} L${x + 2},${ground - 4} L${x + 9},${ground} L${x + 14},${ground - 52} C${x + 18},${bellyY + 36} ${x + 16},${bellyY + 6} ${x + 12},${top}Z" fill="${c}"/><path d="M${x + 2},${ground - 4} l8,4 l-9,0z" fill="#1d1714"/>`;
    };
    s += `<g transform="translate(${f1(190 - 200 * S)},${f1(ground - ground * S)}) scale(${f1(S)})">`;
    s += leg(fx + 34, true, true) + leg(rx - 22, false, true);
    s += `<path d="${smooth(neck)}" fill="${fc.c}"/>`;
    s += `<path d="${smooth(body)}" fill="${fc.c}" stroke="${fc.d}" stroke-width="1.2"/>`;
    // Bauch hell, Spiegel
    s += `<path d="M${fx + 40},${bellyY + bulge * 0.4} Q${fx + len * 0.5},${bellyY + bulge + 3} ${rx - 44},${bellyY}" stroke="${fc.l}" stroke-width="5" fill="none" opacity=".7"/>`;
    const sp = fc.s < 0.5 ? "#f4efe6" : "#e6cfa9";
    s += `<path d="${smooth([[rx - 4, backY + 8], [rx + 6, backY + 18], [rx + 7, backY + depth * 0.5], [rx - 2, backY + depth * 0.58], [rx - 6, backY + 24]])}" fill="${sp}" opacity="${f1(lerp(0.75, 1, 1 - fc.s))}"/>`;
    if (fem && fc.s < 0.8) s += `<path d="M${rx + 2},${backY + depth * 0.45} q6,14 -2,${f1(20 * (1 - fc.s) + 6)} q-4,-8 -3,-18z" fill="#ece5d9"/>`;   // Schürze
    if (!fem && n >= 0) s += `<path d="M${rx - 60},${bellyY + 2} q-3,10 2,16 q4,-6 3,-16z" fill="${fc.d}"/>`;                                  // Pinsel
    if (spinne) s += `<ellipse cx="${rx - 34}" cy="${bellyY + 6}" rx="10" ry="7" fill="#d9a796" stroke="#a66e5d"/>`;
    // Hüfthöcker, Rippen bei Überalterung
    if (v > 0.2) s += `<path d="M${rx - 34},${backY + 2 + sag * 0.3} q8,-8 16,-2" stroke="${fc.d}" stroke-width="2" fill="none" opacity="${f1(v)}"/><path d="M${fx + 60},${backY + 30} q4,16 0,30 M${fx + 72},${backY + 30} q4,16 0,30 M${fx + 84},${backY + 32} q4,14 0,28" stroke="${fc.d}" stroke-width="1.4" fill="none" opacity="${f1(v * 0.8)}"/>`;
    if (r > 0.6 && !fem) s += `<path d="M${fx + 18},${backY + wDrop} q14,-6 26,2" stroke="${fc.d}" stroke-width="2" fill="none" opacity=".55"/>`;   // Widerrist
    // Kitz-Fleckenkleid (verliert sich bis zum ersten Winterhaar)
    if (n === 0 && st.j < 5.6) {
      const op = clamp((5.6 - st.j) / 3);
      for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) s += `<circle cx="${f1(fx + 30 + k * (len - 60) / 6 + (i % 2) * 8)}" cy="${f1(backY + 10 + wDrop * 0.4 + i * 11)}" r="3" fill="#f5ecdc" opacity="${f1(op)}"/>`;
    }
    s += leg(fx + 24, true, false) + leg(rx - 12, false, false);
    // Kopf (zeigt nach links)
    s += `<g transform="translate(${f1(hx)},${f1(hy)}) rotate(${f1(-tilt + 20)})">`;
    const ear = lerp(32, 26, r) * lerp(0.9, 1, w);
    s += `<path d="${smooth([[4, -8], [10, -8 - ear * 0.6], [18, -6 - ear], [20, -8 - ear * 0.4], [14, -4]])}" fill="${fc.c}" stroke="${fc.d}"/>`;
    s += `<path d="${smooth([[2, -10], [-hl * 0.45, -12], [-hl * 0.92, -2], [-hl, 6], [-hl * 0.9, 13], [-hl * 0.5, 14], [-4, 16], [8, 8]])}" fill="${fc.c}" stroke="${fc.d}" stroke-width="1.2"/>`;
    s += `<path d="M${f1(-hl)},${2} q-2,6 2,10 l6,-1 q-2,-6 0,-10z" fill="#16110e"/><path d="M${f1(-hl * 0.86)},14 q4,3 9,1" stroke="#f3efe6" stroke-width="4" fill="none"/>`;
    s += `<ellipse cx="${f1(-hl * 0.42)}" cy="-4" rx="${f1(lerp(5, 4.2, r))}" ry="3.6" fill="#1b1512"/><circle cx="${f1(-hl * 0.42 - 1.4)}" cy="-5.2" r="1" fill="#fff"/>`;
    s += kopfschmuck(-hl * 0.08, -10, 0.82, 1, false);
    s += `</g></g>`;
    return `<svg viewBox="0 0 400 310" role="img" aria-label="Seitenansicht">${s}<line x1="0" y1="300.5" x2="400" y2="300.5" stroke="#cbbfa9"/></svg>`;
  }

  /* ---------- Ansicht 3: Hinterteil (Spiegel) ---------- */
  function svgHinten() {
    const n = st.n, w = wuchs(), r = reife(st.x), v = verfall(st.x), fc = fell(), fem = st.sex === "f", j = st.j;
    const spinne = fem && n >= 2 && j >= 1.9 && j < 5;
    const cx = 150, S = lerp(0.6, 1, clamp((w - 0.4) / 0.6));
    const kw = lerp(56, fem ? 74 : 72, r) - v * 7;      // Keulenbreite
    const top = 70, gr = 300;
    let s = `<g transform="translate(${f1(cx - cx * S)},${f1(gr - gr * S)}) scale(${f1(S)})">`;
    // Läufe
    for (const d of [-1, 1]) s += `<path d="M${cx + d * kw * 0.45},190 C${cx + d * kw * 0.6},230 ${cx + d * kw * 0.42},250 ${cx + d * kw * 0.42},${gr - 4} l${d * 8},4 l${d * 4},-4 C${cx + d * kw * 0.62},250 ${cx + d * kw * 0.92},226 ${cx + d * kw * 0.95},190Z" fill="${fc.d}"/>`;
    // Rumpf/Keulen
    const hip = v * 8;
    s += `<path d="${smooth([[cx, top - 6], [cx + kw * 0.85, top + 6 - hip * 0.2], [cx + kw * 1.12, top + 50], [cx + kw * 1.02, top + 110], [cx + kw * 0.55, top + 136], [cx + 6, top + 124], [cx - 6, top + 124], [cx - kw * 0.55, top + 136], [cx - kw * 1.02, top + 110], [cx - kw * 1.12, top + 50], [cx - kw * 0.85, top + 6 - hip * 0.2]])}" fill="${fc.c}" stroke="${fc.d}" stroke-width="1.3"/>`;
    if (v > 0.15) for (const d of [-1, 1]) s += `<path d="M${cx + d * kw * 0.62},${top + 8} q${d * 10},-6 ${d * 18},4" stroke="${fc.d}" stroke-width="2.4" fill="none" opacity="${f1(v)}"/>`;
    // Spiegel: Winter groß und weiß, Sommer klein und gelblich. Herz (♀) / Niere (♂) – kein sicheres Merkmal
    const win = fc.s < 0.5;
    const sw = lerp(24, 30, r) * (win ? 1 : 0.7), sh = (fem ? 58 : 46) * (win ? 1 : 0.68);
    const sy = top + 28;
    const spiegel = fem   // umgedrehtes Herz, Spitze unten
      ? smooth([[cx, sy + sh * 0.16], [cx + sw * 0.55, sy], [cx + sw, sy + sh * 0.28], [cx + sw * 0.6, sy + sh * 0.7], [cx, sy + sh], [cx - sw * 0.6, sy + sh * 0.7], [cx - sw, sy + sh * 0.28], [cx - sw * 0.55, sy]])
      : smooth([[cx, sy + sh * 0.08], [cx + sw * 0.75, sy], [cx + sw * 1.05, sy + sh * 0.5], [cx + sw * 0.7, sy + sh * 0.95], [cx, sy + sh * 0.82], [cx - sw * 0.7, sy + sh * 0.95], [cx - sw * 1.05, sy + sh * 0.5], [cx - sw * 0.75, sy]]);   // Niere
    s += `<path d="${spiegel}" fill="${win ? "#f6f2ea" : "#e8d2ad"}"/>`;
    // Keulen-Trennlinie unterhalb des Spiegels
    s += `<path d="M${cx},${sy + sh * 0.95} L${cx},${top + 124}" stroke="${fc.d}" stroke-width="1.5" opacity=".6"/>`;
    // Schürze (♀, vor allem Winterhaar)
    if (fem && fc.s < 0.85) { const L = 16 + 18 * (1 - fc.s); s += `<path d="M${cx - 7},${sy + sh * 0.85} q-3,${f1(L * 0.6)} 7,${f1(L)} q10,${f1(-L * 0.4)} 7,${f1(-L)}z" fill="#efe9de" stroke="#d6cdbd"/>`; }
    // Spinne (führende Geiß, Säugezeit) / Kurzwildbret (Bock, Blattzeit)
    if (spinne) s += `<ellipse cx="${cx}" cy="${top + 150}" rx="15" ry="11" fill="#d9a796" stroke="#a66e5d"/><circle cx="${cx - 6}" cy="${top + 158}" r="2" fill="#a66e5d"/><circle cx="${cx + 6}" cy="${top + 158}" r="2" fill="#a66e5d"/>`;
    if (!fem && n >= 1 && j >= 3 && j < 4.6) s += `<ellipse cx="${cx}" cy="${top + 146}" rx="8" ry="10" fill="${fc.d}"/>`;
    s += `</g>`;
    return `<svg viewBox="0 0 300 310" role="img" aria-label="Hinterteil von hinten">${s}<line x1="0" y1="300.5" x2="300" y2="300.5" stroke="#cbbfa9"/></svg>`;
  }

  /* ---------- Ansicht 4: Gebiss (linker Unterkiefer) ---------- */
  // Durchbruch (Monate): M1 ≈ 2–3, M2 ≈ 4–6, M3 ≈ 9–13; Wechsel der Prämolaren mit 12–14 Monaten (dreiteiliger Milch-P → zweiteilig)
  function zahnBild() {
    const a = monate(), y = a / 12;
    const erupt = (von, bis) => clamp((a - von) / (bis - von));
    const wearY = clamp((y - 1.1) / 12.5);                    // 0 = frisch, 1 = abgekaut bis auf Stummel
    return {
      a, y,
      m1: erupt(1.5, 3.5), m2: erupt(4, 7), m3: erupt(9, 14),
      milch: a < 13, wechsel: a >= 12 && a < 14.5,
      krone: lerp(1, 0.12, Math.pow(wearY, 0.85)),
      dentin: clamp(0.12 + y * 0.085),                       // Breite der Dentinbänder
      kunde: clamp(1 - Math.pow(clamp((y - 1.5) / 9.5), 0.9)), // Kunden schrumpfen, ab ~10–11 J. weg
      schneide: y < 10 ? 4 : y < 12.5 ? 3 : 2                // Schneidezähne fallen oft vorher aus
    };
  }
  function svgGebiss() {
    const z = zahnBild();
    let s = "";
    const gum = 150, bone = "#e9dfcb", boneD = "#bfae8f";
    // Kieferknochen
    s += `<path d="M20,${gum + 8} C20,${gum - 6} 60,${gum - 4} 118,${gum - 2} L470,${gum - 6} C492,${gum - 8} 500,${gum - 60} 506,${gum - 118} L520,${gum - 120} L520,${gum + 50} C470,${gum + 70} 300,${gum + 66} 150,${gum + 40} C90,${gum + 32} 40,${gum + 30} 20,${gum + 8}Z" fill="${bone}" stroke="${boneD}" stroke-width="1.5"/>`;
    // Schneidezähne (I1–I3 + C) vorn, schaufelartig
    for (let i = 0; i < 4; i++) {
      if (i >= z.schneide) { s += `<circle cx="${30 + i * 9}" cy="${gum - 2 - i * 2}" r="3" fill="${boneD}"/>`; continue; }
      const L = (z.milch && z.a < 6 ? 22 : 30) * lerp(1, 0.6, clamp((z.y - 2) / 10));
      s += `<path d="M${28 + i * 9},${gum - i * 2} l-${f1(L * 0.85)},-${f1(L * 0.45)} q-4,4 0,8 l${f1(L * 0.85 + 6)},${f1(L * 0.45 - 2)}z" fill="#f7f3e8" stroke="#bdb39f"/>`;
    }
    s += tag("Schneidezähne + Eckzahn", 12, gum + 58);
    s += tag("Lücke (Diastema)", 88, gum - 26, "middle");
    // Backenzähne: P2 P3 P4 | M1 M2 M3
    const teeth = [];
    const x0 = 140;
    const W = { p2: 34, p3: 40, p4m: 52, p4: 42, m1: 50, m2: 54, m3: 72 };
    let x = x0;
    const p4w = z.milch ? W.p4m : W.p4;
    teeth.push({ id: "P2", w: W.p2, lob: 1, e: 1, typ: "p" }, { id: "P3", w: W.p3, lob: 2, e: 1, typ: "p" },
      { id: z.milch ? "P4 (Milch)" : "P4", w: p4w, lob: z.milch ? 3 : 2, e: 1, typ: "p", milch: z.milch },
      { id: "M1", w: W.m1, lob: 2, e: z.m1, typ: "m" }, { id: "M2", w: W.m2, lob: 2, e: z.m2, typ: "m" }, { id: "M3", w: W.m3, lob: 3, e: z.m3, typ: "m" });
    const H = 40 * z.krone;
    const occ = [];
    for (const t of teeth) {
      const tx = x; x += t.w + 2;
      if (t.e <= 0.02) { s += `<path d="M${tx + 6},${gum + 10} q${t.w / 2 - 6},-12 ${t.w - 12},0 q-${t.w / 2 - 6},14 -${t.w - 12},0z" fill="#d8cfbd" stroke="#bdb39f" stroke-dasharray="3 2"/>` + tag("Anlage", tx + t.w / 2, gum + 34, "middle"); occ.push(null); continue; }
      const h = t.e < 1 ? 40 * t.e - 8 : (t.typ === "p" ? H * 0.82 : H);   // im Durchbruch noch unter dem Zahnfleisch
      const cusp = lerp(10, 0.5, clamp((z.y - 1.2) / 5)) * (t.e < 1 ? 1 : 1);
      // Seitenansicht: Krone mit Höckern
      let d = `M${tx},${gum + 4} L${tx},${gum - h}`;
      const lw = t.w / t.lob;
      for (let k = 0; k < t.lob; k++) d += ` L${f1(tx + lw * k + lw * 0.5)},${f1(gum - h - cusp)} L${f1(tx + lw * (k + 1))},${f1(gum - h)}`;
      d += ` L${tx + t.w},${gum + 4}Z`;
      const col = t.milch ? "#f3eee2" : "#fbf8f0";
      s += `<path d="${d}" fill="${col}" stroke="#a99c83" stroke-width="1.2"/>`;
      if (t.lob > 1) for (let k = 1; k < t.lob; k++) s += `<path d="M${f1(tx + lw * k)},${f1(gum - h)} L${f1(tx + lw * k)},${gum - 2}" stroke="#c8bca4"/>`;
      if (t.milch && z.wechsel) s += `<path d="M${tx + 8},${gum + 34} q${f1(t.w / 2 - 8)},-14 ${f1(t.w - 16)},0 q-${f1(t.w / 2 - 8)},12 -${f1(t.w - 16)},0z" fill="#fbf8f0" stroke="#a99c83" stroke-dasharray="3 2"/>` + tag("Ersatzzahn", tx + t.w / 2, gum + 58, "middle");
      s += tag(t.id, tx + t.w / 2, gum + 22, "middle");
      occ.push({ tx, t });
    }
    // Kaufläche (Draufsicht) oben
    const oy = 30;
    s += tag("Kaufläche von oben", x0, oy - 14);
    for (const o of occ) {
      if (!o || o.t.e < 0.85) continue;
      const { tx, t } = o, lw = t.w / t.lob;
      for (let k = 0; k < t.lob; k++) {
        const lx = tx + lw * k + 2, lwid = lw - 4, small = t.id === "M3" && k === 2 ? 0.7 : 1;
        const hh = 26 * small, yy = oy + (26 - hh) / 2;
        s += `<rect x="${f1(lx)}" y="${f1(yy)}" width="${f1(lwid)}" height="${f1(hh)}" rx="5" fill="#fbf8f0" stroke="#8f826b"/>`;
        // Dentin (braun) – wird mit dem Abschliff breiter
        const dw = Math.min(lwid, hh) * 0.42 * z.dentin * (t.e < 1 ? 0.3 : 1);
        s += `<rect x="${f1(lx + 2 + dw / 2)}" y="${f1(yy + 2 + dw / 2)}" width="${f1(Math.max(1, lwid - 4 - dw))}" height="${f1(Math.max(1, hh - 4 - dw))}" rx="4" fill="none" stroke="#9a6a3c" stroke-width="${f1(Math.max(0.8, dw))}"/>`;
        // Kunde: dunkle, schmelzumrandete Grube (Marke) – wird kleiner, verschwindet im Alter
        if (z.kunde > 0.04 && !(t.typ === "p" && z.y > 7 && t.id === "P2")) {
          const kk = z.kunde * (t.typ === "p" ? 0.75 : 1), kh = hh * 0.4 * Math.sqrt(kk), kw = lwid * 0.5 * kk + 1.5;
          const kx = lx + lwid / 2 - kw * 0.35, kyc = yy + hh / 2;
          s += `<path d="M${f1(kx)},${f1(kyc - kh)} q${f1(kw * 1.3)},${f1(kh)} 0,${f1(kh * 2)} q${f1(kw * 0.5)},${f1(-kh)} 0,${f1(-kh * 2)}z" fill="#3a2a1c" stroke="#fbf8f0" stroke-width="1.6" paint-order="stroke"/>`;
        }
      }
    }
    // Legende
    const ly = 228;
    s += `<rect x="140" y="${ly - 9}" width="12" height="10" fill="#fbf8f0" stroke="#8f826b"/>` + tag("Schmelz", 156, ly);
    s += `<rect x="214" y="${ly - 9}" width="12" height="10" fill="#9a6a3c"/>` + tag("Dentin", 230, ly);
    s += `<rect x="282" y="${ly - 9}" width="12" height="10" fill="#3a2a1c"/>` + tag("Kunde (Marke)", 298, ly);
    return `<svg viewBox="0 0 520 240" role="img" aria-label="Unterkiefer mit Backenzähnen">${s}</svg>`;
  }

  /* ---------- Merkmale als Text ---------- */
  function merkmale() {
    const n = st.n, fem = st.sex === "f", j = st.j, g = gehoern(), s = sommer(), z = zahnBild();
    const L = [];
    const kopf = n === 0 ? "Kurzes, rundes „Kindergesicht“, große Lichter, Lauscher im Verhältnis sehr groß."
      : n === 1 ? "Kurzes, schmales Haupt mit kindlichen Zügen; Lauscher wirken im Verhältnis zum Haupt sehr groß."
      : fem ? (n <= 3 ? "Haupt wird länger, Gesicht noch glatt." : "Langes, kräftiges Haupt („lang wirkendes Haupt“), breiter zwischen den Lichtern.")
      : n <= 2 ? "Noch schmales, langes, spitzes Haupt – kaum vom starken Jährling zu trennen." : n <= 4 ? "Haupt wirkt breiter und kräftiger." : "Breites, massiges Haupt; der Kopf wird tief getragen.";
    L.push(["Kopf von vorn", kopf + (n >= 2 ? " Die Maske (graues/buntes Gesicht, Muffelfleck, Stirnlocke) ist individuell und kein Altersbeweis – Scherer: rund 70 % Fehlzuordnungen." : "")]);
    const traeger = n <= 1 ? "Dünn und lang, fast senkrecht getragen." : fem ? (n <= 3 ? "Mittelstark, schräg getragen." : "Stärkerer Träger, deutlich kräftiger als beim Schmalreh.") : n <= 2 ? "Schlank, noch recht aufrecht." : n <= 4 ? "Wird stärker, Haltung schräger." : "Dick und kurz wirkend, fast waagrecht getragen – Haupt und Träger tief beim Ziehen.";
    L.push(["Träger", traeger]);
    const koerper = n === 0 ? "Klein, zierlich, hoch auf den Läufen." + (j < 5.6 ? " Fleckenkleid verliert sich bis zum ersten Winterhaar (Sept./Okt.)." : " In der Winterdecke wirken Kitze stärker, als sie sind – auf der Drückjagd die Führung beachten: meist zieht die Geiß vorn.")
      : n === 1 ? "Schlanker Körper auf langen, staksigen Läufen, flache, hochgezogene Bauchlinie; Umriss wirkt quadratisch."
      : fem ? (j < 1.9 && n >= 2 ? "Vor dem Setzen „kugelrund“, massiger Körper." : "Massiger, langer Rumpf mit breitem Rücken.") + (n >= 10 ? " Im hohen Alter knochig, eingefallene Flanken – aber Vorsicht: eine schwache Geltgeiß kann wie ein Schmalreh wirken." : "")
      : n <= 2 ? "Stich klein, wenig Muskulatur, gerader Rücken." : n <= 4 ? "Widerrist tritt hervor, Schulterblätter sichtbar, Rückenlinie meist gerade; 3- und 4-jährig kaum zu trennen." : n <= 7 ? "Kantig, muskulös, gedrungen; Umriss rechteckig, Schwerpunkt vorn, nach vorn abfallender Rücken." : "Überaltert: Muskulatur bildet sich zurück, durchhängender Ziemer, hervortretende Hüftknochen, „greisenhaft“.";
    L.push(["Körper", koerper]);
    let hint = fem ? `Spiegel ${s < 0.5 ? "groß und weiß (Winterhaar)" : "klein und gelblich (Sommerhaar)"}. Schürze – Haarbüschel unten am Spiegel – ${s < 0.85 ? "sichtbar: sicheres Zeichen für weibliches Reh." : "im Sommerhaar kaum zu sehen."}`
      : `Spiegel ${s < 0.5 ? "groß und weiß" : "klein und gelblich"}, keine Schürze; seitlich der Pinsel (ca. 10 cm Haarbüschel an der Brunftrute).`;
    hint += " Spiegelform (Herz ♀ / Niere ♂) ist kein eindeutiges Merkmal.";
    if (fem && n >= 2 && j >= 1.9 && j < 5) hint += " Pralle Spinne zwischen den Keulen = führende Geiß – Muttertierschutz!";
    if (fem && n >= 2 && j >= 5 && j < 7.5) hint += " Nach der Säugezeit (bis Ende Aug.) bildet sich die Spinne zurück; ab November sind Schmalreh und Geiß nicht mehr sicher zu trennen.";
    L.push(["Hinterteil", hint]);
    if (!fem) {
      const zt = { keins: "Noch kein Gehörn – die Rosenstöcke bilden sich ab dem Spätsommer.", zapfen: "Rosenstöcke als behaarte Zapfen auf dem „Kindskopf“.", bast: "Im Bast (Basthaut, stumpfe, runde Enden = Gehörn wächst noch).", fegen: "Wird gerade verfegt – Baststreifen hängen, Fegestellen an Gehölzen.", gefegt: "Gefegt: dunkles Gehörn mit hellen Enden.", ab: g.f < 0.08 ? "Frisch abgeworfen – blutige Rosenstockfläche, schnell von schwarzer Narbenhaut überzogen." : "Abgeworfen, schiebt das neue Gehörn im Bast." }[g.z];
      let t = zt + " ";
      if (n === 0) t += "Erstlingsgehörn: Knöpfe oder kurze Spießchen ohne Rosen; schieben Okt.–Nov., fegen Dez./Jan., Abwurf Jan./Feb.";
      else {
        t += `Typisch (nicht zwingend!): ${FORM[n]}. Rosenstöcke ${n <= 2 ? "hoch und dünn, Rosen sitzen deutlich über dem Haupt" : n <= 5 ? "mittelhoch, werden dicker" : "kurz und dick, Rosen tief, eng am Haupt, nach außen geneigt (evtl. Dachrosen)"}. Gehörnmasse ${n <= 3 ? "liegt oben" : n <= 6 ? "gut verteilt – mittelalte Böcke „prahlen“ mit bester Vereckung" : "liegt unten"}.`;
        t += ` Fegen „Alt vor Jung“: ${n === 1 ? "Jährling fegt spät (Mai/Juni)" : n <= 4 ? "fegt meist im April" : "alter Bock fegt früh (März/April)"}; Abwurf ${n === 1 ? "spät (Dez./Jan.)" : n <= 4 ? "Nov./Dez." : "früh (Okt./Nov.)"}.`;
        t += " Gehörnstärke folgt vor allem Äsung, Veranlagung und Kondition – kein Altersbeweis. Perlung ist ein individuelles Merkmal.";
      }
      L.push(["Gehörn", t]);
    } else if (n >= 1) L.push(["Kopfschmuck", "Ricken tragen kein Gehörn. Selten Stirnzapfen – bei der Geiß mit Decke überwachsen; der Knopfbock hat dagegen gefegte Knöpfe auf Minirosen."]);
    const sh = s > 0.95 ? "Rote Sommerdecke." : s < 0.05 ? "Graue Winterdecke." : s > 0.5 ? "Verfärbt gerade (überwiegend rot)." : "Verfärbt gerade (noch überwiegend grau).";
    L.push(["Haarwechsel", sh + ` „Jung vor Alt“: Junge verfärben im Mai bzw. September, alte im Juni bzw. Oktober. ${fem && n >= 2 ? "Geißen mit Kitzen oft erst Mitte/Ende Juni; „Oktober rot, Ricke tot“ – noch nicht verfärbte weibliche Stücke im Herbst sind schwach (vorher Kitz erlegen!)." : ""} Unsicher: starke Jährlinge und Zukunftsböcke verfärben teils bis Juli.`]);
    const verh = n === 0 ? "Folgt der Geiß; auf der Drückjagd zieht meist die Geiß voran."
      : n === 1 ? "Neugierig, verspielt, sorglos, tagaktiv; kommt früh und regelmäßig auf die Äsung, sichert nervös zurück (Platzbock!)."
      : fem ? "Vorsichtig, misstrauisch; alte Geißen sind aus Erfahrung sehr heimlich."
      : n <= 4 ? "Erobert Territorium, kampflustig zwischen Verfegen und Brunft, fegt und plätzt intensiv." : "Misstrauisch, unregelmäßige Wechsel, tritt spät (oft nach Büchsenlicht) und lautlos aus, äst dann vertraut.";
    L.push(["Verhalten", verh]);
    let gb;
    if (z.a < 13) gb = `Milchgebiss mit dreiteiligem (dreihöckerigem) drittem Prämolaren – sicheres Zeichen: höchstens 12–14 Monate. M1 ${z.m1 >= 1 ? "da" : z.m1 > 0 ? "bricht durch" : "fehlt"}, M2 ${z.m2 >= 1 ? "da" : z.m2 > 0 ? "bricht durch" : "fehlt"}, M3 ${z.m3 >= 1 ? "da" : z.m3 > 0 ? "bricht durch" : "fehlt"}.`;
    else if (z.a < 15) gb = "Zahnwechsel gerade abgeschlossen: dritter Prämolar jetzt zweiteilig, M3 voll da. Bis hierher ist das Alter am Gebiss sicher bestimmbar.";
    else {
      const stufe = z.y < 2 ? "1¼–2 J.: scharfe Kämme, Dentin nur als feine Linien, große Kunden" : z.y < 3 ? "2–3 J.: Dentinbänder etwa so breit wie die Schmelzleisten, Kunden noch groß" : z.y < 4.5 ? "3–4 J.: Dentin breiter als der Schmelz, Höcker abgerundet" : z.y < 7 ? "ca. 5–6 J.: Kaufläche flacher, Kunden deutlich kleiner, Krone niedriger" : z.y < 10 ? "ca. 7–9 J.: Kunden nur noch kleine Inseln, an den Prämolaren meist verschwunden" : z.y < 12.5 ? "ca. 10–12 J.: Kunden verschwunden, Kronen bis nahe ans Zahnfleisch abgekaut; Schneidezähne fallen oft aus – Äsen wird schwierig" : "über 12 J.: nur noch Zahnstummel, teils bis zu den Wurzeln";
      gb = `Abschliff (Graubünden-Schema): ${stufe}. Nur eine Schätzung – Abrieb hängt stark von Äsung, Boden und Schmelzhärte ab (Böcke ca. 3 % härterer Schmelz).`;
    }
    L.push(["Gebiss (erlegtes Stück)", gb]);
    return L;
  }
  function sicherheit() {
    const n = st.n;
    if (n === 0) return [92, "Kitz: am Körperbau und Gebiss gut anzusprechen; Bockkitz im Winter an Rosenstock-Zapfen, Rickenkitz an der Schürze."];
    if (n === 1) return [78, "Jährling/Schmalreh: gut erkennbar. Reimoser et al.: rund 80 % der Einjährigen an Schädeln richtig eingestuft; Stubbe: nur gut 60 % am Unterkiefer – im Herbst erlegte Jährlinge werden oft für Zweijährige gehalten."];
    if (n === 2) return [45, "Zweijährig: oft nicht vom starken Jährling bzw. Dreijährigen zu trennen."];
    if (n === 3) return [33, "Dreijährig: nur noch knapp ein Drittel der Schätzungen trifft (Reimoser et al. 1999)."];
    if (n <= 5) return [15, "4 und 5 Jahre sind am Zahnschliff nicht unterscheidbar (Reimoser et al. 2004); Fünfjährige von nur 13 % der Jäger richtig bestimmt (Stubbe). Praxis: nur „mittelalt“ (2–4) oder „alt“ (ab 5)."];
    return [10, "Exaktes Alter nicht bestimmbar – nur Altersklasse „alt“. Bei Fehlschätzungen wird in ca. 90 % der Fälle zu alt geschätzt (Rieck 1970). Genau: nur die Zementzonen-Analyse am M1 im Labor."];
  }

  /* ---------- Jahreskalender (Gehörn/Haar über das Jagdjahr) ---------- */
  function kalender() {
    let s = "";
    const W = 12 * 30, rows = st.sex === "m" ? [["Gehörn", "g"], ["Haar", "h"]] : [["Haar", "h"]];
    rows.forEach(([lbl, k], ri) => {
      const y = 18 + ri * 26;
      s += `<text x="0" y="${y + 12}" class="ra-lbl">${lbl}</text>`;
      for (let i = 0; i < 48; i++) {
        const jj = i / 4 + 0.125;
        let c;
        if (k === "g") { const g = gehoern(st.n, jj); c = { keins: "#d9d2c4", zapfen: "#b4a48c", bast: BAST, fegen: "#b9273a", gefegt: HORN, ab: g.f < 0.1 ? "#7a2a22" : BAST }[g.z]; if (g.z === "ab" && g.f >= 0.1) c = "#a99a89"; }
        else c = mix("#6f6253", "#b4562b", sommer(st.n, st.sex, jj));
        if (st.n === 0 && jj < 2) c = "#ece7dd";
        s += `<rect x="${60 + i * 7.5}" y="${y}" width="7.6" height="16" fill="${c}"/>`;
      }
    });
    const yb = 18 + rows.length * 26;
    MON.forEach((m, i) => { s += `<text x="${60 + i * 30 + 15}" y="${yb + 6}" class="ra-lbl" text-anchor="middle">${m}</text>`; });
    s += `<rect x="${60 + st.j * 30 + 14}" y="10" width="3" height="${rows.length * 26 + 4}" fill="#A0CE4E"/>`;
    return `<svg viewBox="0 0 430 ${yb + 12}" class="ra-kal" role="img" aria-label="Jahreslauf">${s}</svg>`;
  }

  /* ---------- Aufbau ---------- */
  root.innerHTML = `
    <div class="ra-ctrl">
      <div class="ra-age">
        <div class="ra-age-top"><span class="lbl">Alter</span><strong id="ra-age-out"></strong></div>
        <input type="range" id="ra-n" min="0" max="14" step="0.01" value="1" aria-label="Alter in Jahren (0 = Kitz)">
        <div class="ra-ticks">${Array.from({ length: 15 }, (_, i) => `<span>${i === 0 ? "Kitz" : i}</span>`).join("")}</div>
      </div>
      <div class="ra-row">
        <div class="filters" id="ra-sex" role="group" aria-label="Geschlecht"><button type="button" data-v="m" aria-pressed="true">♂ Bock</button><button type="button" data-v="f" aria-pressed="false">♀ Ricke</button></div>
        <div class="filters ra-mon" id="ra-mon" role="group" aria-label="Monat">${MON.map((m, i) => `<button type="button" data-v="${i}" aria-pressed="${i === 1}">${m}</button>`).join("")}</div>
        <button type="button" class="ra-play" id="ra-play" aria-pressed="false">▶ Jahre durchlaufen</button>
      </div>
    </div>
    <div class="ra-head"><div><span class="ra-klasse" id="ra-klasse"></span><span class="ra-sub" id="ra-sub"></span></div>
      <div class="ra-sich"><span>Wie sicher ist die Altersansprache?</span><div class="ra-bar"><i id="ra-bar"></i></div><small id="ra-sich-t"></small></div></div>
    <div class="ra-grid">
      ${[["kopf", "Kopf von vorn", ""], ["seite", "Seitenansicht", " ra-wide"], ["hinten", "Hinterteil – Spiegel", ""], ["gebiss", "Gebiss – linker Unterkiefer (erlegtes Stück)", " ra-wide"]].map(([a, t, c]) =>
        `<figure class="ra-fig${c}"><figcaption>${t}</figcaption><div class="ra-foto" data-a="${a}"><canvas class="ra-morph" width="${a === "seite" ? 960 : a === "gebiss" ? 960 : 640}" height="${a === "seite" ? 540 : a === "gebiss" ? 370 : 480}"></canvas></div><p class="ra-fcap" data-a="${a}"></p></figure>`).join("")}
    </div>
    <div class="ra-kalbox"><div class="lbl">Jahreslauf dieses Stücks</div><div id="ra-kal"></div><p class="ra-legend"><i style="background:${BAST}"></i>Bast <i style="background:#b9273a"></i>Fegen <i style="background:${HORN}"></i>gefegt <i style="background:#7a2a22"></i>Abwurf <i style="background:#b4562b"></i>Sommerhaar <i style="background:#6f6253"></i>Winterhaar</p></div>
    <div class="ra-merk" id="ra-merk"></div>
    <div class="ra-hinweis">
      <h4>Was die Forschung sagt</h4>
      <ul>
        <li><b>Albrecht Herzog von Bayern</b> beobachtete über Jahrzehnte markierte Rehe in seinem eingezäunten Revier in Weichselboden (Steiermark). Seine Sammlung, darunter 1.290 Bockschädel und 3.425 Abwurfstangen, zeigt: Gehörnform und -stärke schwanken bei demselben Bock von Jahr zu Jahr und sind kein Altersmaßstab. (Buch: „Über Rehe in einem steirischen Gebirgsrevier“, Sammlung im Rehmuseum Berchtesgaden.)</li>
        <li><b>Reimoser et al. (1991, 1999, 2004)</b>, Österreich: 77 erfahrene Jäger schätzten 126 Unterkiefer markierter Rehe (1–8 Jahre); nur 48 % lagen richtig. Einjährige wurden zu knapp 80 % richtig eingestuft, Dreijährige nur zu einem Drittel. Vier- und Fünfjährige lassen sich am Zahnschliff nicht unterscheiden.</li>
        <li><b>Stubbe</b> (Eberswalde): 117 Jäger und 25 Unterkiefer bekannten Alters; nur gut 60 % der Jährlinge und 13 % der Fünfjährigen richtig. <b>Rieck (1970):</b> Wenn falsch geschätzt wird, dann zu 90 % zu alt.</li>
        <li><b>Sicher</b> ist das Alter nur bis 12–14 Monate: Bis dahin ist der dritte Backenzahn dreiteilig (Milchzahn), danach zweiteilig. Das genaue Alter liefert nur die Zementzonen-Analyse am M1. Die Forschungsstelle für Jagdkunde Bonn bietet sie an, für Jäger aus NRW kostenlos.</li>
        <li><b>Für die Praxis:</b> Kitz, Jährling/Schmalreh, mittelalt (2–4), alt (ab 5). Immer das Gesamtbild aus Körper, Verhalten und Kalender ansprechen, nie ein einzelnes Merkmal.</li>
      </ul>
      <div id="ra-gal" class="ra-gal"></div>
      <p class="ra-note">Die Fotos zeigen verschiedene Stücke; beim Schieben werden sie über Passpunkte (Lichter, Lauscher, Windfang, Rosenstöcke, Widerrist, Keulen, Läufe bzw. Zahnreihe) aufeinander ausgerichtet und ineinander verformt. Einzelne Stücke weichen stark ab, etwa durch Kondition, Setzzeitpunkt oder Äsung. Monate sind Faustwerte für das Flachland; im Gebirge liegt alles später.</p>
      <details class="ra-q"><summary>Quellen</summary><ol>${window.REHALTER.quellen.map(q => `<li><a href="${q.u}" target="_blank" rel="noopener">${q.t}</a></li>`).join("")}</ol></details>
    </div>`;

  /* ---------- Echte Fotos: Überblendung zwischen den Nachbar-Altersstufen ---------- */
  const FOTOS = ((window.REHALTER_FOTOS || {}).fotos || []).filter(f => f.bild && f.bild.datei);
  st.mode = "foto";
  const MORPH = window.REHALTER_MORPH || null;
  const hatMarke = f => !!(MORPH && MORPH.hat(f.bild.datei));
  const mdist = (a, b) => { const d = Math.abs(a - b) % 12; return Math.min(d, 12 - d); };
  const esc = t => String(t || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function fotoMix(ansicht) {
    // Gebiss: unter 13 Monaten Milchgebiss-Schema, danach Abschliff-Reihe nach tatsächlichem Alter
    const mx = st.x * 12 + st.j - 2;
    const x = ansicht === "gebiss" ? (mx < 13 ? 0 : Math.max(1.25, mx / 12)) : st.x;
    let pool = FOTOS.filter(f => f.ansicht === ansicht && (f.sex === "x" || f.sex === st.sex || (st.n === 0 && f.alter === 0)));
    if (MORPH && pool.some(hatMarke)) pool = pool.filter(hatMarke);   // nur Fotos mit Passpunkten – sonst kein sauberes Morphing
    if (!pool.length) return [];
    const best = {};                                   // je Altersstufe das Foto mit dem passendsten Monat
    // Fotoserien desselben Bocks (prio) zuerst – dann wirkt die Überblendung wie ein Altern; sonst passendster Monat
    const score = f => mdist(f.j, st.j) - (f.prio ? 3 : 0) + (f.ca ? 1 : 0) - (hatMarke(f) ? 8 : 0);   // Fotos mit Passpunkten (Morphing) zuerst
    for (const f of pool) { const k = f.alter, b = best[k]; if (!b || score(f) < score(b)) best[k] = f; }
    const stufen = Object.keys(best).map(Number).sort((a, b) => a - b);
    const lo = stufen.filter(a => a <= x).pop(), hi = stufen.find(a => a >= x);
    let res;
    if (lo === undefined || hi === undefined || lo === hi) res = [[best[lo === undefined ? hi : lo], 1]];
    else {                                             // gleitende Überblendung zwischen den beiden Nachbar-Altersstufen
      const u = (x - lo) / (hi - lo), t = u * u * (3 - 2 * u);
      res = [[best[lo], 1 - t], [best[hi], t]];
    }
    const dom = res.reduce((a, b) => (b[1] > a[1] ? b : a));
    res.stufen = stufen.map(a => best[a]); res.dom = dom[0];
    res.genau = Math.abs(dom[0].alter - x) < 0.6 || res.length > 1;
    return res;
  }
  function zeigeFotos() {
    root.className = "ra-mode-" + st.mode;
    for (const box of root.querySelectorAll(".ra-foto")) {
      const a = box.dataset.a, mix = fotoMix(a), cap = root.querySelector(`.ra-fcap[data-a="${a}"]`);
      box.closest("figure").classList.toggle("ra-hatfoto", mix.length > 0);
      const cv = box.querySelector("canvas.ra-morph");
      const morphbar = MORPH && mix.length && mix.every(([f]) => hatMarke(f));
      box.classList.toggle("ra-morphing", !!morphbar);
      if (morphbar) {
        const dateien = FOTOS.filter(f => f.ansicht === a && hatMarke(f)).map(f => f.bild.datei);
        const [fa] = mix[0], fb = mix[1] ? mix[1][0] : null, t = mix[1] ? mix[1][1] : 0;
        MORPH.zeichne(cv, a, dateien, fa.bild.datei, fb && fb.bild.datei, t, () => zeigeFotos());
      }
      const an = new Map(mix.map(([f, w]) => [f.bild.datei, w]));
      for (const img of box.querySelectorAll("img")) if (!an.has(img.dataset.src) || morphbar) img.style.opacity = 0;
      if (!morphbar) mix.forEach(([f, w], i) => {
        let img = [...box.querySelectorAll("img")].find(im => im.dataset.src === f.bild.datei);
        if (!img) { img = new Image(); img.alt = f.titel; img.dataset.src = f.bild.datei; img.src = f.bild.datei; img.style.opacity = 0; box.appendChild(img); requestAnimationFrame(() => requestAnimationFrame(() => (img.style.opacity = img.dataset.w))); }
        img.dataset.w = i === 0 ? 1 : f1(w);        // unteres Bild deckend, oberes blendet stufenlos darüber
        img.style.zIndex = i + 1;
        if (img.complete) img.style.opacity = img.dataset.w;
      });
      // nur Bildunterschrift neu schreiben, wenn sich die Fotos oder Anteile merklich ändern (flüssiges Ziehen)
      const key = mix.map(([f, w]) => f.bild.datei + Math.round(w * 20)).join("|") + st.mode;
      if (cap.dataset.key === key) continue;
      cap.dataset.key = key;
      if (!mix.length) { cap.innerHTML = "Für diese Ansicht gibt es noch kein passendes Foto."; continue; }
      const alt = f => a === "gebiss" ? f.beleg : f.alter === 0 ? "Kitz" : `${f.alter}${f.ca ? " (ca.)" : ""} J.`;
      const f = mix.dom;
      cap.innerHTML = mix.map(([g, w]) => `<b>${esc(alt(g))}</b> · ${esc(g.titel)}${g.j !== undefined && a !== "gebiss" ? ` (${MONL[g.j]})` : ""}${mix.length > 1 ? ` <span class="ra-pct">${Math.round((g === mix[0][0] ? 1 - mix[1][1] : w) * 100)} %</span>` : ""}`).join(" → ")
        + (mix.genau ? "" : ` <span class="ra-pct">nächstes Foto – für dieses Alter keins</span>`)
        + `<small>${f.bild.quelle ? `<a href="${esc(f.bild.quelle)}" target="_blank" rel="noopener">${esc(f.bild.autor || "Quelle")}</a>` : esc(f.bild.autor || "")} – ${esc(f.bild.lizenz || "")}</small>`
        + (mix.stufen.length > 1 ? `<span class="ra-strip">${mix.stufen.map(g => `<button type="button" data-n="${Math.min(14, g.alter)}" aria-pressed="${g === f}" title="${esc(alt(g) + " – " + g.titel)}"><img src="${esc(g.bild.datei)}" alt="" loading="lazy"><i>${esc(a === "gebiss" ? g.beleg.replace(/ ?jährig/, "") : g.alter === 0 ? "Kitz" : g.alter)}</i></button>`).join("")}</span>` : "");
    }
  }
  // stufenlose Reglerstellung setzen: Fotos immer, Zeichnungen/Texte nur beim Wechsel des Altersjahres
  function setX(x) {
    st.x = clamp(x, 0, 14);
    const n = Math.round(st.x);
    if (n !== st.n) { st.n = n; draw(); } else zeigeFotos();
    const r = $("#ra-n"); if (document.activeElement !== r) r.value = st.x;
  }
  // gleitend zu einem Alter fahren (Bildleiste, Durchlauf)
  let anim = null;
  function fahre(ziel, ms, fertig) {
    cancelAnimationFrame(anim);
    const von = st.x, t0 = performance.now();
    const step = now => { const u = clamp((now - t0) / ms); setX(von + (ziel - von) * (u * u * (3 - 2 * u))); if (u < 1) anim = requestAnimationFrame(step); else if (fertig) fertig(); };
    anim = requestAnimationFrame(step);
  }
  root.addEventListener("click", e => { const b = e.target.closest(".ra-strip button"); if (b) fahre(+b.dataset.n, 900); });

  function zeichne() {                              // die vier Zeichnungen – morphen stufenlos mit st.x
    $("#ra-kopf").innerHTML = svgKopf();
    $("#ra-seite").innerHTML = svgSeite();
    $("#ra-hinten").innerHTML = svgHinten();
    $("#ra-gebiss").innerHTML = svgGebiss();
  }
  function draw() {
    const n = st.n;
    if (n === 0 && st.j < 2) st.j = 2;            // Kitze gibt es erst ab der Setzzeit
    root.querySelectorAll("#ra-mon button").forEach(b => { b.setAttribute("aria-pressed", String(+b.dataset.v === st.j)); b.disabled = n === 0 && +b.dataset.v < 2; });
    root.querySelectorAll("#ra-sex button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === st.sex)));
    if (document.activeElement !== $("#ra-n")) $("#ra-n").value = st.x;
    const a = Math.round(monate());
    $("#ra-age-out").textContent = n === 0 ? `Kitz – ca. ${a} Monate` : `${n} ${n === 1 ? "Jahr" : "Jahre"} (im ${MONL[st.j]} ca. ${Math.floor(a / 12)} J. ${a % 12} Mon.)`;
    $("#ra-klasse").textContent = klasse();
    const g = gehoern();
    $("#ra-sub").textContent = ` · ${MONL[st.j]}` + (st.sex === "m" && n >= 0 ? ` · Gehörn: ${{ keins: "–", zapfen: "Rosenstock-Zapfen", bast: "im Bast", fegen: "fegt", gefegt: "gefegt", ab: "abgeworfen" + (g.f > 0.08 ? ", schiebt neu" : "") }[g.z]}` : "");
    const [p, t] = sicherheit();
    $("#ra-bar").style.width = p + "%"; $("#ra-bar").style.background = p > 70 ? "#A0CE4E" : p > 30 ? "#e0b341" : "#d9534f";
    $("#ra-sich-t").textContent = t;
    $("#ra-kal").innerHTML = kalender();
    $("#ra-merk").innerHTML = merkmale().map(([k, v]) => `<div class="ra-m"><h5>${k}</h5><p>${v}</p></div>`).join("");
    zeigeFotos();
  }
  // Galerie: Rosenstöcke jung/alt und Lebens-Abwurfreihen (Rehmuseum Berchtesgaden, Sammlung Albrecht von Bayern)
  const GAL = FOTOS.filter(f => f.ansicht === "gehoern");
  if (GAL.length) $("#ra-gal").innerHTML = `<h4>Gehörn im Lauf des Lebens</h4><div class="ra-gal-grid">${GAL.map(f => `<figure><a href="${esc(f.bild.datei)}" target="_blank" rel="noopener"><img src="${esc(f.bild.datei)}" alt="${esc(f.titel)}" loading="lazy"></a><figcaption>${esc(f.titel)}<small>${f.bild.quelle ? `<a href="${esc(f.bild.quelle)}" target="_blank" rel="noopener">${esc(f.bild.autor || "Quelle")}</a>` : esc(f.bild.autor)} – ${esc(f.bild.lizenz)}</small></figcaption></figure>`).join("")}</div>`;
  root.addEventListener("load", e => { if (e.target.tagName === "IMG" && e.target.dataset.w) e.target.style.opacity = e.target.dataset.w; }, true);
  $("#ra-n").addEventListener("input", e => { cancelAnimationFrame(anim); setX(+e.target.value); });
  $("#ra-n").addEventListener("change", e => { e.target.blur(); });
  $("#ra-sex").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { st.sex = b.dataset.v; draw(); } });
  $("#ra-mon").addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) { st.j = +b.dataset.v; draw(); } });
  let laeuft = false;
  $("#ra-play").addEventListener("click", e => {
    const b = e.currentTarget;
    const stopp = () => { laeuft = false; cancelAnimationFrame(anim); b.textContent = "▶ Jahre durchlaufen"; b.setAttribute("aria-pressed", "false"); };
    if (laeuft) return stopp();
    laeuft = true; b.textContent = "■ Stopp"; b.setAttribute("aria-pressed", "true");
    const runde = () => { if (!laeuft) return; if (st.x >= 13.99) setX(0); fahre(14, (14 - st.x) * 1600, () => setTimeout(runde, 1200)); };
    runde();
  });
  draw();

  const btn = document.getElementById("ra-toggle"), panel = document.getElementById("ra-panel");
  if (btn && panel) {
    const open = o => (typeof setOpen === "function" ? setOpen(btn, panel, o) : (panel.classList.toggle("open", o), btn.setAttribute("aria-expanded", String(o))));
    btn.addEventListener("click", () => open(btn.getAttribute("aria-expanded") !== "true"));
    document.querySelectorAll(".nav a[href='#rehalter']").forEach(a => a.addEventListener("click", () => open(true)));
  }
})();
