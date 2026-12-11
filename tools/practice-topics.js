/* =========================================================
   PRACTICE PROBLEM GENERATOR — TOPICS
   ---------------------------------------------------------
   Each topic has:
     course:  group name in the topic menu
     ch:      (optional) chapter number. Topics with a chapter
              are included in Review Mix and Mock Test.
     name:    label shown to students
     gen():   returns a new random problem:
       prompt:  question (math between \\( \\) or \\[ \\])
       fields:  answer boxes, each { label, answer, type, group, options }
                  type "num" (default)  number; fractions like 3/4 OK
                  type "interval"       interval notation, answer is a
                                        list of [lo, loClosed, hi, hiClosed]
                  type "choice"         drop-down; answer is one of options
                  type "text"           exact text (e.g. binary)
                Fields that share a `group` may be entered in any order.
       explain: worked solution

   Link to one topic with practice.html?topic=TOPIC-ID
   ========================================================= */

/* ---------- helpers ---------- */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));             // random int in [a,b]
const RNZ = (a, b) => { let x; do { x = R(a, b); } while (x === 0); return x; }; // non-zero
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const INF = Infinity;

// Number → fraction parts, e.g. 0.75 → [3, 4]
function toFrac(x) {
  if (Number.isInteger(x)) return [x, 1];
  for (let d = 2; d <= 1000; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return [n, d]; }
  return null;
}
// Plain text number: 3/4, -2, 0.1235
function num(x) {
  if (x === INF) return "∞"; if (x === -INF) return "-∞";
  const f = toFrac(x); if (!f) return String(Math.round(x * 10000) / 10000);
  return f[1] === 1 ? `${f[0]}` : `${f[0]}/${f[1]}`;
}
// TeX number: \tfrac{3}{4}
function tnum(x) {
  if (x === INF) return "\\infty"; if (x === -INF) return "-\\infty";
  const f = toFrac(x); if (!f) return String(Math.round(x * 10000) / 10000);
  return f[1] === 1 ? `${f[0]}` : `${f[0] < 0 ? "-" : ""}\\tfrac{${Math.abs(f[0])}}{${f[1]}}`;
}
const frac = (n, d) => tnum(n / d);
const plainFrac = (n, d) => num(n / d);
const sgn = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);                            // "+ 3" / "- 3"
const term = (c, x) => (c === 1 ? x : c === -1 ? `-${x}` : `${c}${x}`);
const par = (v) => (v < 0 ? `(${v})` : `${v}`);                               // wrap negatives
// Polynomial from coefficients, highest power first: [2,-3,0,5] → 2x^3 - 3x^2 + 5
function poly(cs, v = "x") {
  const n = cs.length - 1; let s = "";
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = n - i, a = Math.abs(c);
    let t = a === 1 && p > 0 ? "" : String(a);
    if (p >= 1) t += v + (p > 1 ? `^{${p}}` : "");
    s += s === "" ? (c < 0 ? "-" : "") + t : (c < 0 ? " - " : " + ") + t;
  });
  return s || "0";
}
const cf = (v) => (v === 1 ? "" : v === -1 ? "-" : tnum(v));            // coefficient: 1x → x
const pm = (v) => (v ? " " + sgn(v) : "");                              // " + 3", " - 3", or nothing for 0
const xm = (p) => (p === 0 ? "x" : `x ${p > 0 ? "-" : "+"} ${Math.abs(p)}`); // x - p
// Complex number a + bi in TeX
function cx(a, b) {
  const bi = Math.abs(b) === 1 ? "i" : `${Math.abs(b)}i`;
  if (b === 0) return `${a}`;
  if (a === 0) return `${b < 0 ? "-" : ""}${bi}`;
  return `${a} ${b < 0 ? "-" : "+"} ${bi}`;
}
// Interval list → TeX
function tiv(list) {
  return list.map(([lo, lc, hi, hc]) => `${lc ? "[" : "("}${tnum(lo)},\\ ${tnum(hi)}${hc ? "]" : ")"}`).join(" \\cup ");
}
const COMPLEX_FIELDS = (a, b) => [{ label: "Real part a =", answer: a }, { label: "Imaginary part b =", answer: b }];

const shuffleArr = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- pictures inside problems ---------- */
// Coordinate grid (-10..10) with lines {m, b, dashed, color, shade: "above"|"below"} and points [[x, y], …]
function gridSVG(lines = [], pts = []) {
  const N = 10, S = 280, u = S / (2 * N), X = (x) => (x + N) * u, Y = (y) => (N - y) * u;
  let g = "";
  for (let i = -N; i <= N; i++) {
    const c = i === 0 ? "#1c2420" : "#e3e9e5", w = i === 0 ? 1.6 : 1;
    g += `<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${S}" stroke="${c}" stroke-width="${w}"/><line x1="0" y1="${Y(i)}" x2="${S}" y2="${Y(i)}" stroke="${c}" stroke-width="${w}"/>`;
    if (i && i % 2 === 0 && Math.abs(i) < N) g += `<text x="${X(i)}" y="${Y(0) + 11}" font-size="8" text-anchor="middle" fill="#59655e">${i}</text><text x="${X(0) - 3}" y="${Y(i) + 3}" font-size="8" text-anchor="end" fill="#59655e">${i}</text>`;
  }
  for (const L of lines) {
    const ya = L.m * -N - 2 + L.b, yb = L.m * N + 2 + L.b, color = L.color || "#0f5a34";
    const y1 = L.m * (-N - 2) + L.b, y2 = L.m * (N + 2) + L.b;
    if (L.shade) { const edge = L.shade === "above" ? N + 50 : -N - 50; g += `<polygon points="${X(-N - 2)},${Y(y1)} ${X(N + 2)},${Y(y2)} ${X(N + 2)},${Y(edge)} ${X(-N - 2)},${Y(edge)}" fill="${color}" fill-opacity="0.16"/>`; }
    g += `<line x1="${X(-N - 2)}" y1="${Y(y1)}" x2="${X(N + 2)}" y2="${Y(y2)}" stroke="${color}" stroke-width="2.6"${L.dashed ? ' stroke-dasharray="7 5"' : ""}/>`;
  }
  for (const [x, y] of pts) g += `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#f0b323" stroke="#0a4528" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="Coordinate graph" style="display:block;margin:12px auto 0;max-width:100%;height:auto;background:#fff;border:1px solid #d9e0dc;border-radius:6px"><defs><clipPath id="gc"><rect width="${S}" height="${S}"/></clipPath></defs><g clip-path="url(#gc)">${g}</g></svg>`;
}
// Number line around k with an open/closed circle and a ray to the left or right
function numberLineSVG(k, closed, right) {
  const W = 320, H = 64, lo = k - 6, hi = k + 6, X = (v) => 20 + ((v - lo) / (hi - lo)) * (W - 40), y = 30;
  let g = `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#1c2420" stroke-width="1.5"/>`;
  for (let v = lo; v <= hi; v++) g += `<line x1="${X(v)}" y1="${y - 5}" x2="${X(v)}" y2="${y + 5}" stroke="#1c2420"/><text x="${X(v)}" y="${y + 20}" font-size="10" text-anchor="middle" fill="${v === k ? "#0a4528" : "#59655e"}" font-weight="${v === k ? 700 : 400}">${v}</text>`;
  const end = right ? W - 10 : 10;
  g += `<line x1="${X(k)}" y1="${y}" x2="${end}" y2="${y}" stroke="#177044" stroke-width="5"/>`;
  g += right ? `<polygon points="${W - 4},${y} ${W - 16},${y - 7} ${W - 16},${y + 7}" fill="#177044"/>` : `<polygon points="4,${y} 16,${y - 7} 16,${y + 7}" fill="#177044"/>`;
  g += `<circle cx="${X(k)}" cy="${y}" r="6.5" fill="${closed ? "#177044" : "#fff"}" stroke="#177044" stroke-width="2.5"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Number line" style="display:block;margin:12px auto 0;max-width:100%;height:auto">${g}</svg>`;
}
// A line with a "nice" slope rise/run whose points land on the grid
function niceLine() {
  let p, q, b, x1, y1;
  do { q = pick([1, 1, 2, 3, 4]); p = RNZ(-6, 6); const g = gcd(p, q); p /= g; q /= g; b = R(-6, 6); x1 = q * R(-2, 1); y1 = b + (p * x1) / q; }
  while (Math.abs(b + p) > 8 || Math.abs(y1) > 9 || Math.abs(y1 + p) > 9 || Math.abs(x1 + q) > 9);
  return { m: p / q, b, x1, y1, x2: x1 + q, y2: y1 + p, rise: p, run: q };
}
// A line through (x, y) with a simple slope and a whole-number y-intercept
function lineThrough(x, y) {
  let m, b; do { m = pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]); b = y - m * x; } while (!Number.isInteger(b) || Math.abs(b) > 8);
  return { m, b };
}

const TR = "Advanced Algebra · Test Review (Ch. 1–3, 5.1–5.4)";
const CF = "Calculus · Final Review (Ch. 1–3, 5, 8.7)";
const AA = "Applied Algebra · Final Review";

/* ---------- helpers for the Semester 2 topics ---------- */
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const nCr = (n, r) => Math.round(fact(n) / (fact(r) * fact(n - r)));
const nPr = (n, r) => Math.round(fact(n) / fact(n - r));
// P(Z < z) for the standard normal distribution
function normCdf(z) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
  return z >= 0 ? (1 + e) / 2 : (1 - e) / 2;
}
const r4 = (x) => Math.round(x * 10000) / 10000;
const z2 = (z) => (Math.round(z * 100) / 100).toFixed(2);
const vm = (v, p) => (p === 0 ? v : `${v} ${p > 0 ? "-" : "+"} ${Math.abs(p)}`);   // x - p with any variable
// Exact trig values as text ("√3/2") and TeX
const EXACT = [[0, "0"], [0.5, "1/2"], [Math.SQRT2 / 2, "√2/2"], [Math.sqrt(3) / 2, "√3/2"], [1, "1"], [Math.sqrt(3) / 3, "√3/3"], [Math.sqrt(3), "√3"]];
function exactStr(v) {
  if (Math.abs(v) > 1e6) return "undefined";
  for (const [x, s] of EXACT) if (Math.abs(Math.abs(v) - x) < 1e-9) return (v < -1e-9 && s !== "0" ? "-" : "") + s;
  return null;
}
const exactTex = (s) => s === "undefined" ? "\\text{undefined}" : s.replace(/√(\d)\/(\d)/, "\\tfrac{\\sqrt{$1}}{$2}").replace(/^(-?)1\/2$/, "$1\\tfrac{1}{2}").replace(/√(\d)/, "\\sqrt{$1}");
// n·π/d in lowest terms, as TeX and as text
function piParts(n, d) { const g = gcd(n, d) || 1; return [n / g, d / g]; }
function piTex(n, d) {
  [n, d] = piParts(n, d); if (n === 0) return "0";
  const a = Math.abs(n), top = (a === 1 ? "" : a) + "\\pi", s = n < 0 ? "-" : "";
  return d === 1 ? s + top : `${s}\\tfrac{${top}}{${d}}`;
}
function piText(n, d) {
  [n, d] = piParts(n, d); if (n === 0) return "0";
  const a = Math.abs(n), top = (a === 1 ? "" : a) + "π", s = n < 0 ? "-" : "";
  return d === 1 ? s + top : `${s}${top}/${d}`;
}
const piArg = (k) => (k === 1 ? "\\pi x" : `\\tfrac{\\pi}{${k}}x`);
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]];
const S2 = "Advanced Algebra · Semester 2";
const CU = "Calculus · Final Unit (6.1–7.3)";
// v·π as TeX, e.g. 8/3 → \tfrac{8\pi}{3}
function piC(v) {
  let d = 1; while (d < 1000 && Math.abs(v * d - Math.round(v * d)) > 1e-9) d++;
  const n = Math.round(v * d), a = Math.abs(n), s = n < 0 ? "-" : "", top = (a === 1 ? "" : a) + "\\pi";
  return d === 1 ? s + top : `${s}\\tfrac{${top}}{${d}}`;
}
const pw1 = (base, e) => (e === 1 ? `${base}` : `${base}^{${e}}`);   // x^{1} → x

/* Exams for Review Mix and Mock Test. A topic joins an exam with
   exam: "calc" and ch: N  (topics with only ch: N belong to "alg2"). */
const EXAMS = {
  alg2: { title: "Advanced Algebra Test: Ch. 1–3 & 5.1–5.4", chapters: [[1, "Ch. 1"], [2, "Ch. 2"], [3, "Ch. 3"], [5, "5.1–5.4"]] },
  applied: { title: "Applied Algebra Final", chapters: [[1, "Integers & Expressions"], [2, "Linear Equations"], [3, "Graphing Equations"], [4, "Linear Inequalities"], [5, "Graphing Inequalities"], [6, "Systems"]] },
  alg2s2: { title: "Advanced Algebra Semester 2", chapters: [[5, "5.5–5.8"], [6, "Ch. 6 Exp & Log"], [7, "Ch. 7 Unit Circle"], [8, "Ch. 8 Periodic"], [13, "Ch. 13 Sequences & Probability"], [106, "Stats Ch. 6 Normal"]] },
  calc: { title: "Calculus Final: Ch. 1–3, 5 & 8.7", chapters: [[1, "Ch. 1 Limits"], [2, "Ch. 2 Derivatives"], [3, "Ch. 3 Applications"], [5, "Ch. 5 Log/Exp/Inverse"], [8, "8.7 L'Hôpital"]] },
};

const TOPICS = {

  /* =======================================================
     Advanced Algebra — Test Review, Chapters 1–3 and 5.1–5.4
     (OpenStax Algebra and Trigonometry 2e)
     Topics with a `ch` number appear in Review Mix and Mock Test.
     ======================================================= */

  radicals: { course: TR, ch: 1, name: "1.3 Simplify square roots", gen() {
    const m = pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), k = R(2, 9), n = k * k * m;
    return { prompt: `Simplify \\(\\sqrt{${n}}\\) into the form \\(a\\sqrt{b}\\), where \\(b\\) has no perfect-square factors.`,
      fields: [{ label: "a =", answer: k }, { label: "b =", answer: m }],
      explain: `Find the largest perfect square that divides ${n}: \\(${n} = ${k * k}\\cdot ${m}\\). So \\(\\sqrt{${n}} = \\sqrt{${k * k}}\\cdot\\sqrt{${m}} = ${k}\\sqrt{${m}}\\).` };
  }},

  "rational-exponents": { course: TR, ch: 1, name: "1.3 Rational exponents", gen() {
    const n = pick([2, 2, 3, 3, 4]);
    const r = n === 2 ? R(2, 12) : n === 3 ? R(2, 5) : R(2, 3);
    const p = pick([1, 2, 3].filter((p) => gcd(p, n) === 1 && r ** p <= 1000));
    const neg = Math.random() < 0.35, base = r ** n, val = r ** p;
    const root = n === 2 ? `\\sqrt{${base}}` : `\\sqrt[${n}]{${base}}`;
    return { prompt: `Evaluate \\(${base}^{${neg ? "-" : ""}${p}/${n}}\\)`,
      fields: [{ label: "Answer", answer: neg ? 1 / val : val }],
      explain: `The denominator ${n} means take the ${n === 2 ? "square" : n === 3 ? "cube" : "fourth"} root${p > 1 ? " first" : ""}: \\(${root} = ${r}\\).${p > 1 ? ` Then raise to the power ${p}: \\(${r}^{${p}} = ${val}\\).` : ""}` +
        (neg ? ` The negative exponent means take the reciprocal: \\(\\tfrac{1}{${val}}\\).` : "") };
  }},

  factoring: { course: TR, ch: 1, name: "1.5 Factor trinomials", gen() {
    const a = pick([1, 1, 1, 2, 3]);
    if (a === 1) {
      const p = RNZ(-9, 9), q = RNZ(-9, 9);
      return { prompt: `Factor \\(${poly([1, p + q, p * q])}\\) in the form \\((x + p)(x + q)\\). Enter \\(p\\) and \\(q\\) in either order.`,
        fields: [{ label: "p =", answer: p, group: "pq" }, { label: "q =", answer: q, group: "pq" }],
        explain: `Find two numbers that multiply to \\(${p * q}\\) and add to \\(${p + q}\\): they are \\(${p}\\) and \\(${q}\\). So \\(${poly([1, p + q, p * q])} = (${xm(-p)})(${xm(-q)})\\).` };
    }
    let p; do { p = RNZ(-9, 9); } while (p % a === 0);
    const q = RNZ(-6, 6), b = a * q + p, c = p * q;
    return { prompt: `Factor \\(${poly([a, b, c])}\\) in the form \\((${a}x + p)(x + q)\\). Enter \\(p\\) and \\(q\\).`,
      fields: [{ label: "p =", answer: p }, { label: "q =", answer: q }],
      explain: `\\((${a}x ${sgn(p)})(${xm(-q)}) = ${a}x^2 + ${par(a)}(${q})x + ${par(p)}x + (${p})(${q}) = ${poly([a, b, c])}\\). ✓ <br>Tip: \\(p \\cdot q\\) must equal \\(${c}\\), and \\(${a}q + p\\) must equal \\(${b}\\).` };
  }},

  complex: { course: TR, ch: 2, name: "2.4 Complex numbers", gen() {
    const op = pick(["add", "sub", "mul", "mul", "div", "div", "pow"]);
    const tail = " Write the answer as \\(a + bi\\).";
    if (op === "pow") {
      const n = R(5, 60), cyc = [[1, 0], [0, 1], [-1, 0], [0, -1]], [a, b] = cyc[n % 4];
      return { prompt: `Simplify \\(i^{${n}}\\).` + tail, fields: COMPLEX_FIELDS(a, b),
        explain: `Powers of \\(i\\) repeat every 4: \\(i, -1, -i, 1\\). Since \\(${n} \\div 4\\) has remainder ${n % 4}, \\(i^{${n}} = i^{${n % 4}} = ${cx(a, b)}\\).` };
    }
    if (op === "add" || op === "sub") {
      const a = R(-9, 9), b = RNZ(-9, 9), c = R(-9, 9), d = RNZ(-9, 9), s = op === "add" ? 1 : -1;
      const ra = a + s * c, rb = b + s * d;
      return { prompt: `Simplify \\((${cx(a, b)}) ${s > 0 ? "+" : "-"} (${cx(c, d)})\\).` + tail, fields: COMPLEX_FIELDS(ra, rb),
        explain: `Combine real parts and imaginary parts separately: \\((${a} ${s > 0 ? "+" : "-"} ${par(c)}) + (${b} ${s > 0 ? "+" : "-"} ${par(d)})i = ${cx(ra, rb)}\\).` };
    }
    if (op === "mul") {
      const a = R(-6, 6), b = RNZ(-6, 6), c = R(-6, 6), d = RNZ(-6, 6);
      const ra = a * c - b * d, rb = a * d + b * c;
      return { prompt: `Simplify \\((${cx(a, b)})(${cx(c, d)})\\).` + tail, fields: COMPLEX_FIELDS(ra, rb),
        explain: `FOIL: \\(${par(a)}\\cdot ${par(c)} + ${par(a)}\\cdot ${par(d)}i + ${par(b)}i\\cdot ${par(c)} + ${par(b)}\\cdot ${par(d)}i^2\\). Since \\(i^2 = -1\\): \\((${a * c} - ${par(b * d)}) + (${a * d} + ${par(b * c)})i = ${cx(ra, rb)}\\).` };
    }
    // division: build numerator from a whole-number answer
    const e = R(-5, 5), f = RNZ(-5, 5), c = RNZ(-4, 4), d = RNZ(-4, 4);
    const na = e * c - f * d, nb = e * d + f * c, den = c * c + d * d;
    return { prompt: `Simplify \\(\\dfrac{${cx(na, nb)}}{${cx(c, d)}}\\).` + tail, fields: COMPLEX_FIELDS(e, f),
      explain: `Multiply top and bottom by the conjugate \\(${cx(c, -d)}\\). The denominator becomes \\(${c}^2 + ${par(d)}^2 = ${den}\\), and the numerator becomes \\(${cx(e * den, f * den)}\\). Divide each part by ${den}: \\(${cx(e, f)}\\).` };
  }},

  "quadratic-equations": { course: TR, ch: 2, name: "2.5 Quadratic equations", gen() {
    const kind = pick(["factor", "factor", "disc", "complex"]);
    if (kind === "factor") {
      let r1, r2; do { r1 = R(-9, 9); r2 = R(-9, 9); } while (r1 === r2);
      const a = pick([1, 1, 2, -1]), cs = [a, -a * (r1 + r2), a * r1 * r2];
      return { prompt: `Solve \\(${poly(cs)} = 0\\). Enter both solutions in either order.`,
        fields: [{ label: "x =", answer: r1, group: "x" }, { label: "x =", answer: r2, group: "x" }],
        explain: `Factor: \\(${a === 1 ? "" : a === -1 ? "-" : a}(${xm(r1)})(${xm(r2)}) = 0\\). Set each factor equal to 0: \\(x = ${r1}\\) or \\(x = ${r2}\\).` };
    }
    if (kind === "complex") {
      const h = R(-5, 5), k = R(1, 6), cs = [1, -2 * h, h * h + k * k];
      return { prompt: `Solve \\(${poly(cs)} = 0\\). The solutions have the form \\(x = h \\pm ki\\) with \\(k > 0\\). Enter \\(h\\) and \\(k\\).`,
        fields: [{ label: "h =", answer: h }, { label: "k =", answer: k }],
        explain: `Quadratic formula: \\(x = \\dfrac{${-cs[1]} \\pm \\sqrt{${cs[1] * cs[1]} - 4(${cs[2]})}}{2} = \\dfrac{${-cs[1]} \\pm \\sqrt{${-4 * k * k}}}{2} = \\dfrac{${-cs[1]} \\pm ${2 * k}i}{2} = ${h} \\pm ${k}i\\).` };
    }
    const OPTS = ["Two real solutions", "One real solution (a double root)", "Two non-real complex solutions"];
    const type = R(0, 2); let a, b, c, D;
    if (type === 1) { a = RNZ(-3, 3); const r = R(-5, 5); b = -2 * a * r; c = a * r * r; }
    else do { a = RNZ(-4, 4); b = R(-9, 9); c = RNZ(-9, 9); D = b * b - 4 * a * c; } while (type === 0 ? D <= 0 : D >= 0);
    D = b * b - 4 * a * c;
    return { prompt: `Use the discriminant to describe the solutions of \\(${poly([a, b, c])} = 0\\).`,
      fields: [{ label: "The equation has", answer: OPTS[type], type: "choice", options: OPTS }],
      explain: `\\(b^2 - 4ac = ${par(b)}^2 - 4(${a})(${c}) = ${D}\\). ${D > 0 ? "Positive, so two real solutions." : D === 0 ? "Zero, so one real (double) solution." : "Negative, so two non-real complex solutions."}` };
  }},

  inequalities: { course: TR, ch: 2, name: "2.7 Linear & absolute value inequalities", gen() {
    const SIGNS = ["<", "\\le", ">", "\\ge"], flip = { "<": ">", ">": "<", "\\le": "\\ge", "\\ge": "\\le" };
    const ivFor = (sign, s) => ({ "<": [[-INF, false, s, false]], "\\le": [[-INF, false, s, true]], ">": [[s, false, INF, false]], "\\ge": [[s, true, INF, false]] }[sign]);
    if (Math.random() < 0.5) {
      const a = RNZ(-6, 6), s = R(-8, 8), b = RNZ(-10, 10), c = a * s + b, sign = pick(SIGNS);
      const fs = a < 0 ? flip[sign] : sign, ans = ivFor(fs, s);
      return { prompt: `Solve \\(${term(a, "x")} ${sgn(b)} ${sign} ${c}\\). Write the answer in interval notation.`,
        fields: [{ label: "x is in", answer: ans, type: "interval" }],
        explain: `${b < 0 ? `Add ${-b}` : `Subtract ${b}`}: \\(${term(a, "x")} ${sign} ${c - b}\\). Divide by ${a}${a < 0 ? " (dividing by a negative <strong>flips</strong> the inequality)" : ""}: \\(x ${fs} ${s}\\), which is \\(${tiv(ans)}\\).` };
    }
    const m = pick([1, 1, 2]), q = R(-9, 9), r = R(1, 9), sign = pick(SIGNS);
    const L = (-r - q) / m, U = (r - q) / m, closed = sign === "\\le" || sign === "\\ge";
    const ans = sign === "<" || sign === "\\le" ? [[L, closed, U, closed]] : [[-INF, false, L, closed], [U, closed, INF, false]];
    const inner = poly([m, q]);
    return { prompt: `Solve \\(|${inner}| ${sign} ${r}\\). Write the answer in interval notation.`,
      fields: [{ label: "x is in", answer: ans, type: "interval" }],
      explain: (sign === "<" || sign === "\\le"
        ? `"Less than" means between: \\(-${r} ${sign} ${inner} ${sign} ${r}\\).`
        : `"Greater than" means outside: \\(${inner} ${flip[sign]} -${r}\\) or \\(${inner} ${sign} ${r}\\).`) +
        `${q ? (q < 0 ? ` Add ${-q}` : ` Subtract ${q}`) : ""}${m > 1 ? ` and divide by ${m}` : ""}. Answer: \\(${tiv(ans)}\\).` };
  }},

  domain: { course: TR, ch: 3, name: "3.2 Domain (interval notation)", gen() {
    const kind = pick(["sqrt", "rat1", "rat2", "mix"]);
    if (kind === "sqrt") {
      const a = RNZ(-4, 4), b = R(-12, 12), s = -b / a;
      const ans = a > 0 ? [[s, true, INF, false]] : [[-INF, false, s, true]];
      return { prompt: `Find the domain of \\(f(x) = \\sqrt{${poly([a, b])}}\\). Use interval notation.`,
        fields: [{ label: "Domain", answer: ans, type: "interval" }],
        explain: `The expression under the square root can't be negative: \\(${poly([a, b])} \\ge 0\\), so \\(x ${a > 0 ? "\\ge" : "\\le"} ${tnum(s)}\\)${a < 0 ? " (dividing by a negative flips the sign)" : ""}. Domain: \\(${tiv(ans)}\\).` };
    }
    if (kind === "rat1") {
      const p = RNZ(-9, 9), m = R(-9, 9), ans = [[-INF, false, p, false], [p, false, INF, false]];
      return { prompt: `Find the domain of \\(f(x) = \\dfrac{${poly([1, m])}}{${xm(p)}}\\). Use interval notation.`,
        fields: [{ label: "Domain", answer: ans, type: "interval" }],
        explain: `The denominator can't be 0: \\(${xm(p)} \\ne 0\\), so \\(x \\ne ${p}\\). Domain: \\(${tiv(ans)}\\).` };
    }
    if (kind === "rat2") {
      let p, q; do { p = R(-8, 8); q = R(-8, 8); } while (p >= q);
      const ans = [[-INF, false, p, false], [p, false, q, false], [q, false, INF, false]], k = RNZ(-9, 9);
      return { prompt: `Find the domain of \\(f(x) = \\dfrac{${k}}{${poly([1, -(p + q), p * q])}}\\). Use interval notation.`,
        fields: [{ label: "Domain", answer: ans, type: "interval" }],
        explain: `Factor the denominator: \\((${xm(p)})(${xm(q)})\\). It is 0 when \\(x = ${p}\\) or \\(x = ${q}\\), so leave those out. Domain: \\(${tiv(ans)}\\).` };
    }
    let p, q; do { p = R(-6, 6); q = R(-6, 9); } while (q <= p);
    const ans = [[p, true, q, false], [q, false, INF, false]];
    return { prompt: `Find the domain of \\(f(x) = \\dfrac{\\sqrt{${xm(p)}}}{${xm(q)}}\\). Use interval notation.`,
      fields: [{ label: "Domain", answer: ans, type: "interval" }],
      explain: `Two rules: \\(${xm(p)} \\ge 0\\) so \\(x \\ge ${p}\\), and the denominator can't be 0 so \\(x \\ne ${q}\\). Domain: \\(${tiv(ans)}\\).` };
  }},

  composition: { course: TR, ch: 3, name: "3.4 Composition of functions", gen() {
    const fa = RNZ(-4, 4), fc = R(-9, 9), quad = Math.random() < 0.5;
    const fb = quad ? 0 : R(-9, 9);
    const F = (x) => (quad ? fa * x * x + fc : fa * x + fb);
    const fTex = quad ? poly([fa, 0, fc]) : poly([fa, fb]);
    const ga = RNZ(-5, 5), gb = R(-9, 9), G = (x) => ga * x + gb, gTex = poly([ga, gb]);
    const t = R(-4, 4), order = pick(["fg", "gf"]);
    const inner = order === "fg" ? G(t) : F(t), ans = order === "fg" ? F(inner) : G(inner);
    const [o, i] = order === "fg" ? ["f", "g"] : ["g", "f"];
    return { prompt: `Let \\(f(x) = ${fTex}\\) and \\(g(x) = ${gTex}\\). Find \\(${o}(${i}(${t}))\\).`,
      fields: [{ label: `${o}(${i}(${t})) =`, answer: ans }],
      explain: `Work from the inside out. First \\(${i}(${t}) = ${inner}\\). Then \\(${o}(${inner}) = ${ans}\\).` };
  }},

  vertex: { course: TR, ch: 5, name: "5.1 Quadratic functions: vertex & max/min", gen() {
    const kind = pick(["vertex", "vertex", "extreme", "projectile"]);
    if (kind === "projectile") {
      const m = pick([1, 2, 3]), v = 32 * m, s = R(0, 20) * 10, H = 16 * m * m + s;
      return { prompt: `A ball is thrown upward. Its height in feet after \\(t\\) seconds is \\(h(t) = -16t^2 + ${v}t${s ? ` + ${s}` : ""}\\). When does it reach its maximum height, and what is that height?`,
        fields: [{ label: "Time t (seconds) =", answer: m }, { label: "Max height (feet) =", answer: H }],
        explain: `The maximum is at the vertex: \\(t = -\\dfrac{b}{2a} = -\\dfrac{${v}}{2(-16)} = ${m}\\). Then \\(h(${m}) = -16(${m})^2 + ${v}(${m})${s ? ` + ${s}` : ""} = ${H}\\) feet.` };
    }
    const a = RNZ(-3, 3), h = R(-6, 6), k = R(-9, 9), b = -2 * a * h, c = a * h * h + k;
    const ex = `\\(h = -\\dfrac{b}{2a} = -\\dfrac{${b}}{2(${a})} = ${h}\\), and \\(f(${h}) = ${k}\\).`;
    if (kind === "vertex") return { prompt: `Find the vertex \\((h, k)\\) of \\(f(x) = ${poly([a, b, c])}\\).`,
      fields: [{ label: "h =", answer: h }, { label: "k =", answer: k }], explain: ex + ` Vertex: \\((${h},\\ ${k})\\).` };
    return { prompt: `Does \\(f(x) = ${poly([a, b, c])}\\) have a maximum or a minimum value? What is that value?`,
      fields: [{ label: "f has a", answer: a < 0 ? "Maximum" : "Minimum", type: "choice", options: ["Maximum", "Minimum"] }, { label: "Value =", answer: k }],
      explain: `\\(a = ${a}\\) is ${a < 0 ? "negative, so the parabola opens down and has a <strong>maximum</strong>" : "positive, so the parabola opens up and has a <strong>minimum</strong>"}. ` + ex + ` The ${a < 0 ? "maximum" : "minimum"} value is ${k}.` };
  }},

  "synthetic-division": { course: TR, ch: 5, name: "5.4 Synthetic division & Remainder Theorem", gen() {
    const a3 = pick([1, 1, 2, 3, -1, -2]), a2 = R(-9, 9), a1 = R(-9, 9), a0 = R(-9, 9), c = RNZ(-4, 4);
    const q2 = a3, q1 = a2 + c * q2, q0 = a1 + c * q1, r = a0 + c * q0;
    const P = poly([a3, a2, a1, a0]);
    const steps = `Synthetic division with ${c}: bring down ${q2}; ${q2}·${par(c)} + ${par(a2)} = ${q1}; ${q1}·${par(c)} + ${par(a1)} = ${q0}; ${q0}·${par(c)} + ${par(a0)} = ${r}.`;
    if (Math.random() < 0.3) return { prompt: `Let \\(P(x) = ${P}\\). Use the Remainder Theorem to find \\(P(${c})\\).`,
      fields: [{ label: `P(${c}) =`, answer: r }],
      explain: `\\(P(${c})\\) equals the remainder when dividing by \\(${xm(c)}\\). ${steps} So \\(P(${c}) = ${r}\\).` };
    return { prompt: `Divide \\(${P}\\) by \\(${xm(c)}\\) using synthetic division. The quotient is \\(Ax^2 + Bx + C\\). Enter \\(A\\), \\(B\\), \\(C\\) and the remainder.`,
      fields: [{ label: "A =", answer: q2 }, { label: "B =", answer: q1 }, { label: "C =", answer: q0 }, { label: "Remainder =", answer: r }],
      explain: steps + ` Quotient: \\(${poly([q2, q1, q0])}\\), remainder \\(${r}\\).` };
  }},

  /* ---------- Chapter 1: Prerequisites ---------- */

  "order-of-operations": { course: TR, ch: 1, name: "1.1 Order of operations & evaluating expressions", gen() {
    if (Math.random() < 0.5) {
      const x = RNZ(-5, 5), y = RNZ(-5, 5), a = RNZ(-4, 4), b = RNZ(-6, 6), c = RNZ(-5, 5);
      const t1 = a * x * x, t2 = b * x * y, t3 = c * y * y, val = t1 + t2 + t3;
      const ex = `${term(a, "x^2")} ${b < 0 ? "-" : "+"} ${term(Math.abs(b), "xy")} ${c < 0 ? "-" : "+"} ${term(Math.abs(c), "y^2")}`;
      return { prompt: `Evaluate \\(${ex}\\) when \\(x = ${x}\\) and \\(y = ${y}\\).`,
        fields: [{ label: "Value =", answer: val }],
        explain: `Substitute, using parentheses around negatives: \\(${a}(${x})^2 + ${par(b)}(${x})(${y}) + ${par(c)}(${y})^2\\). Exponents first: \\((${x})^2 = ${x * x}\\) and \\((${y})^2 = ${y * y}\\). Then multiply: \\(${t1} + ${par(t2)} + ${par(t3)} = ${val}\\).` };
    }
    let r, s, q, t, d, divs;
    do {
      r = R(-6, 6); s = R(-6, 6); q = R(2, 6); d = (r - s) ** 2;
      divs = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter((k) => (q * d) % k === 0);
    } while (r === s || !divs.length);
    t = pick(divs);
    const p = R(-20, 30), val = p - (q * d) / t;
    return { prompt: `Evaluate \\(${p} - ${q}(${r} - ${par(s)})^2 \\div ${t}\\).`,
      fields: [{ label: "Value =", answer: val }],
      explain: `Parentheses: \\(${r} - ${par(s)} = ${r - s}\\). Exponent: \\((${r - s})^2 = ${d}\\). Multiply and divide left to right: \\(${q}\\cdot ${d} = ${q * d}\\), then \\(${q * d} \\div ${t} = ${(q * d) / t}\\). Subtract: \\(${p} - ${(q * d) / t} = ${val}\\).` };
  }},

  "exponent-rules": { course: TR, ch: 1, name: "1.2 Rules of exponents", gen() {
    const a = RNZ(-3, 5), b = RNZ(-3, 5), c = pick([2, 3, -1, -2]), d = RNZ(-4, 6), e = RNZ(-4, 6);
    const m = a * c - d, n = b * c - e;
    return { prompt: `Simplify \\(\\dfrac{\\left(x^{${a}}\\,y^{${b}}\\right)^{${c}}}{x^{${d}}\\,y^{${e}}}\\) to the form \\(x^{m}y^{n}\\). Enter \\(m\\) and \\(n\\) (they may be negative or zero).`,
      fields: [{ label: "m =", answer: m }, { label: "n =", answer: n }],
      explain: `Power of a power, multiply exponents: \\(x^{${a}\\cdot ${par(c)}}y^{${b}\\cdot ${par(c)}} = x^{${a * c}}y^{${b * c}}\\). Quotient rule, subtract exponents: \\(x^{${a * c} - ${par(d)}}y^{${b * c} - ${par(e)}} = x^{${m}}y^{${n}}\\).` };
  }},

  "scientific-notation": { course: TR, ch: 1, name: "1.2 Scientific notation", gen() {
    if (Math.random() < 0.5) {
      let D; do { D = R(101, 999); } while (D % 10 === 0);
      const k = RNZ(-7, 7), digits = String(D), pos = 1 + k;
      const std = pos <= 0 ? "0." + "0".repeat(-pos) + digits : pos >= 3 ? digits + "0".repeat(pos - 3) : digits.slice(0, pos) + "." + digits.slice(pos);
      const withCommas = std.includes(".") ? std : std.replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");
      const c = (D / 100).toFixed(2);
      return { prompt: `Write \\(${withCommas}\\) in scientific notation \\(c \\times 10^{k}\\), where \\(1 \\le c < 10\\).`,
        fields: [{ label: "c =", answer: D / 100 }, { label: "k =", answer: k }],
        explain: `Move the decimal point so one nonzero digit is in front of it: \\(${c}\\). It moved ${Math.abs(k)} place${Math.abs(k) > 1 ? "s" : ""} to the ${k > 0 ? "left, so the exponent is positive" : "right, so the exponent is negative"}: \\(${c} \\times 10^{${k}}\\).` };
    }
    const A = R(11, 99), B = R(11, 99), m = R(-9, 9), n = R(-9, 9), P = A * B;
    const big = P >= 1000, coef = big ? P / 1000 : P / 100, k = m + n + (big ? 1 : 0);
    const a = (A / 10).toFixed(1), b = (B / 10).toFixed(1);
    return { prompt: `Multiply \\((${a} \\times 10^{${m}})(${b} \\times 10^{${n}})\\). Write the answer as \\(c \\times 10^{k}\\), where \\(1 \\le c < 10\\).`,
      fields: [{ label: "c =", answer: coef }, { label: "k =", answer: k }],
      explain: `Multiply the numbers: \\(${a} \\times ${b} = ${(P / 100).toFixed(2)}\\). Add the exponents: \\(10^{${m} + ${par(n)}} = 10^{${m + n}}\\).` +
        (big ? ` Since ${(P / 100).toFixed(2)} is 10 or more, rewrite it as \\(${(P / 1000).toFixed(3)} \\times 10^{1}\\), giving \\(${(P / 1000).toFixed(3)} \\times 10^{${k}}\\).` : ` Answer: \\(${(P / 100).toFixed(2)} \\times 10^{${k}}\\).`) };
  }},

  "multiply-polynomials": { course: TR, ch: 1, name: "1.4 Multiply polynomials", gen() {
    const kind = pick(["foil", "foil", "square", "conj"]);
    let a, b, c, d, show;
    if (kind === "foil") { a = RNZ(-4, 4); b = RNZ(-9, 9); c = RNZ(-4, 4); d = RNZ(-9, 9); show = `(${poly([a, b])})(${poly([c, d])})`; }
    else if (kind === "square") { a = pick([1, 1, 2, 3]); b = RNZ(-9, 9); c = a; d = b; show = `(${poly([a, b])})^2`; }
    else { a = pick([1, 2, 3, 4, 5]); b = R(1, 9); c = a; d = -b; show = `(${poly([a, b])})(${poly([a, -b])})`; }
    const A = a * c, B = a * d + b * c, C = b * d;
    return { prompt: `Multiply \\(${show}\\) and write the result as \\(Ax^2 + Bx + C\\).`,
      fields: [{ label: "A =", answer: A }, { label: "B =", answer: B }, { label: "C =", answer: C }],
      explain: `FOIL: First \\(${term(a, "x")}\\cdot ${term(c, "x")} = ${term(A, "x^2")}\\); Outer + Inner \\(${par(a * d)}x + ${par(b * c)}x = ${B ? B + "x" : "0"}\\); Last \\(${par(b)}\\cdot ${par(d)} = ${C}\\). Result: \\(${poly([A, B, C])}\\).` +
        (kind === "conj" ? " (A difference of squares: the middle terms cancel.)" : "") };
  }},

  "rational-expressions": { course: TR, ch: 1, name: "1.6 Simplify rational expressions", gen() {
    let p, q, r; do { p = R(-7, 7); q = R(-7, 7); r = R(-7, 7); } while (p === q || p === r || q === r);
    const num = poly([1, -(p + q), p * q]), den = poly([1, -(p + r), p * r]);
    return { prompt: `Simplify \\(\\dfrac{${num}}{${den}}\\) to the form \\(\\dfrac{x + m}{x + n}\\), and list the two values of \\(x\\) that are excluded (in either order).`,
      fields: [{ label: "m =", answer: -q }, { label: "n =", answer: -r }, { label: "Excluded x =", answer: p, group: "ex" }, { label: "Excluded x =", answer: r, group: "ex" }],
      explain: `Factor: \\(\\dfrac{(${xm(p)})(${xm(q)})}{(${xm(p)})(${xm(r)})}\\). Cancel the common factor \\(${xm(p)}\\): \\(\\dfrac{${xm(q)}}{${xm(r)}}\\), so \\(m = ${-q}\\) and \\(n = ${-r}\\). The excluded values make the <em>original</em> denominator 0: \\(x = ${p}\\) and \\(x = ${r}\\).` };
  }},

  /* ---------- Chapter 2: Equations and Inequalities ---------- */

  "distance-midpoint": { course: TR, ch: 2, name: "2.1 Distance & midpoint", gen() {
    const x1 = R(-9, 9), y1 = R(-9, 9);
    if (Math.random() < 0.5) {
      let [dx, dy, dist] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]]);
      if (Math.random() < 0.5) [dx, dy] = [dy, dx];
      const x2 = x1 + pick([-1, 1]) * dx, y2 = y1 + pick([-1, 1]) * dy;
      return { prompt: `Find the distance between \\((${x1},\\ ${y1})\\) and \\((${x2},\\ ${y2})\\).`,
        fields: [{ label: "d =", answer: dist }],
        explain: `\\(d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2} = \\sqrt{(${x2 - x1})^2 + (${y2 - y1})^2} = \\sqrt{${dx * dx + dy * dy}} = ${dist}\\).` };
    }
    const x2 = R(-9, 9), y2 = R(-9, 9);
    return { prompt: `Find the midpoint of the segment from \\((${x1},\\ ${y1})\\) to \\((${x2},\\ ${y2})\\).`,
      fields: [{ label: "x =", answer: (x1 + x2) / 2 }, { label: "y =", answer: (y1 + y2) / 2 }],
      explain: `Average the coordinates: \\(\\left(\\dfrac{${x1} + ${par(x2)}}{2},\\ \\dfrac{${y1} + ${par(y2)}}{2}\\right) = \\left(${tnum((x1 + x2) / 2)},\\ ${tnum((y1 + y2) / 2)}\\right)\\).` };
  }},

  "linear-equations": { course: TR, ch: 2, name: "2.2 Linear equations in one variable", gen() {
    const x = R(-8, 8);
    if (Math.random() < 0.55) {
      const a = RNZ(-6, 6); let d; do { d = RNZ(-6, 6); } while (d === a);
      const b = RNZ(-6, 6), c = R(-9, 9), e = a * (x + b) - c - d * x;
      const lhs = `${a === 1 ? "" : a === -1 ? "-" : a}(${poly([1, b])})${c ? " " + sgn(-c) : ""}`;
      return { prompt: `Solve \\(${lhs} = ${poly([d, e])}\\).`,
        fields: [{ label: "x =", answer: x }],
        explain: `Distribute: \\(${poly([a, a * b - c])} = ${poly([d, e])}\\). Collect \\(x\\)-terms on the left: \\(${poly([a - d, 0])} = ${e - (a * b - c)}\\). Divide by ${a - d}: \\(x = ${x}\\).` };
    }
    let p, q; do { p = R(2, 6); q = R(2, 6); } while (p === q);
    const k = RNZ(-3, 3), b = p * k - x, c = x - q * k;
    return { prompt: `Solve \\(\\dfrac{${poly([1, b])}}{${p}} = \\dfrac{${poly([1, -c])}}{${q}}\\).`,
      fields: [{ label: "x =", answer: x }],
      explain: `Cross-multiply: \\(${q}(${poly([1, b])}) = ${p}(${poly([1, -c])})\\), so \\(${poly([q, q * b])} = ${poly([p, -p * c])}\\). Then \\(${poly([q - p, 0])} = ${-p * c - q * b}\\) and \\(x = ${x}\\).` };
  }},

  "parallel-perpendicular": { course: TR, ch: 2, name: "2.2 Parallel & perpendicular lines", gen() {
    const rel = pick(["parallel", "perpendicular"]);
    if (Math.random() < 0.55) {
      const a = RNZ(-6, 6), b = RNZ(-6, 6), c = R(-12, 12);
      const m = -a / b, ans = rel === "parallel" ? m : b / a;
      return { prompt: `Find the slope of a line ${rel} to \\(${poly([a, 0])} ${b < 0 ? "-" : "+"} ${term(Math.abs(b), "y")} = ${c}\\).`,
        fields: [{ label: "Slope =", answer: ans }],
        explain: `Solve for \\(y\\): \\(y = ${cf(m)}x ${c ? `${c / b < 0 ? "-" : "+"} ${tnum(Math.abs(c / b))}` : ""}\\), so the slope is \\(${tnum(m)}\\). ${rel === "parallel" ? "Parallel lines have the <strong>same</strong> slope" : "Perpendicular slopes are <strong>negative reciprocals</strong>"}: \\(${tnum(ans)}\\).` };
    }
    const m0 = RNZ(-5, 5), k = R(-9, 9), x1 = RNZ(-6, 6), y1 = R(-9, 9);
    const m = rel === "parallel" ? m0 : -1 / m0, bb = y1 - m * x1;
    return { prompt: `Find the equation \\(y = mx + b\\) of the line through \\((${x1},\\ ${y1})\\) that is ${rel} to \\(y = ${poly([m0, k])}\\).`,
      fields: [{ label: "m =", answer: m }, { label: "b =", answer: bb }],
      explain: `${rel === "parallel" ? "Same slope" : "Negative reciprocal slope"}: \\(m = ${tnum(m)}\\). Then \\(b = y_1 - m x_1 = ${y1} - (${tnum(m)})(${x1}) = ${tnum(bb)}\\).` };
  }},

  models: { course: TR, ch: 2, name: "2.3 Models & applications (word problems)", gen() {
    const kind = pick(["rect", "consec", "travel"]);
    if (kind === "rect") {
      const w = R(3, 20), k = pick([2, 3]), c = R(-3, 6), L = k * w + c, P = 2 * (w + L);
      const extra = c > 0 ? ` plus ${c}` : c < 0 ? ` minus ${-c}` : "";
      return { prompt: `The length of a rectangle is ${k} times its width${extra} meters. The perimeter is ${P} meters. Find the width and the length.`,
        fields: [{ label: "Width (m) =", answer: w }, { label: "Length (m) =", answer: L }],
        explain: `Let \\(w\\) = width, so length \\(= ${poly([k, c], "w")}\\). Perimeter: \\(2w + 2(${poly([k, c], "w")}) = ${P}\\), so \\(${2 + 2 * k}w ${sgn(2 * c)} = ${P}\\) and \\(w = ${w}\\). Length \\(= ${k}(${w}) ${sgn(c)} = ${L}\\).`.replace(" + 0 ", " ") };
    }
    if (kind === "consec") {
      const type = pick(["integers", "even integers", "odd integers"]), step = type === "integers" ? 1 : 2;
      let n = R(-15, 40); if (type === "even integers" && n % 2) n++; if (type === "odd integers" && !(n % 2)) n++;
      const S = 3 * n + 3 * step;
      return { prompt: `The sum of three consecutive ${type} is ${S}. What is the smallest of the three?`,
        fields: [{ label: "Smallest =", answer: n }],
        explain: `Let them be \\(n,\\ n + ${step},\\ n + ${2 * step}\\). Then \\(3n + ${3 * step} = ${S}\\), so \\(3n = ${S - 3 * step}\\) and \\(n = ${n}\\). The numbers are ${n}, ${n + step}, ${n + 2 * step}.` };
    }
    const v = R(30, 65), d = R(5, 15), t = R(2, 5), D = (2 * v + d) * t;
    return { prompt: `Two cars leave the same place at the same time, driving in opposite directions. One car travels ${d} mph faster than the other. After ${t} hours they are ${D} miles apart. How fast is the slower car going?`,
      fields: [{ label: "Slower car (mph) =", answer: v }],
      explain: `Let \\(r\\) = slower speed. Distances add: \\(${t}r + ${t}(r + ${d}) = ${D}\\), so \\(${2 * t}r + ${t * d} = ${D}\\), \\(${2 * t}r = ${D - t * d}\\), and \\(r = ${v}\\) mph.` };
  }},

  "radical-abs-equations": { course: TR, ch: 2, name: "2.6 Radical & absolute value equations", gen() {
    const kind = pick(["sqrt", "extraneous", "abs", "abs"]);
    if (kind === "sqrt") {
      const c = R(1, 9), a = RNZ(-5, 5), x = R(-8, 8), b = c * c - a * x;
      return { prompt: `Solve \\(\\sqrt{${poly([a, b])}} = ${c}\\).`,
        fields: [{ label: "x =", answer: x }],
        explain: `Square both sides: \\(${poly([a, b])} = ${c * c}\\). Then \\(${poly([a, 0])} = ${c * c - b}\\), so \\(x = ${x}\\). Check: \\(\\sqrt{${c * c}} = ${c}\\). ✓` };
    }
    if (kind === "extraneous") {
      const b = R(-3, 4), r = b + 1 + R(1, 6), a = (r - b) ** 2 - r, r2 = 2 * b + 1 - r;
      const L = a ? `x ${sgn(a)}` : "x", Rt = b ? `x ${sgn(-b)}` : "x";
      return { prompt: `Solve \\(\\sqrt{${L}} = ${Rt}\\). (Check for extraneous solutions. Enter the one solution that works.)`,
        fields: [{ label: "x =", answer: r }],
        explain: `Square both sides: \\(${L} = (${Rt})^2 = ${poly([1, -2 * b, b * b])}\\). So \\(${poly([1, -(2 * b + 1), b * b - a])} = 0\\), which factors as \\((${xm(r)})(${xm(r2)}) = 0\\). Check \\(x = ${r2}\\): the right side is \\(${r2 - b}\\), negative, but a square root can't be negative, so it's <strong>extraneous</strong>. The solution is \\(x = ${r}\\).` };
    }
    const a = pick([1, 1, 2, 3]), b = R(-9, 9), c = R(1, 9), dd = R(-5, 5), e = c + dd;
    const inner = poly([a, b]);
    return { prompt: `Solve \\(|${inner}|${dd ? " " + sgn(dd) : ""} = ${e}\\). Enter both solutions in either order.`,
      fields: [{ label: "x =", answer: (c - b) / a, group: "x" }, { label: "x =", answer: (-c - b) / a, group: "x" }],
      explain: `${dd ? `Isolate the absolute value: \\(|${inner}| = ${c}\\). ` : ""}Split into two equations: \\(${inner} = ${c}\\) or \\(${inner} = -${c}\\). So \\(x = ${tnum((c - b) / a)}\\) or \\(x = ${tnum((-c - b) / a)}\\).` };
  }},

  /* ---------- Chapter 3: Functions ---------- */

  "evaluate-functions": { course: TR, ch: 3, name: "3.1 Evaluate functions (incl. piecewise)", gen() {
    const kind = pick(["quad", "piece", "piece", "solve"]);
    if (kind === "quad") {
      const a = RNZ(-4, 4), b = R(-9, 9), c = R(-9, 9), t = R(-5, 5), v = a * t * t + b * t + c;
      return { prompt: `Let \\(f(x) = ${poly([a, b, c])}\\). Find \\(f(${t})\\).`,
        fields: [{ label: `f(${t}) =`, answer: v }],
        explain: `\\(f(${t}) = ${a}(${t})^2 + ${par(b)}(${t}) + ${par(c)} = ${a * t * t} + ${par(b * t)} + ${par(c)} = ${v}\\).` };
    }
    if (kind === "solve") {
      const a = RNZ(-6, 6), b = R(-9, 9), x = R(-8, 8), k = a * x + b;
      return { prompt: `Let \\(f(x) = ${poly([a, b])}\\). Find \\(x\\) so that \\(f(x) = ${k}\\).`,
        fields: [{ label: "x =", answer: x }],
        explain: `\\(${poly([a, b])} = ${k}\\), so \\(${term(a, "x")} = ${k - b}\\) and \\(x = ${x}\\).` };
    }
    const p = R(-3, 3), a1 = RNZ(-4, 4), b1 = R(-6, 6), a2 = RNZ(-2, 2), c2 = R(-6, 6), t = R(p - 3, p + 3);
    const strict = Math.random() < 0.5; // which side gets the endpoint
    const left = strict ? t < p : t <= p;
    const v = left ? a1 * t + b1 : a2 * t * t + c2;
    const e1 = poly([a1, b1]), e2 = poly([a2, 0, c2]);
    return { prompt: `\\[f(x) = \\begin{cases} ${e1}, & x ${strict ? "<" : "\\le"} ${p} \\\\ ${e2}, & x ${strict ? "\\ge" : ">"} ${p} \\end{cases}\\] Find \\(f(${t})\\).`,
      fields: [{ label: `f(${t}) =`, answer: v }],
      explain: `\\(x = ${t}\\) satisfies \\(x ${left ? (strict ? "<" : "\\le") : (strict ? "\\ge" : ">")} ${p}\\), so use \\(${left ? e1 : e2}\\): \\(f(${t}) = ${v}\\).` };
  }},

  "rate-of-change": { course: TR, ch: 3, name: "3.3 Average rate of change", gen() {
    const cubic = Math.random() < 0.4;
    const cs = cubic ? [RNZ(-2, 2), R(-3, 3), R(-5, 5), R(-9, 9)] : [RNZ(-4, 4), R(-8, 8), R(-9, 9)];
    const f = (x) => cs.reduce((s, c) => s * x + c, 0);
    const a = R(-4, 2), b = a + R(1, 4), fa = f(a), fb = f(b), ans = (fb - fa) / (b - a);
    return { prompt: `Find the average rate of change of \\(f(x) = ${poly(cs)}\\) on the interval \\([${a},\\ ${b}]\\).`,
      fields: [{ label: "Rate =", answer: ans }],
      explain: `\\(\\dfrac{f(${b}) - f(${a})}{${b} - ${par(a)}} = \\dfrac{${fb} - ${par(fa)}}{${b - a}} = \\dfrac{${fb - fa}}{${b - a}} = ${tnum(ans)}\\).` };
  }},

  "transform-equations": { course: TR, ch: 3, name: "3.5 Transformations of functions", gen() {
    const P = pick([{ n: "x^2", t: (u) => (u === "x" ? "x^2" : `(${u})^2`) }, { n: "|x|", t: (u) => `|${u}|` }, { n: "\\sqrt{x}", t: (u) => `\\sqrt{${u}}` }]);
    const a = pick([1, 1, -1, 2, -2, 3, -3]), h = RNZ(-6, 6), k = RNZ(-7, 7);
    const g = `${a === 1 ? "" : a === -1 ? "-" : a}${P.t(xm(h))} ${sgn(k)}`;
    const steps = [];
    if (Math.abs(a) > 1) steps.push(`stretch vertically by a factor of ${Math.abs(a)}`);
    if (a < 0) steps.push("reflect over the x-axis");
    steps.push(`shift ${h > 0 ? "right" : "left"} ${Math.abs(h)}`);
    steps.push(`shift ${k > 0 ? "up" : "down"} ${Math.abs(k)}`);
    if (Math.random() < 0.5) return {
      prompt: `Start with \\(f(x) = ${P.n}\\). ${steps.map((s) => s[0].toUpperCase() + s.slice(1)).join(", then ")}. Write the new function as \\(g(x) = a\\,f(x - h) + k\\). Enter \\(a\\), \\(h\\) and \\(k\\).`,
      fields: [{ label: "a =", answer: a }, { label: "h =", answer: h }, { label: "k =", answer: k }],
      explain: `\\(g(x) = ${g}\\). Watch the sign of \\(h\\): a shift ${h > 0 ? "right" : "left"} ${Math.abs(h)} gives \\(${xm(h)}\\), so \\(h = ${h}\\).` };
    return {
      prompt: `\\(g(x) = ${g}\\) is a transformation of \\(f(x) = ${P.n}\\). Give the horizontal shift (right is positive, left is negative), the vertical shift (up is positive), and whether it is reflected over the x-axis.`,
      fields: [{ label: "Horizontal shift =", answer: h }, { label: "Vertical shift =", answer: k }, { label: "Reflected over x-axis?", answer: a < 0 ? "Yes" : "No", type: "choice", options: ["Yes", "No"] }],
      explain: `In \\(a\\,f(x - h) + k\\) form, \\(h = ${h}\\) (${h > 0 ? "right" : "left"} ${Math.abs(h)}), \\(k = ${k}\\) (${k > 0 ? "up" : "down"} ${Math.abs(k)}), and \\(a = ${a}\\) is ${a < 0 ? "negative, so it <strong>is</strong> reflected" : "positive, so it is not reflected"}.` };
  }},

  "absolute-value-functions": { course: TR, ch: 3, name: "3.6 Absolute value functions", gen() {
    const a = pick([1, -1, 2, -2, 3]), h = R(-6, 6);
    const lead = a === 1 ? "" : a === -1 ? "-" : a;
    if (Math.random() < 0.5) {
      const k = R(-8, 8);
      return { prompt: `Find the vertex \\((h, k)\\) of \\(f(x) = ${lead}|${xm(h)}|${k ? " " + sgn(k) : ""}\\).`,
        fields: [{ label: "h =", answer: h }, { label: "k =", answer: k }],
        explain: `In \\(f(x) = a|x - h| + k\\), the vertex is \\((h, k) = (${h},\\ ${k})\\). Careful: \\(|${xm(h)}|\\) means \\(h = ${h}\\).` };
    }
    const d = R(1, 6), k = -a * d;
    return { prompt: `Find the \\(x\\)-intercepts of \\(f(x) = ${lead}|${xm(h)}| ${sgn(k)}\\). Enter them in either order.`,
      fields: [{ label: "x =", answer: h - d, group: "x" }, { label: "x =", answer: h + d, group: "x" }],
      explain: `Set \\(f(x) = 0\\): \\(${lead}|${xm(h)}| = ${-k}\\), so \\(|${xm(h)}| = ${d}\\). Then \\(${xm(h)} = ${d}\\) or \\(${xm(h)} = -${d}\\): \\(x = ${h + d}\\) or \\(x = ${h - d}\\).` };
  }},

  "inverse-functions": { course: TR, ch: 3, name: "3.7 Inverse functions", gen() {
    const kind = pick(["linear", "eval", "check"]);
    if (kind === "linear") {
      const a = RNZ(-6, 6), b = R(-9, 9);
      return { prompt: `\\(f(x) = ${poly([a, b])}\\). Write \\(f^{-1}(x) = mx + c\\). Find \\(m\\) and \\(c\\).`,
        fields: [{ label: "m =", answer: 1 / a }, { label: "c =", answer: -b / a }],
        explain: `Swap \\(x\\) and \\(y\\): \\(x = ${poly([a, b], "y")}\\). Solve for \\(y\\): \\(y = \\dfrac{${poly([1, -b])}}{${a}} = ${cf(1 / a)}x${b ? ` ${-b / a < 0 ? "-" : "+"} ${tnum(Math.abs(b / a))}` : ""}\\).` };
    }
    if (kind === "eval") {
      const u = R(-3, 3), b = R(-9, 9), t = u ** 3 + b;
      return { prompt: `\\(f(x) = x^3${b ? " " + sgn(b) : ""}\\). Find \\(f^{-1}(${t})\\).`,
        fields: [{ label: `f⁻¹(${t}) =`, answer: u }],
        explain: `\\(f^{-1}(${t})\\) is the input that gives output ${t}: \\(x^3${b ? " " + sgn(b) : ""} = ${t}\\), so \\(x^3 = ${u ** 3}\\) and \\(x = ${u}\\).` };
    }
    const a = RNZ(-5, 5), b = RNZ(-9, 9), right = Math.random() < 0.5;
    const g = right ? `\\dfrac{${poly([1, -b])}}{${a}}` : `\\dfrac{${poly([1, b])}}{${a}}`;
    return { prompt: `Are \\(f(x) = ${poly([a, b])}\\) and \\(g(x) = ${g}\\) inverses of each other?`,
      fields: [{ label: "Inverses?", answer: right ? "Yes" : "No", type: "choice", options: ["Yes", "No"] }],
      explain: `Check \\(f(g(x))\\): \\(${a}\\cdot ${g} ${sgn(b)} = ${right ? "x" : poly([1, 2 * b])}\\). ${right ? "It equals \\(x\\), so they <strong>are</strong> inverses." : "It does not equal \\(x\\), so they are <strong>not</strong> inverses."}` };
  }},

  /* ---------- Chapter 5.1–5.4 ---------- */

  "vertex-point": { course: TR, ch: 5, name: "5.1 Quadratic from a vertex and a point", gen() {
    const a = RNZ(-3, 3), h = R(-5, 5), k = R(-9, 9), x1 = h + RNZ(-3, 3), y1 = a * (x1 - h) ** 2 + k;
    return { prompt: `A parabola has vertex \\((${h},\\ ${k})\\) and passes through \\((${x1},\\ ${y1})\\). Write it in standard form \\(f(x) = ax^2 + bx + c\\).`,
      fields: [{ label: "a =", answer: a }, { label: "b =", answer: -2 * a * h }, { label: "c =", answer: a * h * h + k }],
      explain: `Vertex form: \\(f(x) = a(${xm(h)})^2${k ? " " + sgn(k) : ""}\\). Plug in the point: \\(${y1} = a(${x1 - h})^2${k ? " " + sgn(k) : ""}\\), so \\(${(x1 - h) ** 2}a = ${y1 - k}\\) and \\(a = ${a}\\). Expand: \\(${a}(${poly([1, -2 * h, h * h])})${k ? " " + sgn(k) : ""} = ${poly([a, -2 * a * h, a * h * h + k])}\\).` };
  }},

  "end-behavior": { course: TR, ch: 5, name: "5.2 Degree, leading coefficient & end behavior", gen() {
    const OPTS = ["Up on the left, up on the right", "Down on the left, down on the right", "Down on the left, up on the right", "Up on the left, down on the right"];
    let a, deg, tex;
    if (Math.random() < 0.5) {
      a = pick([1, -1, 2, -2, 3, -3]); const n = R(2, 3), used = new Set(), fs = []; deg = 0;
      for (let i = 0; i < n; i++) { let r; do { r = R(-5, 5); } while (used.has(r)); used.add(r); const m = R(1, 3); deg += m; fs.push(`${r === 0 ? "x" : `(${xm(r)})`}${m > 1 ? `^{${m}}` : ""}`); }
      tex = `${a === 1 ? "" : a === -1 ? "-" : a}${fs.join("")}`;
    } else {
      deg = R(2, 7); a = RNZ(-6, 6);
      const terms = [{ c: a, p: deg }];
      for (let p = deg - 1; p >= 0; p--) if (Math.random() < 0.6) terms.push({ c: RNZ(-9, 9), p });
      const sh = terms.sort(() => Math.random() - 0.5);
      tex = sh.map(({ c, p }, i) => { const ab = Math.abs(c), t = (ab === 1 && p > 0 ? "" : ab) + (p >= 1 ? "x" + (p > 1 ? `^{${p}}` : "") : ""); return (i === 0 ? (c < 0 ? "-" : "") : c < 0 ? " - " : " + ") + t; }).join("");
    }
    const even = deg % 2 === 0, ans = even ? (a > 0 ? OPTS[0] : OPTS[1]) : (a > 0 ? OPTS[2] : OPTS[3]);
    return { prompt: `For \\(f(x) = ${tex}\\), find the degree and the leading coefficient, and describe the end behavior.`,
      fields: [{ label: "Degree =", answer: deg }, { label: "Leading coefficient =", answer: a }, { label: "End behavior", answer: ans, type: "choice", options: OPTS }],
      explain: `The highest power is ${deg} with coefficient ${a}${tex.includes("(") || tex.startsWith("x") ? " (add the exponents of the factors to get the degree, and multiply their leading coefficients)" : ""}. Degree ${deg} is ${even ? "even" : "odd"} and the leading coefficient is ${a > 0 ? "positive" : "negative"}, so: ${ans.toLowerCase()}.` };
  }},

  "zeros-multiplicity": { course: TR, ch: 5, name: "5.3 Zeros, multiplicity & turning points", gen() {
    const a = pick([1, -1, 2, -2]), used = new Set(), rs = [];
    for (let i = 0; i < 3; i++) { let r; do { r = R(-5, 5); } while (used.has(r)); used.add(r); rs.push([r, R(1, 3)]); }
    const tex = `${a === 1 ? "" : a === -1 ? "-" : a}` + rs.map(([r, m]) => `${r === 0 ? "x" : `(${xm(r)})`}${m > 1 ? `^{${m}}` : ""}`).join("");
    const deg = rs.reduce((s, [, m]) => s + m, 0), kind = pick(["mult", "mult", "turn", "yint"]);
    if (kind === "mult") {
      const [r, m] = pick(rs), CO = ["Crosses the x-axis", "Touches the x-axis and turns around"];
      return { prompt: `For \\(f(x) = ${tex}\\), what is the multiplicity of the zero \\(x = ${r}\\), and how does the graph behave there?`,
        fields: [{ label: "Multiplicity =", answer: m }, { label: "At x = " + r + " the graph", answer: m % 2 ? CO[0] : CO[1], type: "choice", options: CO }],
        explain: `The factor \\(${r === 0 ? "x" : `(${xm(r)})`}\\) has exponent ${m}, so the multiplicity is ${m}. ${m % 2 ? "Odd multiplicity: the graph <strong>crosses</strong>" : "Even multiplicity: the graph <strong>touches and turns around</strong>"}${m >= 2 ? " (and flattens out near the zero)" : ""}.` };
    }
    if (kind === "turn") return { prompt: `What is the maximum number of turning points of \\(f(x) = ${tex}\\)?`,
      fields: [{ label: "Max turning points =", answer: deg - 1 }],
      explain: `Add the multiplicities to get the degree: ${rs.map(([, m]) => m).join(" + ")} = ${deg}. A polynomial of degree \\(n\\) has at most \\(n - 1\\) turning points: ${deg - 1}.` };
    const y0 = a * rs.reduce((s, [r, m]) => s * (-r) ** m, 1);
    return { prompt: `Find the \\(y\\)-intercept of \\(f(x) = ${tex}\\).`,
      fields: [{ label: "f(0) =", answer: y0 }],
      explain: `Substitute \\(x = 0\\): \\(f(0) = ${a}` + rs.map(([r, m]) => `(${-r})${m > 1 ? `^{${m}}` : ""}`).join("") + ` = ${y0}\\).` };
  }},

  "factor-theorem": { course: TR, ch: 5, name: "5.4 Factor Theorem: find the other zeros", gen() {
    let r1, r2, r3; do { r1 = RNZ(-5, 5); r2 = R(-6, 6); r3 = R(-6, 6); } while (r2 === r3 || r1 === r2 || r1 === r3);
    const cs = [1, -(r1 + r2 + r3), r1 * r2 + r1 * r3 + r2 * r3, -r1 * r2 * r3];
    const q1 = cs[1] + r1, q0 = cs[2] + r1 * q1;
    return { prompt: `\\(x = ${r1}\\) is a zero of \\(P(x) = ${poly(cs)}\\). Find the other two zeros (in either order).`,
      fields: [{ label: "x =", answer: r2, group: "z" }, { label: "x =", answer: r3, group: "z" }],
      explain: `Synthetic division by ${r1} leaves remainder 0 and quotient \\(${poly([1, q1, q0])}\\). Factor: \\((${xm(r2)})(${xm(r3)})\\). The other zeros are \\(x = ${r2}\\) and \\(x = ${r3}\\).` };
  }},

  /* =======================================================
     Advanced Algebra — Semester 2
     5.5–5.8, Ch. 6, 7, 8, 13 (Algebra and Trigonometry 2e)
     and Ch. 6 of Introductory Statistics 2e (ch: 106).
     These topics appear in the Semester 2 Review Mix and Mock Test.
     ======================================================= */

  /* ---------- Chapter 5 (second half) ---------- */
  "rational-zeros": { course: S2, exam: "alg2s2", ch: 5, name: "5.5 Zeros of polynomials (Rational Zero Theorem)", gen() {
    let r; do { r = [RNZ(-5, 5), RNZ(-5, 5), RNZ(-5, 5)]; } while (new Set(r).size < 3 || Math.abs(r[0] * r[1] * r[2]) > 60);
    const [p, q, s] = r, c0 = -p * q * s;
    const divs = []; for (let d = 1; d <= Math.abs(c0); d++) if (c0 % d === 0) divs.push(d);
    return { prompt: `Find all real zeros of \\(f(x) = ${poly([1, -(p + q + s), p * q + p * s + q * s, c0])}\\). Enter them in any order.`,
      fields: [p, q, s].map((z) => ({ label: "x =", answer: z, group: "z" })),
      explain: `By the Rational Zero Theorem, a rational zero must be a factor of the constant term \\(${c0}\\) divided by a factor of the leading coefficient 1: \\(\\pm ${divs.join(",\\ \\pm ")}\\). Testing these, \\(f(${p}) = 0\\). Synthetic division by \\(${xm(p)}\\) leaves \\(${poly([1, -(q + s), q * s])}\\), which factors as \\((${xm(q)})(${xm(s)})\\). The zeros are \\(${p},\\ ${q},\\ ${s}\\).` };
  }},

  "rational-functions": { course: S2, exam: "alg2s2", ch: 5, name: "5.6 Rational functions: asymptotes & holes", gen() {
    const kind = pick(["linear", "lower", "hole"]);
    if (kind === "linear") {
      let a, b, c, d; do { a = RNZ(-6, 6); b = R(-9, 9); c = RNZ(-4, 4); d = R(-9, 9); } while (a * d - b * c === 0);
      return { prompt: `Find the vertical and horizontal asymptotes of \\(f(x) = \\dfrac{${poly([a, b])}}{${poly([c, d])}}\\).`,
        fields: [{ label: "Vertical asymptote x =", answer: -d / c }, { label: "Horizontal asymptote y =", answer: a / c }],
        explain: `Vertical: set the denominator to 0: \\(${poly([c, d])} = 0 \\Rightarrow x = ${tnum(-d / c)}\\). Horizontal: the degrees are equal, so use the ratio of leading coefficients: \\(y = ${frac(a, c)}\\).` };
    }
    if (kind === "lower") {
      let p, q, a, b; do { p = R(-6, 6); q = R(-6, 6); a = RNZ(-5, 5); b = R(-9, 9); } while (p === q || a * p + b === 0 || a * q + b === 0);
      return { prompt: `Find the vertical asymptotes (in either order) and the horizontal asymptote of \\(f(x) = \\dfrac{${poly([a, b])}}{${poly([1, -(p + q), p * q])}}\\).`,
        fields: [{ label: "Vertical asymptote x =", answer: p, group: "va" }, { label: "Vertical asymptote x =", answer: q, group: "va" }, { label: "Horizontal asymptote y =", answer: 0 }],
        explain: `Factor the denominator: \\((${xm(p)})(${xm(q)})\\), so the vertical asymptotes are \\(x = ${p}\\) and \\(x = ${q}\\) (the numerator isn't 0 there). The degree of the numerator is less than the degree of the denominator, so \\(y = 0\\).` };
    }
    let p, q, r; do { p = R(-6, 6); q = R(-6, 6); r = R(-6, 6); } while (p === q || p === r || q === r);
    return { prompt: `\\(f(x) = \\dfrac{${poly([1, -(p + q), p * q])}}{${poly([1, -(p + r), p * r])}}\\). Find the \\(x\\)-value of the hole, the vertical asymptote, and the horizontal asymptote.`,
      fields: [{ label: "Hole at x =", answer: p }, { label: "Vertical asymptote x =", answer: r }, { label: "Horizontal asymptote y =", answer: 1 }],
      explain: `Factor: \\(\\dfrac{(${xm(p)})(${xm(q)})}{(${xm(p)})(${xm(r)})}\\). The common factor \\(${xm(p)}\\) cancels, leaving a <strong>hole</strong> at \\(x = ${p}\\). The remaining denominator gives the vertical asymptote \\(x = ${r}\\). The degrees are equal with leading coefficients 1 and 1, so \\(y = 1\\).` };
  }},

  "radical-inverse": { course: S2, exam: "alg2s2", ch: 5, name: "5.7 Inverses of radical & cubic functions", gen() {
    if (Math.random() < 0.5) {
      const h = R(-6, 6), k = R(-6, 6), t = R(1, 6), v = k + t, ans = t * t + h;
      const inv = `${k === 0 ? "x^{2}" : `(${vm("x", k)})^{2}`}${pm(h)}`;
      return { prompt: `\\(f(x) = \\sqrt{${vm("x", h)}}${pm(k)}\\) for \\(x \\ge ${h}\\). Find \\(f^{-1}(${v})\\) and the domain of \\(f^{-1}\\).`,
        fields: [{ label: `f⁻¹(${v}) =`, answer: ans }, { label: "Domain of f⁻¹: x ≥", answer: k }],
        explain: `Write \\(y = \\sqrt{${vm("x", h)}}${pm(k)}\\) and swap \\(x\\) and \\(y\\): \\(x = \\sqrt{${vm("y", h)}}${pm(k)}\\). Solve for \\(y\\): \\(${vm("x", k)} = \\sqrt{${vm("y", h)}}\\), so \\(f^{-1}(x) = ${inv}\\). Then \\(f^{-1}(${v}) = (${v}${pm(-k)})^{2}${pm(h)} = ${ans}\\). The domain of \\(f^{-1}\\) is the range of \\(f\\): since \\(\\sqrt{${vm("x", h)}} \\ge 0\\), \\(f(x) \\ge ${k}\\), so \\(x \\ge ${k}\\).` };
    }
    const a = pick([1, 2, -1, -2, 3]), c = R(-9, 9), t = RNZ(-3, 3), v = a * t ** 3 + c;
    const inside = a === 1 ? vm("x", c) : `\\dfrac{${vm("x", c)}}{${a}}`;
    return { prompt: `\\(f(x) = ${cf(a)}x^{3}${pm(c)}\\). Find \\(f^{-1}(${v})\\).`,
      fields: [{ label: `f⁻¹(${v}) =`, answer: t }],
      explain: `Swap \\(x\\) and \\(y\\): \\(x = ${cf(a)}y^{3}${pm(c)}\\). Solve: \\(y^{3} = ${inside}\\), so \\(f^{-1}(x) = \\sqrt[3]{${inside}}\\). Then \\(f^{-1}(${v}) = \\sqrt[3]{${a === 1 ? `${v}${pm(-c)}` : `\\tfrac{${v}${pm(-c)}}{${a}}`}} = \\sqrt[3]{${t ** 3}} = ${t}\\). Check: \\(f(${t}) = ${v}\\). ✓` };
  }},

  variation: { course: S2, exam: "alg2s2", ch: 5, name: "5.8 Direct, inverse & joint variation", gen() {
    const kind = pick(["direct", "inverse", "joint"]);
    const pw = (n) => (n === 1 ? "" : n === 2 ? "the square of " : "the cube of "), xe = (n, v = "x") => (n === 1 ? v : `${v}^{${n}}`);
    if (kind === "direct") {
      const n = pick([1, 1, 2, 3]), k = R(2, 6), x1 = R(2, 5); let x2; do { x2 = R(2, 9); } while (x2 === x1);
      const y1 = k * x1 ** n, y2 = k * x2 ** n;
      return { prompt: `\\(y\\) varies directly as ${pw(n)}\\(x\\). When \\(x = ${x1}\\), \\(y = ${y1}\\). Find \\(y\\) when \\(x = ${x2}\\).`,
        fields: [{ label: "y =", answer: y2 }],
        explain: `Write \\(y = k${xe(n)}\\). Then \\(${y1} = k(${x1})${n > 1 ? `^{${n}}` : ""}\\), so \\(k = ${k}\\). When \\(x = ${x2}\\): \\(y = ${k}(${x2})${n > 1 ? `^{${n}}` : ""} = ${y2}\\).` };
    }
    if (kind === "inverse") {
      const n = pick([1, 1, 2]), x1 = R(2, 6), y1 = R(2, 9), k = y1 * x1 ** n; let x2; do { x2 = R(2, 10); } while (x2 === x1);
      const y2 = k / x2 ** n;
      return { prompt: `\\(y\\) varies inversely as ${pw(n)}\\(x\\). When \\(x = ${x1}\\), \\(y = ${y1}\\). Find \\(y\\) when \\(x = ${x2}\\).`,
        fields: [{ label: "y =", answer: y2 }],
        explain: `Write \\(y = \\dfrac{k}{${xe(n)}}\\). Then \\(${y1} = \\dfrac{k}{${x1}${n > 1 ? `^{${n}}` : ""}}\\), so \\(k = ${k}\\). When \\(x = ${x2}\\): \\(y = \\dfrac{${k}}{${x2 ** n}} = ${tnum(y2)}\\).` };
    }
    const k = R(2, 5), x1 = R(2, 6), z1 = R(2, 6), x2 = R(2, 9), z2v = R(2, 9), y1 = k * x1 * z1, y2 = k * x2 * z2v;
    return { prompt: `\\(y\\) varies jointly as \\(x\\) and \\(z\\). When \\(x = ${x1}\\) and \\(z = ${z1}\\), \\(y = ${y1}\\). Find \\(y\\) when \\(x = ${x2}\\) and \\(z = ${z2v}\\).`,
      fields: [{ label: "y =", answer: y2 }],
      explain: `Write \\(y = kxz\\). Then \\(${y1} = k(${x1})(${z1})\\), so \\(k = ${k}\\). When \\(x = ${x2}\\) and \\(z = ${z2v}\\): \\(y = ${k}(${x2})(${z2v}) = ${y2}\\).` };
  }},

  /* ---------- Chapter 6: Exponential and Logarithmic Functions ---------- */
  logs: { course: S2, exam: "alg2s2", ch: 6, name: "6.3 Evaluate logarithms", gen() {
    const b = pick([2, 3, 4, 5, 10]), k = pick([-3, -2, -1, 0, 1, 2, 3, 4].filter((k) => !(b >= 5 && k > 3)));
    const val = k >= 0 ? `${b ** k}` : `\\tfrac{1}{${b ** -k}}`;
    if (Math.random() < 0.5) return { prompt: `Evaluate \\(\\log_{${b}} ${val}\\)`, fields: [{ label: "Answer", answer: k }],
      explain: `Ask: \\(${b}\\) to what power gives \\(${val}\\)? Since \\(${b}^{${k}} = ${val}\\), \\(\\log_{${b}} ${val} = ${k}\\).` };
    return { prompt: `Solve for \\(x\\): \\(\\log_{${b}} x = ${k}\\)`, fields: [{ label: "x =", answer: b ** k }],
      explain: `Rewrite in exponential form: \\(x = ${b}^{${k}} = ${val}\\).` };
  }},

  "log-graphs": { course: S2, exam: "alg2s2", ch: 6, name: "6.4 Graphs of logs: asymptote & domain", gen() {
    const a = pick([1, 1, -1, 2, -2]), c = R(-8, 8), d = R(-5, 5), b = pick(["2", "3", "10", "e"]), h = -c / a;
    const fn = b === "e" ? "\\ln" : b === "10" ? "\\log" : `\\log_{${b}}`;
    const ans = a > 0 ? [[h, false, INF, false]] : [[-INF, false, h, false]];
    return { prompt: `\\(f(x) = ${fn}(${poly([a, c])})${pm(d)}\\). Find the vertical asymptote and the domain (interval notation).`,
      fields: [{ label: "Vertical asymptote x =", answer: h }, { label: "Domain", type: "interval", answer: ans }],
      explain: `You can only take the log of a positive number, so \\(${poly([a, c])} > 0\\), which gives \\(x ${a > 0 ? ">" : "<"} ${tnum(h)}\\)${a < 0 ? " (dividing by a negative flips the sign)" : ""}. The graph has a vertical asymptote where the inside equals 0: \\(x = ${tnum(h)}\\). Domain: \\(${tiv(ans)}\\). (The vertical shift \\(${d}\\) doesn't change either one.)` };
  }},

  "log-properties": { course: S2, exam: "alg2s2", ch: 6, name: "6.5 Logarithm properties", gen() {
    const kind = pick(["condense", "power", "evaluate", "expand"]);
    const b = pick([2, 3, 5, 7]);
    if (kind === "condense") {
      const A = R(2, 12), B = R(2, 12), divs = []; for (let d = 2; d <= A * B; d++) if ((A * B) % d === 0 && d !== A && d !== B && d < A * B) divs.push(d);
      const C = pick(divs.length ? divs : [A * B]), ans = (A * B) / C;
      return { prompt: `Write as a single logarithm: \\(\\log_{${b}} ${A} + \\log_{${b}} ${B} - \\log_{${b}} ${C} = \\log_{${b}} (\\ ?\\ )\\)`,
        fields: [{ label: "Inside the log:", answer: ans }],
        explain: `Product rule: \\(\\log_{${b}} ${A} + \\log_{${b}} ${B} = \\log_{${b}} (${A}\\cdot ${B}) = \\log_{${b}} ${A * B}\\). Quotient rule: \\(\\log_{${b}} ${A * B} - \\log_{${b}} ${C} = \\log_{${b}} \\tfrac{${A * B}}{${C}} = \\log_{${b}} ${ans}\\).` };
    }
    if (kind === "power") {
      const n = pick([2, 3]), A = R(2, 5), C = R(2, 9), ans = A ** n / C;
      return { prompt: `Write as a single logarithm: \\(${n}\\log_{${b}} ${A} - \\log_{${b}} ${C} = \\log_{${b}} (\\ ?\\ )\\)`,
        fields: [{ label: "Inside the log:", answer: ans }],
        explain: `Power rule: \\(${n}\\log_{${b}} ${A} = \\log_{${b}} ${A}^{${n}} = \\log_{${b}} ${A ** n}\\). Quotient rule: \\(\\log_{${b}} ${A ** n} - \\log_{${b}} ${C} = \\log_{${b}} ${tnum(ans)}\\).` };
    }
    if (kind === "evaluate") {
      const bb = pick([2, 3, 5]), k = R(1, bb === 5 ? 2 : 4), m = pick([3, 6, 7, 10, 11].filter((m) => m % bb !== 0)), N = bb ** k * m;
      return { prompt: `Evaluate without a calculator: \\(\\log_{${bb}} ${N} - \\log_{${bb}} ${m}\\)`,
        fields: [{ label: "Answer", answer: k }],
        explain: `Quotient rule: \\(\\log_{${bb}} ${N} - \\log_{${bb}} ${m} = \\log_{${bb}} \\tfrac{${N}}{${m}} = \\log_{${bb}} ${bb ** k} = ${k}\\), since \\(${pw1(bb, k)} = ${bb ** k}\\).` };
    }
    const p = R(2, 5), q = R(1, 4), r = R(2, 6), lg = `\\log_{${b}}`;
    return { prompt: `Expand: \\(${lg}\\left(\\dfrac{x^{${p}}${q === 1 ? "y" : `y^{${q}}`}}{z^{${r}}}\\right) = A${lg} x + B${lg} y + C${lg} z\\). Find \\(A\\), \\(B\\) and \\(C\\).`,
      fields: [{ label: "A =", answer: p }, { label: "B =", answer: q }, { label: "C =", answer: -r }],
      explain: `Quotient rule, then product rule, then power rule: \\(${lg} x^{${p}} + ${lg} ${q === 1 ? "y" : `y^{${q}}`} - ${lg} z^{${r}} = ${p}${lg} x ${q === 1 ? "+" : `+ ${q}`}${lg} y - ${r}${lg} z\\). So \\(A = ${p}\\), \\(B = ${q}\\), \\(C = ${-r}\\).` };
  }},

  "exp-log-equations": { course: S2, exam: "alg2s2", ch: 6, name: "6.6 Exponential & logarithmic equations", gen() {
    const kind = pick(["base", "decimal", "log", "logsum"]);
    if (kind === "base") {
      const g = pick([2, 3]), i = pick([1, 2]), n = R(2, g === 2 ? 7 : 5), q = R(-3, 3), L = g ** i, x = n / i - q;
      return { prompt: `Solve: \\(${L}^{${poly([1, q])}} = ${g ** n}\\)`,
        fields: [{ label: "x =", answer: x }],
        explain: `Write both sides as powers of ${g}: \\(${i === 1 ? g : `(${g}^{${i}})`}^{${poly([1, q])}} = ${g}^{${n}}\\)${i > 1 ? `, so \\(${g}^{${poly([i, i * q])}} = ${g}^{${n}}\\)` : ""}. Set the exponents equal: \\(${poly([i, i * q])} = ${n}\\), so \\(x = ${tnum(x)}\\).` };
    }
    if (kind === "decimal") {
      const A = R(2, 5), k = R(1, 3), m = pick([3, 5, 6, 7, 10, 12, 15, 20]), C = A * m, x = Math.log(m) / k;
      return { prompt: `Solve: \\(${A}e^{${k === 1 ? "" : k}x} = ${C}\\). Round to the nearest hundredth.`,
        fields: [{ label: "x ≈", answer: x, tol: 0.006 }],
        explain: `Divide by ${A}: \\(e^{${k === 1 ? "" : k}x} = ${m}\\). Take the natural log of both sides: \\(${k === 1 ? "" : k}x = \\ln ${m}\\), so \\(x = ${k === 1 ? `\\ln ${m}` : `\\dfrac{\\ln ${m}}{${k}}`} \\approx ${x.toFixed(2)}\\).` };
    }
    if (kind === "log") {
      const b = pick([2, 3, 5]), n = R(1, b === 5 ? 2 : 4), a = pick([1, 2, 3]), c = R(-9, 9), x = (b ** n - c) / a;
      return { prompt: `Solve: \\(\\log_{${b}}(${poly([a, c])}) = ${n}\\)`,
        fields: [{ label: "x =", answer: x }],
        explain: `Rewrite in exponential form: \\(${poly([a, c])} = ${pw1(b, n)}${n > 1 ? ` = ${b ** n}` : ""}\\). Solve: \\(${cf(a)}x = ${b ** n - c}\\), so \\(x = ${tnum(x)}\\). Check: \\(${poly([a, c])} = ${b ** n} > 0\\). ✓` };
    }
    const b = pick([2, 3]), n = b === 2 ? R(3, 6) : R(2, 3), N = b ** n, pairs = [];
    for (let s = 1; s * s < N; s++) if (N % s === 0) pairs.push([N / s, s]);
    const [r, s] = pick(pairs), a = r - s;
    return { prompt: `Solve: \\(\\log_{${b}} x + \\log_{${b}}(x - ${a}) = ${n}\\)`,
      fields: [{ label: "x =", answer: r }],
      explain: `Product rule: \\(\\log_{${b}}[x(x - ${a})] = ${n}\\), so \\(x(x - ${a}) = ${b}^{${n}} = ${N}\\). Then \\(${poly([1, -a, -N])} = 0\\), which factors as \\((x - ${r})(x + ${s}) = 0\\). So \\(x = ${r}\\) or \\(x = -${s}\\). Reject \\(x = -${s}\\): you can't take the log of a negative number. The solution is \\(x = ${r}\\).` };
  }},

  "exp-models": { course: S2, exam: "alg2s2", ch: 6, name: "6.7 Exponential models: interest, half-life, doubling", gen() {
    const kind = pick(["compound", "continuous", "half", "double"]);
    if (kind === "compound") {
      const P = pick([500, 1000, 1500, 2000, 2500, 5000]), rp = pick([2, 3, 4, 5, 6, 7.5]), [n, nm] = pick([[1, "annually"], [2, "semiannually"], [4, "quarterly"], [12, "monthly"]]), t = R(3, 15);
      const A = P * (1 + rp / 100 / n) ** (n * t);
      return { prompt: `You invest $${P} at ${rp}% interest compounded ${nm}. How much is in the account after ${t} years? Round to the nearest cent.`,
        fields: [{ label: "A ≈ $", answer: A, tol: 0.011 }],
        explain: `\\(A = P\\left(1 + \\tfrac{r}{n}\\right)^{nt} = ${P}\\left(1 + \\tfrac{${rp / 100}}{${n}}\\right)^{${n}\\cdot ${t}} \\approx ${A.toFixed(2)}\\). The account has about $${A.toFixed(2)}.` };
    }
    if (kind === "continuous") {
      const P = pick([500, 1000, 2000, 3000, 5000]), rp = pick([2, 3, 4, 5, 6, 8]), t = R(3, 20), A = P * Math.exp(rp / 100 * t);
      return { prompt: `You invest $${P} at ${rp}% interest compounded continuously. How much is in the account after ${t} years? Round to the nearest cent.`,
        fields: [{ label: "A ≈ $", answer: A, tol: 0.011 }],
        explain: `\\(A = Pe^{rt} = ${P}e^{${rp / 100}\\cdot ${t}} \\approx ${A.toFixed(2)}\\).` };
    }
    if (kind === "half") {
      const A0 = pick([80, 100, 200, 400, 500, 1000]), h = R(3, 30);
      if (Math.random() < 0.5) {
        const m = R(1, 4), t = h * m, A = A0 / 2 ** m;
        return { prompt: `A substance has a half-life of ${h} days. You start with ${A0} mg. How much is left after ${t} days?`,
          fields: [{ label: "Amount (mg) =", answer: A }],
          explain: `${t} days is ${m === 1 ? "one half-life" : `\\(\\tfrac{${t}}{${h}} = ${m}\\) half-lives`}. \\(A = ${A0}${m === 1 ? "\\cdot \\tfrac{1}{2}" : `\\left(\\tfrac{1}{2}\\right)^{${m}}`} = ${tnum(A)}\\) mg.` };
      }
      let t; do { t = R(2, 60); } while (t % h === 0);
      const A = A0 * 0.5 ** (t / h);
      return { prompt: `A substance has a half-life of ${h} days. You start with ${A0} mg. How much is left after ${t} days? Round to the nearest tenth.`,
        fields: [{ label: "Amount (mg) ≈", answer: A, tol: 0.051 }],
        explain: `\\(A = A_0\\left(\\tfrac{1}{2}\\right)^{t/h} = ${A0}\\left(\\tfrac{1}{2}\\right)^{${t}/${h}} \\approx ${A.toFixed(1)}\\) mg.` };
    }
    const rp = pick([2, 3, 4, 5, 6, 7, 8, 9]), t = Math.log(2) / (rp / 100);
    return { prompt: `An investment grows at ${rp}% per year, compounded continuously. How many years until it doubles? Round to the nearest tenth.`,
      fields: [{ label: "t ≈", answer: t, tol: 0.051 }],
      explain: `Doubling means \\(2P = Pe^{${rp / 100}t}\\). Divide by \\(P\\): \\(2 = e^{${rp / 100}t}\\). Take ln: \\(\\ln 2 = ${rp / 100}t\\), so \\(t = \\dfrac{\\ln 2}{${rp / 100}} \\approx ${t.toFixed(1)}\\) years.` };
  }},

  "exp-model-points": { course: S2, exam: "alg2s2", ch: 6, name: "6.8 Exponential model through two points", gen() {
    const b = pick([2, 3, 4, 0.5, 1.5]), x1 = R(0, 2), x2 = x1 + pick([1, 2]);
    const a = b === 0.5 ? pick([64, 96, 128, 160]) : b === 1.5 ? pick([16, 32, 48]) : R(2, 9);
    const y1 = a * b ** x1, y2 = a * b ** x2, gap = x2 - x1;
    return { prompt: `Find the exponential function \\(y = ab^{x}\\) whose graph passes through \\((${x1},\\ ${tnum(y1)})\\) and \\((${x2},\\ ${tnum(y2)})\\).`,
      fields: [{ label: "a =", answer: a }, { label: "b =", answer: b }],
      explain: `Divide the equations: \\(\\dfrac{${pw1("ab", x2)}}{${x1 === 0 ? "a" : pw1("ab", x1)}} = \\dfrac{${tnum(y2)}}{${tnum(y1)}}\\), so \\(${pw1("b", gap)} = ${tnum(y2 / y1)}\\)${gap > 1 ? ` and \\(b = ${tnum(b)}\\)` : ""}. Then ${x1 === 0 ? `\\(a = ${a}\\) (the y-value at \\(x = 0\\))` : `\\(${tnum(y1)} = a${pw1(`(${tnum(b)})`, x1)}\\), so \\(a = ${a}\\)`}. The model is \\(y = ${a}(${tnum(b)})^{x}\\)${b < 1 ? " (decay, since b < 1)" : " (growth, since b > 1)"}.` };
  }},

  /* ---------- Chapter 7: The Unit Circle ---------- */
  angles: { course: S2, exam: "alg2s2", ch: 7, name: "7.1 Angles: radians, coterminal & reference angles", gen() {
    const kind = pick(["toRad", "toDeg", "cot"]);
    if (kind === "toRad") {
      const deg = pick([15, 30, 45, 60, 90]) * R(1, 8) * pick([1, 1, 1, -1]);
      return { prompt: `Convert \\(${deg}^\\circ\\) to radians. Give the coefficient of \\(\\pi\\) as a fraction (for example, 5/6 for \\(\\tfrac{5\\pi}{6}\\)).`,
        fields: [{ label: "Coefficient of π =", answer: deg / 180 }],
        explain: `Multiply by \\(\\tfrac{\\pi}{180^\\circ}\\): \\(${deg}^\\circ\\cdot \\tfrac{\\pi}{180^\\circ} = ${piTex(deg, 180)}\\).` };
    }
    if (kind === "toDeg") {
      const d = pick([2, 3, 4, 6, 12]), n = RNZ(-2 * d, 3 * d), deg = (180 * n) / d;
      return { prompt: `Convert \\(${piTex(n, d)}\\) radians to degrees.`,
        fields: [{ label: "Degrees =", answer: deg }],
        explain: `Multiply by \\(\\tfrac{180^\\circ}{\\pi}\\): \\(${piTex(n, d)}\\cdot \\tfrac{180^\\circ}{\\pi} = ${deg}^\\circ\\).` };
    }
    let a; do { a = R(-720, 1080); } while (a % 90 === 0 || (a >= 0 && a < 360));
    const c = ((a % 360) + 360) % 360, q = Math.floor(c / 90) + 1, ref = [c, 180 - c, c - 180, 360 - c][q - 1];
    return { prompt: `Find the angle between \\(0^\\circ\\) and \\(360^\\circ\\) that is coterminal with \\(${a}^\\circ\\), and its reference angle.`,
      fields: [{ label: "Coterminal angle =", answer: c }, { label: "Reference angle =", answer: ref }],
      explain: `${a > 0 ? "Subtract" : "Add"} \\(360^\\circ\\) until the angle is between \\(0^\\circ\\) and \\(360^\\circ\\): \\(${a}^\\circ ${a > 0 ? "-" : "+"} ${Math.abs(a - c)}^\\circ = ${c}^\\circ\\). It is in Quadrant ${["I", "II", "III", "IV"][q - 1]}, so the reference angle is ${["the angle itself", `\\(180^\\circ - ${c}^\\circ\\)`, `\\(${c}^\\circ - 180^\\circ\\)`, `\\(360^\\circ - ${c}^\\circ\\)`][q - 1]} \\(= ${ref}^\\circ\\).` };
  }},

  "right-triangle": { course: S2, exam: "alg2s2", ch: 7, name: "7.2 Right triangle trigonometry", gen() {
    const kind = pick(["side", "ratios", "angle"]);
    const note = "In right triangle \\(ABC\\), \\(C\\) is the right angle. Side \\(a\\) is opposite \\(A\\), side \\(b\\) is opposite \\(B\\), and \\(c\\) is the hypotenuse.";
    if (kind === "side") {
      const A = R(15, 75), rad = (A * Math.PI) / 180, given = pick(["c", "b", "a"]), len = R(4, 30);
      let want, val, how;
      if (given === "c") { want = pick(["a", "b"]); val = want === "a" ? len * Math.sin(rad) : len * Math.cos(rad); how = want === "a" ? `\\(\\sin ${A}^\\circ = \\dfrac{a}{${len}}\\), so \\(a = ${len}\\sin ${A}^\\circ\\)` : `\\(\\cos ${A}^\\circ = \\dfrac{b}{${len}}\\), so \\(b = ${len}\\cos ${A}^\\circ\\)`; }
      else if (given === "b") { want = pick(["a", "c"]); val = want === "a" ? len * Math.tan(rad) : len / Math.cos(rad); how = want === "a" ? `\\(\\tan ${A}^\\circ = \\dfrac{a}{${len}}\\), so \\(a = ${len}\\tan ${A}^\\circ\\)` : `\\(\\cos ${A}^\\circ = \\dfrac{${len}}{c}\\), so \\(c = \\dfrac{${len}}{\\cos ${A}^\\circ}\\)`; }
      else { want = pick(["b", "c"]); val = want === "b" ? len / Math.tan(rad) : len / Math.sin(rad); how = want === "b" ? `\\(\\tan ${A}^\\circ = \\dfrac{${len}}{b}\\), so \\(b = \\dfrac{${len}}{\\tan ${A}^\\circ}\\)` : `\\(\\sin ${A}^\\circ = \\dfrac{${len}}{c}\\), so \\(c = \\dfrac{${len}}{\\sin ${A}^\\circ}\\)`; }
      return { prompt: `${note} If \\(A = ${A}^\\circ\\) and \\(${given} = ${len}\\), find \\(${want}\\). Round to the nearest hundredth.`,
        fields: [{ label: `${want} ≈`, answer: val, tol: 0.006 }],
        explain: `${how} \\(\\approx ${val.toFixed(2)}\\). (Make sure your calculator is in degree mode.)` };
    }
    const [p, q, h] = pick(TRIPLES), [a, b] = Math.random() < 0.5 ? [p, q] : [q, p];
    if (kind === "ratios") {
      return { prompt: `${note} If \\(a = ${a}\\), \\(b = ${b}\\) and \\(c = ${h}\\), find \\(\\sin A\\), \\(\\cos A\\) and \\(\\tan A\\) as fractions.`,
        fields: [{ label: "sin A =", answer: a / h }, { label: "cos A =", answer: b / h }, { label: "tan A =", answer: a / b }],
        explain: `SOH-CAH-TOA from angle \\(A\\): opposite \\(= ${a}\\), adjacent \\(= ${b}\\), hypotenuse \\(= ${h}\\). \\(\\sin A = \\tfrac{${a}}{${h}}${gcd(a, h) > 1 ? ` = ${tnum(a / h)}` : ""}\\), \\(\\cos A = \\tfrac{${b}}{${h}}${gcd(b, h) > 1 ? ` = ${tnum(b / h)}` : ""}\\), \\(\\tan A = \\tfrac{${a}}{${b}}${gcd(a, b) > 1 ? ` = ${tnum(a / b)}` : ""}\\).` };
    }
    const A = (Math.atan(a / b) * 180) / Math.PI;
    return { prompt: `${note} If \\(a = ${a}\\) and \\(b = ${b}\\), find angle \\(A\\) in degrees. Round to the nearest tenth.`,
      fields: [{ label: "A ≈", answer: A, tol: 0.051 }],
      explain: `\\(\\tan A = \\dfrac{\\text{opposite}}{\\text{adjacent}} = \\dfrac{${a}}{${b}}\\), so \\(A = \\tan^{-1}\\left(\\dfrac{${a}}{${b}}\\right) \\approx ${A.toFixed(1)}^\\circ\\).` };
  }},

  "unit-circle": { course: S2, exam: "alg2s2", ch: 7, name: "7.3 Unit circle: exact values", gen() {
    const d = pick([6, 4, 3, 2, 6, 4]), n = R(0, 2 * d - 1), fn = pick(["sin", "cos", "tan"]), t = (n * Math.PI) / d;
    const x = exactStr(Math.cos(t)), y = exactStr(Math.sin(t)), ans = exactStr(Math[fn](t));
    const opts = fn === "tan" ? ["undefined", "-√3", "-1", "-√3/3", "0", "√3/3", "1", "√3"] : ["-1", "-√3/2", "-√2/2", "-1/2", "0", "1/2", "√2/2", "√3/2", "1"];
    return { prompt: `Find the exact value of \\(\\${fn}\\left(${piTex(n, d)}\\right)\\).`,
      fields: [{ label: "Exact value", type: "choice", options: opts, answer: ans }],
      explain: `The angle \\(${piTex(n, d)}\\) lands at the point \\(\\left(${exactTex(x)},\\ ${exactTex(y)}\\right)\\) on the unit circle, which is \\((\\cos\\theta,\\ \\sin\\theta)\\). ${fn === "tan" ? `\\(\\tan\\theta = \\tfrac{y}{x}\\), so the answer is \\(${exactTex(ans)}\\)${ans === "undefined" ? " (you can't divide by 0)" : ""}.` : `So \\(\\${fn}\\left(${piTex(n, d)}\\right) = ${exactTex(ans)}\\).`}` };
  }},

  "other-trig": { course: S2, exam: "alg2s2", ch: 7, name: "7.4 The other trig functions from one ratio", gen() {
    const [p, q, h] = pick(TRIPLES.slice(0, 4)), Q = R(1, 4), sx = Q === 1 || Q === 4 ? 1 : -1, sy = Q <= 2 ? 1 : -1;
    const [u, v] = Math.random() < 0.5 ? [p, q] : [q, p], x = sx * u, y = sy * v, r = h;
    const vals = { sin: y / r, cos: x / r, tan: y / x, csc: r / y, sec: r / x, cot: x / y };
    const given = pick(["sin", "cos", "tan"]), rest = ["sin", "cos", "tan", "csc", "sec", "cot"].filter((f) => f !== given);
    return { prompt: `\\(\\${given}\\theta = ${tnum(vals[given])}\\) and \\(\\theta\\) is in Quadrant ${["I", "II", "III", "IV"][Q - 1]}. Find the other five trig values.`,
      fields: rest.map((f) => ({ label: `${f} θ =`, answer: vals[f] })),
      explain: `Draw a reference triangle in Quadrant ${["I", "II", "III", "IV"][Q - 1]} with \\(x = ${x}\\), \\(y = ${y}\\), \\(r = ${r}\\) (\\(x^2 + y^2 = r^2\\): \\(${u * u} + ${v * v} = ${r * r}\\)). Then \\(\\sin\\theta = \\tfrac{y}{r} = ${tnum(vals.sin)}\\), \\(\\cos\\theta = \\tfrac{x}{r} = ${tnum(vals.cos)}\\), \\(\\tan\\theta = \\tfrac{y}{x} = ${tnum(vals.tan)}\\), and the reciprocals: \\(\\csc\\theta = ${tnum(vals.csc)}\\), \\(\\sec\\theta = ${tnum(vals.sec)}\\), \\(\\cot\\theta = ${tnum(vals.cot)}\\).` };
  }},

  /* ---------- Chapter 8: Periodic Functions ---------- */
  "sinusoid-features": { course: S2, exam: "alg2s2", ch: 8, name: "8.1 Sine & cosine graphs: amplitude, period, midline", gen() {
    const A = RNZ(-5, 5), k = pick([1, 2, 3, 4, 6]), D = R(-4, 4), fn = pick(["sin", "cos"]), amp = Math.abs(A);
    return { prompt: `For \\(y = ${cf(A)}\\${fn}\\left(${piArg(k)}\\right)${pm(D)}\\), find the amplitude, period, midline and maximum value.`,
      fields: [{ label: "Amplitude =", answer: amp }, { label: "Period =", answer: 2 * k }, { label: "Midline y =", answer: D }, { label: "Maximum =", answer: D + amp }],
      explain: `In \\(y = A\\${fn}(Bx) + D\\): amplitude \\(= |A| = ${amp}\\). Period \\(= \\dfrac{2\\pi}{B} = \\dfrac{2\\pi}{${k === 1 ? "\\pi" : `\\pi/${k}`}} = ${2 * k}\\). Midline \\(y = D = ${D}\\). Maximum \\(= D + |A| = ${D + amp}\\)${A < 0 ? ` (the negative \\(A\\) reflects the graph but doesn't change the amplitude)` : ""}.` };
  }},

  "tan-sec-graphs": { course: S2, exam: "alg2s2", ch: 8, name: "8.2 Tangent, cotangent, secant & cosecant graphs", gen() {
    const fn = pick(["tan", "cot", "sec", "csc"]), k = pick([1, 2, 3, 4, 6]), A = RNZ(-4, 4);
    const per = fn === "tan" || fn === "cot" ? k : 2 * k, asym = fn === "tan" || fn === "sec" ? k / 2 : k;
    const why = { tan: `\\(\\tan\\) is not defined where \\(\\cos = 0\\): \\(${piArg(k)} = \\tfrac{\\pi}{2}\\)`, sec: `\\(\\sec\\) is not defined where \\(\\cos = 0\\): \\(${piArg(k)} = \\tfrac{\\pi}{2}\\)`,
      cot: `\\(\\cot\\) is not defined where \\(\\sin = 0\\): \\(${piArg(k)} = \\pi\\)`, csc: `\\(\\csc\\) is not defined where \\(\\sin = 0\\): \\(${piArg(k)} = \\pi\\)` }[fn];
    return { prompt: `For \\(y = ${cf(A)}\\${fn}\\left(${piArg(k)}\\right)\\), find the period and the first vertical asymptote to the right of \\(x = 0\\).`,
      fields: [{ label: "Period =", answer: per }, { label: "Asymptote x =", answer: asym }],
      explain: `Period: \\(${fn === "tan" || fn === "cot" ? "\\dfrac{\\pi}{B}" : "\\dfrac{2\\pi}{B}"}\\) with \\(B = ${k === 1 ? "\\pi" : `\\tfrac{\\pi}{${k}}`}\\), so the period is \\(${per}\\). Asymptote: ${why}, so \\(x = ${tnum(asym)}\\).` };
  }},

  "inverse-trig": { course: S2, exam: "alg2s2", ch: 8, name: "8.3 Inverse trig functions: exact values", gen() {
    const fn = pick(["sin", "cos", "tan"]);
    const inputs = fn === "tan" ? ["-√3", "-1", "-√3/3", "0", "√3/3", "1", "√3"] : ["-1", "-√3/2", "-√2/2", "-1/2", "0", "1/2", "√2/2", "√3/2", "1"];
    const s = pick(inputs), v = (s.startsWith("-") ? -1 : 1) * EXACT.find((e) => e[1] === s.replace("-", ""))[0];
    const ang = Math["a" + fn](v), n = Math.round(ang / (Math.PI / 12)), ans = piText(n, 12);
    const opts = ["-π/2", "-π/3", "-π/4", "-π/6", "0", "π/6", "π/4", "π/3", "π/2", "2π/3", "3π/4", "5π/6", "π"];
    const range = { sin: "\\left[-\\tfrac{\\pi}{2},\\ \\tfrac{\\pi}{2}\\right]", cos: "[0,\\ \\pi]", tan: "\\left(-\\tfrac{\\pi}{2},\\ \\tfrac{\\pi}{2}\\right)" }[fn];
    return { prompt: `Find the exact value of \\(\\${fn}^{-1}\\left(${exactTex(s)}\\right)\\) in radians.`,
      fields: [{ label: "Angle", type: "choice", options: opts, answer: ans }],
      explain: `Find the angle in the range \\(${range}\\) whose ${fn === "sin" ? "sine" : fn === "cos" ? "cosine" : "tangent"} is \\(${exactTex(s)}\\). Since \\(\\${fn}\\left(${piTex(n, 12)}\\right) = ${exactTex(s)}\\), the answer is \\(${piTex(n, 12)}\\).` };
  }},

  /* ---------- Chapter 13: Sequences, Probability and Counting ---------- */
  arithmetic: { course: S2, exam: "alg2s2", ch: 13, name: "13.2 Arithmetic sequences: find the nth term", gen() {
    const a1 = R(-10, 15), d = RNZ(-6, 8), n = R(12, 40);
    const t = [0, 1, 2, 3].map((k) => a1 + k * d), ans = a1 + (n - 1) * d;
    return { prompt: `Find \\(a_{${n}}\\) for the arithmetic sequence \\(${t.join(",\\ ")},\\ \\dots\\)`,
      fields: [{ label: `a${n} =`, answer: ans }],
      explain: `\\(d = ${t[1]} - ${par(t[0])} = ${d}\\). Then \\(a_{${n}} = a_1 + (n-1)d = ${a1} + (${n - 1})(${d}) = ${ans}\\).` };
  }},
  geometric: { course: S2, exam: "alg2s2", ch: 13, name: "13.3 Geometric sequences: find the nth term", gen() {
    const r = pick([2, 3, -2, -3, 2, 3]), a1 = pick([1, 2, 3, 4, 5, -2, -3]), n = R(5, 8);
    const t = [0, 1, 2, 3].map((k) => a1 * r ** k), ans = a1 * r ** (n - 1);
    return { prompt: `Find \\(a_{${n}}\\) for the geometric sequence \\(${t.join(",\\ ")},\\ \\dots\\)`,
      fields: [{ label: `a${n} =`, answer: ans }],
      explain: `\\(r = \\dfrac{${t[1]}}{${t[0]}} = ${r}\\). Then \\(a_{${n}} = a_1 r^{n-1} = ${a1}\\cdot(${r})^{${n - 1}} = ${ans}\\).` };
  }},

  series: { course: S2, exam: "alg2s2", ch: 13, name: "13.4 Series: arithmetic, geometric & infinite sums", gen() {
    const kind = pick(["arith", "sigma", "geo", "inf"]);
    if (kind === "arith" || kind === "sigma") {
      const a = RNZ(-4, 6), b = R(-8, 8), n = R(8, 30), a1 = a + b, an = a * n + b, S = (n * (a1 + an)) / 2;
      const intro = kind === "sigma" ? `Evaluate \\(\\displaystyle\\sum_{k=1}^{${n}} (${poly([a, b], "k")})\\).`
        : `Find the sum of the first ${n} terms of the arithmetic sequence \\(${a1},\\ ${a1 + a},\\ ${a1 + 2 * a},\\ \\dots\\)`;
      return { prompt: intro, fields: [{ label: "Sum =", answer: S }],
        explain: `The terms form an arithmetic sequence with \\(a_1 = ${a1}\\), \\(d = ${a}\\) and \\(a_{${n}} = ${an}\\). \\(S_n = \\dfrac{n(a_1 + a_n)}{2} = \\dfrac{${n}(${a1} + ${par(an)})}{2} = ${S}\\).` };
    }
    if (kind === "geo") {
      const r = pick([2, 3, -2, 0.5]), a1 = r === 0.5 ? pick([64, 128, 256]) : pick([1, 2, 3, 5]), n = R(5, 8), S = (a1 * (1 - r ** n)) / (1 - r);
      const t = [0, 1, 2].map((k) => tnum(a1 * r ** k));
      return { prompt: `Find the sum of the first ${n} terms of the geometric sequence \\(${t.join(",\\ ")},\\ \\dots\\)`,
        fields: [{ label: "Sum =", answer: S }],
        explain: `\\(a_1 = ${a1}\\), \\(r = ${tnum(r)}\\). \\(S_n = \\dfrac{a_1(1 - r^n)}{1 - r} = \\dfrac{${a1}\\left(1 - (${tnum(r)})^{${n}}\\right)}{1 - ${par(r === 0.5 ? "\\tfrac{1}{2}" : r)}} = ${tnum(S)}\\).` };
    }
    const r = pick([0.5, 1 / 3, -0.5, 2 / 3, 0.25, -1 / 3]), a1 = pick([3, 4, 6, 8, 9, 12, 18, 24]), S = a1 / (1 - r);
    const t = [0, 1, 2].map((k) => tnum(a1 * r ** k));
    return { prompt: `Find the sum of the infinite geometric series \\(${t[0]} + ${t[1]} + ${t[2]} + \\cdots\\)`.replace(/\+ -/g, "- "),
      fields: [{ label: "Sum =", answer: S }],
      explain: `\\(r = ${tnum(r)}\\), and \\(|r| < 1\\), so the series has a sum: \\(S = \\dfrac{a_1}{1 - r} = \\dfrac{${a1}}{1 - \\left(${tnum(r)}\\right)} = ${tnum(S)}\\).` };
  }},

  counting: { course: S2, exam: "alg2s2", ch: 13, name: "13.5 Counting: multiplication principle, permutations, combinations", gen() {
    const kind = pick(["fcp", "perm", "comb"]);
    if (kind === "fcp") {
      const s = R(3, 8), p = R(2, 6), h = R(2, 4), ans = s * p * h;
      return { prompt: `You have ${s} shirts, ${p} pairs of pants and ${h} pairs of shoes. How many different outfits can you make?`,
        fields: [{ label: "Outfits =", answer: ans }],
        explain: `Multiplication principle: \\(${s}\\cdot ${p}\\cdot ${h} = ${ans}\\).` };
    }
    if (kind === "perm") {
      const n = R(8, 25), r = pick([2, 3, 4]), roles = ["president", "vice president", "secretary", "treasurer"].slice(0, r), ans = nPr(n, r);
      return { prompt: `A club has ${n} members. In how many ways can it choose a ${roles.slice(0, -1).join(", ")} and ${roles[r - 1]}? (No one holds two jobs.)`,
        fields: [{ label: "Ways =", answer: ans }],
        explain: `Order matters (each job is different), so use a permutation: \\(P(${n},\\ ${r}) = \\dfrac{${n}!}{${n - r}!} = ${Array.from({ length: r }, (_, i) => n - i).join("\\cdot ")} = ${ans}\\).` };
    }
    const n = R(6, 20), r = R(2, Math.min(5, n - 2)), ans = nCr(n, r);
    return { prompt: `In how many ways can a committee of ${r} people be chosen from a group of ${n}?`,
      fields: [{ label: "Ways =", answer: ans }],
      explain: `Order doesn't matter, so use a combination: \\(C(${n},\\ ${r}) = \\dfrac{${n}!}{${r}!\\,${n - r}!} = ${ans}\\).` };
  }},

  binomial: { course: S2, exam: "alg2s2", ch: 13, name: "13.6 Binomial Theorem: find a coefficient", gen() {
    let n, a, b, k, c; do { n = R(4, 7); a = pick([1, 2, 3, -1, -2]); b = pick([1, 2, 3, -1, -2, -3]); k = R(1, n - 1); c = nCr(n, k) * a ** k * b ** (n - k); } while (Math.abs(c) > 50000);
    const ax = a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
    return { prompt: `Find the coefficient of \\(${pw1("x", k)}\\) in the expansion of \\((${poly([a, b])})^{${n}}\\).`,
      fields: [{ label: "Coefficient =", answer: c }],
      explain: `The term with \\(${pw1("x", k)}\\) is \\(\\dbinom{${n}}{${k}}${pw1(`(${ax})`, k)}${pw1(`(${b})`, n - k)}\\). Its coefficient is \\(${nCr(n, k)}\\cdot ${pw1(`(${a})`, k)}\\cdot ${pw1(`(${b})`, n - k)} = ${nCr(n, k)}\\cdot ${par(a ** k)}\\cdot ${par(b ** (n - k))} = ${c}\\).` };
  }},

  probability: { course: S2, exam: "alg2s2", ch: 13, name: "13.7 Probability", gen() {
    const kind = pick(["dice", "marbles", "coins", "cards"]);
    if (kind === "dice") {
      const s = R(2, 12), ways = 6 - Math.abs(s - 7);
      return { prompt: `Two fair dice are rolled. What is the probability that the sum is ${s}? Give a fraction.`,
        fields: [{ label: "P =", answer: ways / 36 }],
        explain: `There are \\(6\\cdot 6 = 36\\) equally likely outcomes, and ${ways} of them have a sum of ${s}. \\(P = \\tfrac{${ways}}{36}${gcd(ways, 36) > 1 ? ` = ${frac(ways, 36)}` : ""}\\).` };
    }
    if (kind === "marbles") {
      const r = R(2, 8), bl = R(2, 8), g = R(1, 6), T = r + bl + g, repl = Math.random() < 0.5;
      const ans = repl ? (r / T) ** 2 : (r * (r - 1)) / (T * (T - 1));
      return { prompt: `A bag has ${r} red, ${bl} blue and ${g} green marbles. You draw two marbles ${repl ? "<strong>with</strong>" : "<strong>without</strong>"} replacement. What is the probability that both are red?`,
        fields: [{ label: "P =", answer: ans }],
        explain: repl ? `With replacement, each draw is \\(\\tfrac{${r}}{${T}}\\): \\(\\tfrac{${r}}{${T}}\\cdot \\tfrac{${r}}{${T}} = ${tnum(ans)}\\).`
          : `Without replacement, there is one fewer red and one fewer marble on the second draw: \\(\\tfrac{${r}}{${T}}\\cdot \\tfrac{${r - 1}}{${T - 1}} = ${tnum(ans)}\\).` };
    }
    if (kind === "coins") {
      const n = R(2, 6), ans = 1 - 1 / 2 ** n;
      return { prompt: `A fair coin is flipped ${n} times. What is the probability of getting at least one head?`,
        fields: [{ label: "P =", answer: ans }],
        explain: `Use the complement. The only way to get no heads is all tails: \\(\\left(\\tfrac{1}{2}\\right)^{${n}} = \\tfrac{1}{${2 ** n}}\\). So \\(P(\\text{at least one head}) = 1 - \\tfrac{1}{${2 ** n}} = ${tnum(ans)}\\).` };
    }
    const [ev, cnt, why] = pick([["a heart", 13, "13 hearts"], ["a king", 4, "4 kings"], ["a red card", 26, "26 red cards"], ["a face card (jack, queen or king)", 12, "12 face cards"],
      ["a heart or a king", 16, "13 hearts + 4 kings − 1 king of hearts (counted twice)"], ["a red card or a face card", 32, "26 red + 12 face − 6 red face cards"], ["a king or a queen", 8, "4 kings + 4 queens"]]);
    return { prompt: `One card is drawn from a standard 52-card deck. What is the probability that it is ${ev}?`,
      fields: [{ label: "P =", answer: cnt / 52 }],
      explain: `Count the cards: ${why} \\(= ${cnt}\\). \\(P = \\tfrac{${cnt}}{52} = ${frac(cnt, 52)}\\).` };
  }},

  /* ---------- Introductory Statistics 2e, Chapter 6: The Normal Distribution ---------- */
  "z-scores": { course: S2, exam: "alg2s2", ch: 106, name: "Stats 6.1 Standard normal: z-scores & table areas", gen() {
    const kind = pick(["z", "x", "area"]);
    if (kind !== "area") {
      const mu = R(50, 100), sd = R(4, 15), z = pick([-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, -1.25, 0.75, 1.75]), x = mu + z * sd;
      if (kind === "z") return { prompt: `A distribution has mean \\(\\mu = ${mu}\\) and standard deviation \\(\\sigma = ${sd}\\). Find the z-score of \\(x = ${x}\\).`,
        fields: [{ label: "z =", answer: z, tol: 0.006 }],
        explain: `\\(z = \\dfrac{x - \\mu}{\\sigma} = \\dfrac{${x} - ${mu}}{${sd}} = ${z}\\). The value is ${Math.abs(z)} standard deviations ${z > 0 ? "above" : "below"} the mean.` };
      return { prompt: `A distribution has mean \\(\\mu = ${mu}\\) and standard deviation \\(\\sigma = ${sd}\\). Which value has a z-score of \\(${z}\\)?`,
        fields: [{ label: "x =", answer: x, tol: 0.006 }],
        explain: `\\(x = \\mu + z\\sigma = ${mu} + (${z})(${sd}) = ${x}\\).` };
    }
    const type = pick(["lt", "gt", "between"]);
    if (type === "between") {
      let a, b; do { a = R(-250, 200) / 100; b = R(-200, 250) / 100; } while (b - a < 0.3);
      const pa = r4(normCdf(a)), pb = r4(normCdf(b)), ans = r4(pb - pa);
      return { prompt: `Use the z-table to find \\(P(${z2(a)} < Z < ${z2(b)})\\). Round to four decimal places.`,
        fields: [{ label: "P ≈", answer: ans, tol: 0.0011 }],
        explain: `The table gives areas to the left: \\(P(Z < ${z2(b)}) = ${pb.toFixed(4)}\\) and \\(P(Z < ${z2(a)}) = ${pa.toFixed(4)}\\). Subtract: \\(${pb.toFixed(4)} - ${pa.toFixed(4)} = ${ans.toFixed(4)}\\).` };
    }
    const z = R(-300, 300) / 100, p = r4(normCdf(z)), ans = type === "lt" ? p : r4(1 - p);
    return { prompt: `Use the z-table to find \\(P(Z ${type === "lt" ? "<" : ">"} ${z2(z)})\\). Round to four decimal places.`,
      fields: [{ label: "P ≈", answer: ans, tol: 0.0011 }],
      explain: `The table gives the area to the left: \\(P(Z < ${z2(z)}) = ${p.toFixed(4)}\\).${type === "gt" ? ` The area to the right is \\(1 - ${p.toFixed(4)} = ${ans.toFixed(4)}\\).` : ""}` };
  }},

  "normal-probability": { course: S2, exam: "alg2s2", ch: 106, name: "Stats 6.2 Using the normal distribution", gen() {
    const [ctx, mu, sd, unit] = pick([["Scores on a test", R(68, 80), pick([5, 10]), "points"], ["Adult heights in a town", R(63, 70), pick([2, 4]), "inches"],
      ["Battery lifetimes", R(40, 60), pick([4, 5, 10]), "hours"], ["Daily high temperatures in May", R(72, 85), pick([4, 5]), "°F"]]);
    const zx = () => mu + (R(-25, 25) / 10) * sd * 1, xv = () => Math.round(zx());
    const zOf = (x) => (x - mu) / sd, type = pick(["lt", "gt", "between"]);
    const intro = `${ctx} are normally distributed with mean ${mu} ${unit} and standard deviation ${sd} ${unit}.`;
    if (type === "between") {
      let a, b; do { a = xv(); b = xv(); } while (b - a < sd / 2);
      const za = zOf(a), zb = zOf(b), pa = r4(normCdf(za)), pb = r4(normCdf(zb)), ans = r4(pb - pa);
      return { prompt: `${intro} What is the probability that a randomly chosen value is between ${a} and ${b} ${unit}? Round to four decimal places.`,
        fields: [{ label: "P ≈", answer: ans, tol: 0.0011 }],
        explain: `Convert to z-scores: \\(z = \\tfrac{${a} - ${mu}}{${sd}} = ${z2(za)}\\) and \\(z = \\tfrac{${b} - ${mu}}{${sd}} = ${z2(zb)}\\). From the table: \\(${pb.toFixed(4)} - ${pa.toFixed(4)} = ${ans.toFixed(4)}\\).` };
    }
    const x = xv(), z = zOf(x), p = r4(normCdf(z)), ans = type === "lt" ? p : r4(1 - p);
    return { prompt: `${intro} What is the probability that a randomly chosen value is ${type === "lt" ? "less" : "more"} than ${x} ${unit}? Round to four decimal places.`,
      fields: [{ label: "P ≈", answer: ans, tol: 0.0011 }],
      explain: `Convert to a z-score: \\(z = \\dfrac{${x} - ${mu}}{${sd}} = ${z2(z)}\\). The table gives \\(P(Z < ${z2(z)}) = ${p.toFixed(4)}\\).${type === "gt" ? ` For "more than," subtract from 1: \\(1 - ${p.toFixed(4)} = ${ans.toFixed(4)}\\).` : ""}` };
  }},

  /* =======================================================
     Other Advanced Algebra topics (not on the Ch. 1–3, 5.1–5.4 test)
     ======================================================= */


  slope: { course: "Advanced Algebra", name: "Slope between two points", gen() {
    let x1 = R(-8, 8), y1 = R(-8, 8), x2; do { x2 = R(-8, 8); } while (x2 === x1);
    const y2 = R(-8, 8), dy = y2 - y1, dx = x2 - x1;
    return { prompt: `Find the slope of the line through \\((${x1},\\ ${y1})\\) and \\((${x2},\\ ${y2})\\).`,
      fields: [{ label: "m =", answer: dy / dx }],
      explain: `\\(m = \\dfrac{y_2 - y_1}{x_2 - x_1} = \\dfrac{${y2} - (${y1})}{${x2} - (${x1})} = \\dfrac{${dy}}{${dx}} = ${frac(dy, dx)}\\)` };
  }},
  systems: { course: "Advanced Algebra", name: "Solve a 2×2 linear system", gen() {
    const x = R(-6, 6), y = R(-6, 6); let a, b, c, d;
    do { a = RNZ(-5, 5); b = RNZ(-5, 5); c = RNZ(-5, 5); d = RNZ(-5, 5); } while (a * d - b * c === 0);
    const e = a * x + b * y, f = c * x + d * y;
    const eq = (p, q, r) => `${term(p, "x")} ${q < 0 ? "-" : "+"} ${term(Math.abs(q), "y")} = ${r}`;
    return { prompt: `Solve the system:\\[\\begin{cases} ${eq(a, b, e)} \\\\ ${eq(c, d, f)} \\end{cases}\\]`,
      fields: [{ label: "x =", answer: x }, { label: "y =", answer: y }],
      explain: `The solution is \\((${x},\\ ${y})\\). Check: \\(${a}(${x}) + ${par(b)}(${y}) = ${e}\\) and \\(${c}(${x}) + ${par(d)}(${y}) = ${f}\\). ✓` };
  }},

  /* =======================================================
     Applied Algebra — Final Review
     Units: 1 Integers and Expressions, 2 Solving Linear Equations,
     3 Graphing Linear Equations, 4 Solving Linear Inequalities,
     5 Graphing Linear Inequalities, 6 Systems of Equations
     ======================================================= */

  /* ---------- Unit 1: Integers and Expressions ---------- */

  "integer-ops": { course: AA, exam: "applied", ch: 1, name: "Unit 1 · Integer operations", gen() {
    const kind = pick(["add", "add", "sub", "sub", "mul", "div", "three"]);
    if (kind === "add") {
      const a = RNZ(-20, 20), b = RNZ(-20, 20), v = a + b, same = Math.sign(a) === Math.sign(b);
      return { prompt: `Find \\(${a} + ${par(b)}\\).`, fields: [{ label: "Answer", answer: v }],
        explain: same ? `Same signs: add the absolute values (${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(v)}) and keep the sign: \\(${v}\\).`
          : `Different signs: subtract the absolute values (${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${Math.abs(v)}) and keep the sign of the number with the larger absolute value: \\(${v}\\).` };
    }
    if (kind === "sub") {
      const a = RNZ(-20, 20), b = RNZ(-20, 20), v = a - b;
      return { prompt: `Find \\(${a} - ${par(b)}\\).`, fields: [{ label: "Answer", answer: v }],
        explain: `Subtracting means adding the opposite: \\(${a} - ${par(b)} = ${a} + ${par(-b)} = ${v}\\).` };
    }
    if (kind === "mul") {
      const a = RNZ(-12, 12), b = RNZ(-12, 12), v = a * b;
      return { prompt: `Find \\((${a})(${b})\\).`, fields: [{ label: "Answer", answer: v }],
        explain: `\\(${Math.abs(a)} \\times ${Math.abs(b)} = ${Math.abs(v)}\\). ${Math.sign(a) === Math.sign(b) ? "Same signs give a <strong>positive</strong> product" : "Different signs give a <strong>negative</strong> product"}: \\(${v}\\).` };
    }
    if (kind === "div") {
      const q = RNZ(-12, 12), b = RNZ(-9, 9), a = q * b;
      return { prompt: `Find \\(${a} \\div ${par(b)}\\).`, fields: [{ label: "Answer", answer: q }],
        explain: `\\(${Math.abs(a)} \\div ${Math.abs(b)} = ${Math.abs(q)}\\). ${Math.sign(a) === Math.sign(b) ? "Same signs give a <strong>positive</strong> quotient" : "Different signs give a <strong>negative</strong> quotient"}: \\(${q}\\).` };
    }
    const a = RNZ(-15, 15), b = RNZ(-15, 15), c = RNZ(-15, 15), v = a + b - c;
    return { prompt: `Find \\(${a} + ${par(b)} - ${par(c)}\\).`, fields: [{ label: "Answer", answer: v }],
      explain: `Work left to right. \\(${a} + ${par(b)} = ${a + b}\\). Then \\(${a + b} - ${par(c)} = ${a + b} + ${par(-c)} = ${v}\\).` };
  }},

  "order-ops-basic": { course: AA, exam: "applied", ch: 1, name: "Unit 1 · Order of operations", gen() {
    const kind = pick(["muladd", "squarediv", "distrib", "fraction", "negsquare"]);
    if (kind === "muladd") {
      const a = RNZ(-15, 15), b = R(2, 9), c = RNZ(-9, 9), v = a + b * c;
      return { prompt: `Evaluate \\(${a} + ${b} \\times ${par(c)}\\).`, fields: [{ label: "Answer", answer: v }],
        explain: `Multiply before adding: \\(${b} \\times ${par(c)} = ${b * c}\\). Then \\(${a} + ${par(b * c)} = ${v}\\).` };
    }
    if (kind === "squarediv") {
      let a, b, c, d; do { a = R(-6, 8); b = R(-6, 8); d = (a - b) ** 2; c = pick([2, 3, 4, 5, 6, 8, 9].filter((k) => d % k === 0) || [1]); } while (a === b || !c);
      const e = R(-10, 10), v = d / c + e;
      return { prompt: `Evaluate \\((${a} - ${par(b)})^2 \\div ${c}${pm(e)}\\).`, fields: [{ label: "Answer", answer: v }],
        explain: `Parentheses: \\(${a} - ${par(b)} = ${a - b}\\). Exponent: \\((${a - b})^2 = ${d}\\). Divide: \\(${d} \\div ${c} = ${d / c}\\). ${e ? `Then ${e < 0 ? "subtract" : "add"}: \\(${d / c}${pm(e)} = ${v}\\).` : ""}` };
    }
    if (kind === "distrib") {
      const a = R(-10, 20), b = R(2, 6), c = RNZ(-8, 8), d = RNZ(-8, 8), v = a - b * (c + d);
      return { prompt: `Evaluate \\(${a} - ${b}(${c} + ${par(d)})\\).`, fields: [{ label: "Answer", answer: v }],
        explain: `Parentheses first: \\(${c} + ${par(d)} = ${c + d}\\). Multiply: \\(${b}(${c + d}) = ${b * (c + d)}\\). Subtract: \\(${a} - ${par(b * (c + d))} = ${v}\\).` };
    }
    if (kind === "fraction") {
      let a, b, c, d; do { a = R(-12, 12); b = R(2, 6); c = RNZ(-6, 6); d = pick([2, 3, 4, 5, -2, -3]); } while ((a + b * c) % d !== 0);
      const v = (a + b * c) / d;
      return { prompt: `Evaluate \\(\\dfrac{${a} + ${b}(${c})}{${d}}\\).`, fields: [{ label: "Answer", answer: v }],
        explain: `A fraction bar groups the top and bottom. Top: \\(${b}(${c}) = ${b * c}\\), then \\(${a} + ${par(b * c)} = ${a + b * c}\\). Divide: \\(${a + b * c} \\div ${par(d)} = ${v}\\).` };
    }
    const a = R(2, 9), b = RNZ(-10, 10), paren = Math.random() < 0.5, v = (paren ? a * a : -a * a) + b;
    return { prompt: `Evaluate \\(${paren ? `(-${a})^2` : `-${a}^2`} ${sgn(b)}\\).`, fields: [{ label: "Answer", answer: v }],
      explain: paren ? `The negative is inside the parentheses, so it is squared too: \\((-${a})^2 = ${a * a}\\). Then \\(${a * a} ${sgn(b)} = ${v}\\).`
        : `Without parentheses, only ${a} is squared: \\(-${a}^2 = -(${a}^2) = -${a * a}\\). Then \\(-${a * a} ${sgn(b)} = ${v}\\).` };
  }},

  "evaluate-expressions": { course: AA, exam: "applied", ch: 1, name: "Unit 1 · Evaluating expressions", gen() {
    const x = RNZ(-6, 6), y = RNZ(-6, 6), kind = pick(["lin", "sq", "paren", "sq2"]);
    let tex, v, steps;
    if (kind === "lin") { const a = RNZ(-6, 6), b = RNZ(-6, 6); tex = `${term(a, "x")} ${b < 0 ? "-" : "+"} ${term(Math.abs(b), "y")}`; v = a * x + b * y; steps = `\\(${a}(${x}) + ${par(b)}(${y}) = ${a * x} + ${par(b * y)} = ${v}\\)`; }
    else if (kind === "sq") { const a = RNZ(-3, 3), c = R(-9, 9); tex = `${term(a, "x^2")}${pm(c)}`; v = a * x * x + c; steps = `\\(${a}(${x})^2${pm(c)} = ${a}(${x * x})${pm(c)} = ${v}\\) (square first, then multiply)`; }
    else if (kind === "paren") { const a = RNZ(-5, 5); tex = `${a}(x - y)`; v = a * (x - y); steps = `\\(${a}(${x} - ${par(y)}) = ${a}(${x - y}) = ${v}\\)`; }
    else { const b = RNZ(-6, 6); tex = `x^2 ${b < 0 ? "+" : "-"} ${term(Math.abs(b), "x")}`; v = x * x - b * x; steps = `\\((${x})^2 - ${par(b)}(${x}) = ${x * x} - ${par(b * x)} = ${v}\\)`; }
    return { prompt: `Evaluate \\(${tex}\\) when \\(x = ${x}\\)${tex.includes("y") ? ` and \\(y = ${y}\\)` : ""}.`, fields: [{ label: "Value", answer: v }],
      explain: `Substitute, using parentheses around each value: ${steps}.` };
  }},

  "combine-like-terms": { course: AA, exam: "applied", ch: 1, name: "Unit 1 · Combining like terms", gen() {
    const terms = [{ c: RNZ(-9, 9), x: true }, { c: RNZ(-9, 9), x: false }, { c: RNZ(-9, 9), x: true }, { c: RNZ(-9, 9), x: false }];
    if (Math.random() < 0.4) terms.push({ c: RNZ(-9, 9), x: Math.random() < 0.5 });
    const order = shuffleArr(terms);
    const tex = order.map((t, i) => { const a = Math.abs(t.c), body = t.x ? (a === 1 ? "x" : `${a}x`) : `${a}`; return (i === 0 ? (t.c < 0 ? "-" : "") : t.c < 0 ? " - " : " + ") + body; }).join("");
    const A = terms.filter((t) => t.x).reduce((s, t) => s + t.c, 0), B = terms.filter((t) => !t.x).reduce((s, t) => s + t.c, 0);
    return { prompt: `Simplify \\(${tex}\\). Write the answer as \\(Ax + B\\).`,
      fields: [{ label: "A (x coefficient) =", answer: A }, { label: "B (constant) =", answer: B }],
      explain: `Group like terms. \\(x\\)-terms: ${terms.filter((t) => t.x).map((t) => par(t.c)).join(" + ")} = ${A}. Constants: ${terms.filter((t) => !t.x).map((t) => par(t.c)).join(" + ")} = ${B}. Answer: \\(${poly([A, B])}\\).` };
  }},

  distributive: { course: AA, exam: "applied", ch: 1, name: "Unit 1 · Distributive property", gen() {
    const kind = pick(["one", "neg", "two", "two"]);
    let tex, A, B, steps;
    if (kind === "one") {
      const a = RNZ(-8, 8), b = RNZ(-6, 6), c = RNZ(-9, 9); A = a * b; B = a * c;
      tex = `${a}(${poly([b, c])})`; steps = `\\(${a}\\cdot ${term(b, "x")} = ${term(A, "x")}\\) and \\(${a}\\cdot ${par(c)} = ${B}\\)`;
    } else if (kind === "neg") {
      const b = RNZ(-6, 6), c = RNZ(-9, 9), d = R(-9, 9); A = -b; B = -c + d;
      tex = `-(${poly([b, c])})${d ? " " + sgn(d) : ""}`; steps = `A negative sign in front of parentheses means multiply by \\(-1\\): every sign inside changes, giving \\(${poly([-b, -c])}\\)${d ? `. Then combine \\(${-c} ${sgn(d)} = ${B}\\)` : ""}`;
    } else {
      const a = RNZ(-6, 6), b = RNZ(-5, 5), c = RNZ(-9, 9), d = RNZ(-6, 6), e = RNZ(-5, 5), f = RNZ(-9, 9);
      A = a * b + d * e; B = a * c + d * f;
      tex = `${a}(${poly([b, c])}) ${d < 0 ? "-" : "+"} ${Math.abs(d) === 1 ? "" : Math.abs(d)}(${poly([e, f])})`;
      steps = `Distribute each: \\(${poly([a * b, a * c])}\\) and \\(${poly([d * e, d * f])}\\). Combine like terms: \\(${a * b} + ${par(d * e)} = ${A}\\) and \\(${a * c} + ${par(d * f)} = ${B}\\)`;
    }
    return { prompt: `Simplify \\(${tex}\\). Write the answer as \\(Ax + B\\).`,
      fields: [{ label: "A (x coefficient) =", answer: A }, { label: "B (constant) =", answer: B }],
      explain: `${steps}. Answer: \\(${poly([A, B])}\\).` };
  }},

  /* ---------- Unit 2: Solving Linear Equations (then Unit 4: Solving Linear Inequalities) ---------- */

  "two-step-equations": { course: AA, exam: "applied", ch: 2, name: "Unit 2 · One- and two-step equations", gen() {
    const x = R(-12, 12), kind = pick(["add", "mul", "two", "two", "div"]);
    if (kind === "add") { const b = RNZ(-15, 15), c = x + b;
      return { prompt: `Solve \\(x ${sgn(b)} = ${c}\\).`, fields: [{ label: "x =", answer: x }],
        explain: `${b > 0 ? `Subtract ${b}` : `Add ${-b}`} on both sides: \\(x = ${c}${pm(-b)} = ${x}\\).` }; }
    if (kind === "mul") { const a = RNZ(-9, 9), c = a * x;
      return { prompt: `Solve \\(${term(a, "x")} = ${c}\\).`, fields: [{ label: "x =", answer: x }],
        explain: `Divide both sides by ${a}: \\(x = \\dfrac{${c}}{${a}} = ${x}\\).` }; }
    if (kind === "div") { const a = pick([2, 3, 4, 5, -2, -3]), b = R(-9, 9), q = RNZ(-6, 6), xx = a * q, c = q + b;
      return { prompt: `Solve \\(\\dfrac{x}{${a}}${pm(b)} = ${c}\\).`, fields: [{ label: "x =", answer: xx }],
        explain: `${b ? `${b > 0 ? `Subtract ${b}` : `Add ${-b}`}: \\(\\dfrac{x}{${a}} = ${q}\\). ` : ""}Multiply both sides by ${a}: \\(x = ${q}\\cdot${par(a)} = ${xx}\\).` }; }
    const a = RNZ(-9, 9), b = RNZ(-15, 15), c = a * x + b;
    return { prompt: `Solve \\(${term(a, "x")} ${sgn(b)} = ${c}\\).`, fields: [{ label: "x =", answer: x }],
      explain: `Undo the ${b > 0 ? "addition" : "subtraction"} first: \\(${term(a, "x")} = ${c} ${sgn(-b)} = ${c - b}\\). Then divide by ${a}: \\(x = ${x}\\).` };
  }},

  "multi-step-equations": { course: AA, exam: "applied", ch: 2, name: "Unit 2 · Multi-step equations", gen() {
    const x = R(-10, 10), kind = pick(["distrib", "both", "both", "distboth"]);
    if (kind === "distrib") {
      const a = RNZ(-6, 6), b = RNZ(-8, 8), c = R(-9, 9), d = a * (x + b) + c;
      return { prompt: `Solve \\(${a}(${poly([1, b])})${c ? " " + sgn(c) : ""} = ${d}\\).`, fields: [{ label: "x =", answer: x }],
        explain: `Distribute: \\(${poly([a, a * b + c])} = ${d}\\)${c ? ` (after combining \\(${a * b} ${sgn(c)}\\))` : ""}. Then \\(${term(a, "x")} = ${d - a * b - c}\\), so \\(x = ${x}\\).` };
    }
    let a, c; do { a = RNZ(-9, 9); c = RNZ(-9, 9); } while (a === c);
    if (kind === "both") {
      const b = R(-12, 12), d = a * x + b - c * x;
      return { prompt: `Solve \\(${poly([a, b])} = ${poly([c, d])}\\).`, fields: [{ label: "x =", answer: x }],
        explain: `Get the \\(x\\)-terms on one side: ${c > 0 ? "subtract" : "add"} \\(${term(Math.abs(c), "x")}\\) on both sides: \\(${poly([a - c, b])} = ${d}\\). Then \\(${term(a - c, "x")} = ${d - b}\\), so \\(x = ${x}\\).` };
    }
    const b = RNZ(-6, 6), e = RNZ(-6, 6), lhs = a * (x + b), f = lhs - c * (x + e);
    return { prompt: `Solve \\(${a}(${poly([1, b])}) = ${c}(${poly([1, e])})${f ? " " + sgn(f) : ""}\\).`, fields: [{ label: "x =", answer: x }],
      explain: `Distribute both sides: \\(${poly([a, a * b])} = ${poly([c, c * e + f])}\\). Collect \\(x\\)-terms: \\(${term(a - c, "x")} = ${c * e + f - a * b}\\), so \\(x = ${x}\\).` };
  }},

  "equation-special-cases": { course: AA, exam: "applied", ch: 2, name: "Unit 2 · One, none, or infinitely many solutions", gen() {
    const OPT = ["One solution", "No solution", "Infinitely many solutions"], type = R(0, 2);
    const a = RNZ(-6, 6), b = RNZ(-6, 6), lhs = `${a}(${poly([1, b])})`;
    let rhs, why;
    if (type === 0) { let c; do { c = RNZ(-6, 6); } while (c === a); const d = R(-9, 9); rhs = poly([c, d]); why = `\\(${poly([a, a * b])} = ${rhs}\\): the \\(x\\)-coefficients are different (${a} and ${c}), so there is exactly one solution.`; }
    else if (type === 1) { let d; do { d = R(-12, 12); } while (d === a * b); rhs = poly([a, d]); why = `\\(${poly([a, a * b])} = ${rhs}\\). Subtracting \\(${term(a, "x")}\\) from both sides gives \\(${a * b} = ${d}\\), which is false, so there is <strong>no solution</strong>.`; }
    else { rhs = poly([a, a * b]); why = `\\(${poly([a, a * b])} = ${rhs}\\). Both sides are identical, so every \\(x\\) works: <strong>infinitely many solutions</strong>.`; }
    return { prompt: `How many solutions does \\(${lhs} = ${rhs}\\) have?`,
      fields: [{ label: "The equation has", answer: OPT[type], type: "choice", options: OPT }],
      explain: `Distribute: ${why}` };
  }},

  "inequalities-solve": { course: AA, exam: "applied", ch: 4, name: "Unit 4 · Solving linear inequalities", gen() {
    const SIGNS = ["<", "\\le", ">", "\\ge"], TXT = { "<": "x <", "\\le": "x ≤", ">": "x >", "\\ge": "x ≥" }, flip = { "<": ">", ">": "<", "\\le": "\\ge", "\\ge": "\\le" };
    const s = R(-9, 9), sign = pick(SIGNS);
    let prompt, coef, steps;
    if (Math.random() < 0.6) {
      const a = RNZ(-6, 6), b = RNZ(-12, 12), c = a * s + b; coef = a;
      prompt = `${term(a, "x")} ${sgn(b)} ${sign} ${c}`;
      steps = `${b > 0 ? `Subtract ${b}` : `Add ${-b}`} on both sides: \\(${term(a, "x")} ${sign} ${c - b}\\).`;
    } else {
      let a, c; do { a = RNZ(-6, 6); c = RNZ(-6, 6); } while (a === c);
      const b = R(-12, 12), d = (a - c) * s + b; coef = a - c;
      prompt = `${poly([a, b])} ${sign} ${poly([c, d])}`;
      steps = `Collect the \\(x\\)-terms on the left and the numbers on the right: \\(${term(a - c, "x")} ${sign} ${d - b}\\).`;
    }
    const fs = coef < 0 ? flip[sign] : sign;
    return { prompt: `Solve \\(${prompt}\\).`,
      fields: [{ label: "Inequality sign", answer: TXT[fs], type: "choice", options: Object.values(TXT) }, { label: "Number", answer: s }],
      explain: `${steps} Divide by ${coef}${coef < 0 ? ". Dividing by a <strong>negative</strong> number flips the inequality sign" : ""}: \\(x ${fs} ${s}\\).` };
  }},

  "inequality-number-line": { course: AA, exam: "applied", ch: 4, name: "Unit 4 · Inequalities on a number line", gen() {
    const k = R(-8, 8), sign = pick(["<", "\\le", ">", "\\ge"]), closed = sign === "\\le" || sign === "\\ge", right = sign === ">" || sign === "\\ge";
    const TXT = { "<": "x <", "\\le": "x ≤", ">": "x >", "\\ge": "x ≥" };
    if (Math.random() < 0.5) {
      const OPTS = [`x < ${k}`, `x ≤ ${k}`, `x > ${k}`, `x ≥ ${k}`];
      return { prompt: `Which inequality is graphed on this number line?${numberLineSVG(k, closed, right)}`,
        fields: [{ label: "Inequality", answer: `${TXT[sign]} ${k}`, type: "choice", options: OPTS }],
        explain: `The circle at ${k} is ${closed ? "<strong>closed</strong> (filled in), so " + k + " is included: ≤ or ≥" : "<strong>open</strong>, so " + k + " is not included: < or >"}. The arrow points ${right ? "right (greater than)" : "left (less than)"}. Answer: \\(x ${sign} ${k}\\).` };
    }
    return { prompt: `How do you graph \\(x ${sign} ${k}\\) on a number line?`,
      fields: [{ label: "Circle at " + k, answer: closed ? "Closed (filled in)" : "Open", type: "choice", options: ["Open", "Closed (filled in)"] },
               { label: "Shade", answer: right ? "To the right" : "To the left", type: "choice", options: ["To the left", "To the right"] }],
      explain: `${closed ? "≤ and ≥ include the endpoint, so use a closed circle." : "< and > don't include the endpoint, so use an open circle."} ${right ? "Greater than: shade to the right." : "Less than: shade to the left."}${numberLineSVG(k, closed, right)}` };
  }},

  /* ---------- Unit 3: Graphing Linear Equations (and Unit 5: Graphing Linear Inequalities) ---------- */

  "slope-two-points": { course: AA, exam: "applied", ch: 3, name: "Unit 3 · Slope from two points", gen() {
    return TOPICS.slope.gen();
  }},

  "slope-intercept": { course: AA, exam: "applied", ch: 3, name: "Unit 3 · Slope and y-intercept", gen() {
    const kind = pick(["form", "standard", "graph", "graph", "points"]);
    if (kind === "form") {
      const m = pick([RNZ(-6, 6), RNZ(-6, 6), pick([1, -1, 2, -2, 3]) / pick([2, 3, 4])]), b = R(-9, 9);
      return { prompt: `Find the slope and the y-intercept of \\(y = ${cf(m)}x${b ? " " + sgn(b) : ""}\\).`,
        fields: [{ label: "Slope m =", answer: m }, { label: "y-intercept b =", answer: b }],
        explain: `In \\(y = mx + b\\), \\(m\\) is the coefficient of \\(x\\) and \\(b\\) is the constant: \\(m = ${tnum(m)}\\), \\(b = ${b}\\).` };
    }
    if (kind === "standard") {
      const B = pick([1, 2, 3, -1, -2, -3]), A = RNZ(-6, 6), bb = R(-6, 6), C = B * bb;
      return { prompt: `Find the slope and the y-intercept of \\(${term(A, "x")} ${B < 0 ? "-" : "+"} ${term(Math.abs(B), "y")} = ${C}\\).`,
        fields: [{ label: "Slope m =", answer: -A / B }, { label: "y-intercept b =", answer: bb }],
        explain: `Solve for \\(y\\). ${A > 0 ? "Subtract" : "Add"} \\(${term(Math.abs(A), "x")}\\): \\(${term(B, "y")} = ${poly([-A, C])}\\). ${B !== 1 ? `Divide by ${B}: ` : ""}\\(y = ${cf(-A / B)}x${pm(bb)}\\). So \\(m = ${tnum(-A / B)}\\) and \\(b = ${bb}\\).` };
    }
    const { m, b, x1, y1, x2, y2, rise, run } = niceLine();
    if (kind === "points") return { prompt: `Write the equation \\(y = mx + b\\) of the line through \\((${x1},\\ ${y1})\\) and \\((${x2},\\ ${y2})\\).`,
      fields: [{ label: "m =", answer: m }, { label: "b =", answer: b }],
      explain: `Slope: \\(m = \\dfrac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \\dfrac{${y2 - y1}}{${x2 - x1}} = ${tnum(m)}\\). Then \\(b = y_1 - m x_1 = ${y1} - (${tnum(m)})(${x1}) = ${b}\\).` };
    return { prompt: `Write the equation of the graphed line in the form \\(y = mx + b\\).${gridSVG([{ m, b }], [[0, b], [x2, y2]])}`,
      fields: [{ label: "m =", answer: m }, { label: "b =", answer: b }],
      explain: `The line crosses the y-axis at \\((0,\\ ${b})\\), so \\(b = ${b}\\). From there, rise ${rise} and run ${run} to reach another point on the grid: \\(m = \\dfrac{${rise}}{${run}} = ${tnum(m)}\\). Equation: \\(y = ${cf(m)}x${b ? " " + sgn(b) : ""}\\).` };
  }},

  intercepts: { course: AA, exam: "applied", ch: 3, name: "Unit 3 · x- and y-intercepts", gen() {
    let A, B, xi, yi; do { xi = RNZ(-8, 8); yi = RNZ(-8, 8); A = RNZ(-6, 6); } while ((A * xi) % yi !== 0);
    const C = A * xi; B = C / yi;
    return { prompt: `Find the x-intercept and the y-intercept of \\(${term(A, "x")} ${B < 0 ? "-" : "+"} ${term(Math.abs(B), "y")} = ${C}\\).`,
      fields: [{ label: "x-intercept (x-value) =", answer: xi }, { label: "y-intercept (y-value) =", answer: yi }],
      explain: `x-intercept: set \\(y = 0\\): \\(${term(A, "x")} = ${C}\\), so \\(x = ${xi}\\). y-intercept: set \\(x = 0\\): \\(${term(B, "y")} = ${C}\\), so \\(y = ${yi}\\). Plot \\((${xi}, 0)\\) and \\((0, ${yi})\\) and connect them to graph the line.` };
  }},

  "graph-inequality": { course: AA, exam: "applied", ch: 5, name: "Unit 5 · Graphing linear inequalities", gen() {
    const { m, b } = niceLine(), sign = pick(["<", "\\le", ">", "\\ge"]), solid = sign === "\\le" || sign === "\\ge", above = sign === ">" || sign === "\\ge";
    const eq = `y ${sign} ${cf(m)}x${b ? " " + sgn(b) : ""}`;
    if (Math.random() < 0.5) {
      const OPTS = ["<", "\\le", ">", "\\ge"].map((s) => `y ${({ "<": "<", "\\le": "≤", ">": ">", "\\ge": "≥" })[s]} ${num(m)}x${b ? (b < 0 ? " − " : " + ") + Math.abs(b) : ""}`);
      const ans = OPTS[["<", "\\le", ">", "\\ge"].indexOf(sign)];
      return { prompt: `Which inequality is graphed?${gridSVG([{ m, b, dashed: !solid, shade: above ? "above" : "below" }])}`,
        fields: [{ label: "Inequality", answer: ans, type: "choice", options: OPTS }],
        explain: `The boundary line is \\(y = ${cf(m)}x${b ? " " + sgn(b) : ""}\\). It is ${solid ? "<strong>solid</strong>, so the line is included (≤ or ≥)" : "<strong>dashed</strong>, so the line is not included (< or >)"}. The shading is ${above ? "<strong>above</strong> the line (y is greater)" : "<strong>below</strong> the line (y is less)"}. Answer: \\(${eq}\\).` };
    }
    let tx, ty; do { tx = R(-5, 5); ty = R(-6, 6); } while (ty === m * tx + b);
    const val = m * tx + b, ok = { "<": ty < val, "\\le": ty <= val, ">": ty > val, "\\ge": ty >= val }[sign];
    return { prompt: `To graph \\(${eq}\\): is the boundary line solid or dashed, which side is shaded, and is \\((${tx},\\ ${ty})\\) a solution?`,
      fields: [{ label: "Boundary line", answer: solid ? "Solid" : "Dashed", type: "choice", options: ["Solid", "Dashed"] },
               { label: "Shade", answer: above ? "Above the line" : "Below the line", type: "choice", options: ["Above the line", "Below the line"] },
               { label: `Is (${tx}, ${ty}) a solution?`, answer: ok ? "Yes" : "No", type: "choice", options: ["Yes", "No"] }],
      explain: `${solid ? "≤ or ≥ → solid line." : "< or > → dashed line."} ${above ? "y > or y ≥ → shade above." : "y < or y ≤ → shade below."} Test the point: \\(${ty} \\overset{?}{${sign}} ${tnum(m)}(${tx})${pm(b)} = ${tnum(val)}\\), which is ${ok ? "<strong>true</strong>, so it is a solution" : "<strong>false</strong>, so it is not a solution"}.${gridSVG([{ m, b, dashed: !solid, shade: above ? "above" : "below" }], [[tx, ty]])}` };
  }},

  /* ---------- Unit 6: Systems of Equations ---------- */

  "systems-graphing": { course: AA, exam: "applied", ch: 6, name: "Unit 6 · Solving systems by graphing", gen() {
    let L1, L2, x, y; do { x = R(-5, 5); y = R(-5, 5); L1 = lineThrough(x, y); L2 = lineThrough(x, y); } while (Math.abs(L1.m - L2.m) < 1.5); // clearly different slopes, easy to read
    const e = (L) => `y = ${cf(L.m)}x${L.b ? " " + sgn(L.b) : ""}`;
    return { prompt: `Use the graph to solve the system \\(\\begin{cases} ${e(L1)} \\\\ ${e(L2)} \\end{cases}\\)${gridSVG([L1, { ...L2, color: "#2b6cb0" }])}`,
      fields: [{ label: "x =", answer: x }, { label: "y =", answer: y }],
      explain: `The solution is where the lines cross: \\((${x},\\ ${y})\\). Check in both equations: \\(${tnum(L1.m)}(${x})${pm(L1.b)} = ${y}\\) ✓ and \\(${tnum(L2.m)}(${x})${pm(L2.b)} = ${y}\\) ✓.` };
  }},

  "systems-substitution": { course: AA, exam: "applied", ch: 6, name: "Unit 6 · Solving systems by substitution", gen() {
    const x = R(-6, 6), y = R(-8, 8), m = RNZ(-4, 4), b = y - m * x;
    let a, c; do { a = RNZ(-5, 5); c = RNZ(-5, 5); } while (a + c * m === 0);
    const d = a * x + c * y;
    const eq2 = `${term(a, "x")} ${c < 0 ? "-" : "+"} ${term(Math.abs(c), "y")} = ${d}`;
    return { prompt: `Solve by substitution: \\(\\begin{cases} y = ${poly([m, b])} \\\\ ${eq2} \\end{cases}\\)`,
      fields: [{ label: "x =", answer: x }, { label: "y =", answer: y }],
      explain: `Substitute \\(${poly([m, b])}\\) for \\(y\\) in the second equation: \\(${term(a, "x")} + ${par(c)}(${poly([m, b])}) = ${d}\\). Distribute and combine: \\(${poly([a + c * m, c * b])} = ${d}\\), so \\(${term(a + c * m, "x")} = ${d - c * b}\\) and \\(x = ${x}\\). Then \\(y = ${m}(${x})${pm(b)} = ${y}\\). Solution: \\((${x},\\ ${y})\\).` };
  }},

  "systems-elimination": { course: AA, exam: "applied", ch: 6, name: "Unit 6 · Solving systems by elimination", gen() {
    const x = R(-6, 6), y = R(-6, 6), easy = Math.random() < 0.5;
    let a, b, c, d, k;
    if (easy) { do { a = RNZ(-5, 5); b = RNZ(-5, 5); c = RNZ(-5, 5); } while (a + c === 0); d = -b; k = 1; }
    else { do { a = RNZ(-4, 4); b = RNZ(-3, 3); c = RNZ(-4, 4); k = pick([2, 3, -2, -3]); d = -k * b; } while (a * k + c === 0 || Math.abs(d) > 9); }
    const e1 = a * x + b * y, e2 = c * x + d * y;
    const eq = (p, q, r) => `${term(p, "x")} ${q < 0 ? "-" : "+"} ${term(Math.abs(q), "y")} = ${r}`;
    const sumX = k * a + c, sumR = k * e1 + e2;
    return { prompt: `Solve by elimination: \\(\\begin{cases} ${eq(a, b, e1)} \\\\ ${eq(c, d, e2)} \\end{cases}\\)`,
      fields: [{ label: "x =", answer: x }, { label: "y =", answer: y }],
      explain: `${k === 1 ? `The \\(y\\)-terms are opposites (${b}y and ${d}y), so add the equations` : `Multiply the first equation by ${k} so the \\(y\\)-terms are opposites (${k * b}y and ${d}y): \\(${eq(k * a, k * b, k * e1)}\\). Add the equations`}: \\(${term(sumX, "x")} = ${sumR}\\), so \\(x = ${x}\\). Substitute into the first equation: \\(${a}(${x}) + ${par(b)}y = ${e1}\\), so \\(${term(b, "y")} = ${e1 - a * x}\\) and \\(y = ${y}\\). Solution: \\((${x},\\ ${y})\\).` };
  }},

  "systems-special": { course: AA, exam: "applied", ch: 6, name: "Unit 6 · One, none, or infinitely many solutions", gen() {
    const OPT = ["One solution", "No solution", "Infinitely many solutions"], type = R(0, 2);
    const m = RNZ(-4, 4), b = R(-6, 6), e1 = `y = ${poly([m, b])}`;
    let e2, why;
    if (type === 0) { let m2; do { m2 = RNZ(-4, 4); } while (m2 === m); const b2 = R(-6, 6); e2 = `y = ${poly([m2, b2])}`; why = `The slopes are different (${m} and ${m2}), so the lines cross once: <strong>one solution</strong>.`; }
    else if (type === 1) { let b2; do { b2 = R(-6, 6); } while (b2 === b); const k = pick([2, 3, -2]); e2 = `${term(-k * m, "x")} ${k < 0 ? "-" : "+"} ${term(Math.abs(k), "y")} = ${k * b2}`; why = `Solve the second equation for \\(y\\): \\(y = ${poly([m, b2])}\\). Same slope (${m}) but a different y-intercept (${b} vs. ${b2}): the lines are parallel, so there is <strong>no solution</strong>.`; }
    else { const k = pick([2, 3, -2]); e2 = `${term(-k * m, "x")} ${k < 0 ? "-" : "+"} ${term(Math.abs(k), "y")} = ${k * b}`; why = `Solve the second equation for \\(y\\): \\(y = ${poly([m, b])}\\). It's the same line as the first, so there are <strong>infinitely many solutions</strong>.`; }
    return { prompt: `How many solutions does this system have? \\(\\begin{cases} ${e1} \\\\ ${e2} \\end{cases}\\)`,
      fields: [{ label: "The system has", answer: OPT[type], type: "choice", options: OPT }], explain: why };
  }},

  "systems-word": { course: AA, exam: "applied", ch: 6, name: "Unit 6 · Systems word problems", gen() {
    if (Math.random() < 0.5) {
      const p = R(6, 15), q = R(2, p - 2), A = R(10, 60), S = R(10, 80), T = A + S, M = p * A + q * S;
      return { prompt: `A school play sold ${T} tickets. Adult tickets cost $${p} and student tickets cost $${q}. Ticket sales totaled $${M}. How many of each kind were sold?`,
        fields: [{ label: "Adult tickets =", answer: A }, { label: "Student tickets =", answer: S }],
        explain: `Let \\(a\\) = adult and \\(s\\) = student tickets. \\(a + s = ${T}\\) and \\(${p}a + ${q}s = ${M}\\). Substitute \\(s = ${T} - a\\): \\(${p}a + ${q}(${T} - a) = ${M}\\), so \\(${p - q}a = ${M - q * T}\\) and \\(a = ${A}\\). Then \\(s = ${T} - ${A} = ${S}\\).` };
    }
    const big = R(5, 40), small = R(-10, big - 1), S = big + small, D = big - small;
    return { prompt: `The sum of two numbers is ${S} and their difference is ${D}. Find the two numbers.`,
      fields: [{ label: "Larger number =", answer: big }, { label: "Smaller number =", answer: small }],
      explain: `\\(x + y = ${S}\\) and \\(x - y = ${D}\\). Add the equations (elimination): \\(2x = ${S + D}\\), so \\(x = ${big}\\). Then \\(y = ${S} - ${big} = ${small}\\).` };
  }},

  /* =======================================================
     Calculus — Final Review
     (Larson, Calculus: 1.1–1.5, 2.1–2.6, 3.1–3.7,
      5.1 & 5.3–5.6 derivatives, 8.7 L'Hôpital's Rule)
     ======================================================= */

  /* ---------- Chapter 1: Limits ---------- */

  "limits-analytic": { course: CF, exam: "calc", ch: 1, name: "1.3 Evaluating limits analytically", gen() {
    const kind = pick(["sub", "factor", "factor", "cube", "rational", "trig", "trig"]);
    if (kind === "sub") {
      let a, b, c, d, e, t; do { a = RNZ(-3, 3); b = R(-6, 6); c = R(-9, 9); d = RNZ(-3, 3); e = R(-9, 9); t = R(-4, 4); } while (d * t + e === 0);
      const N = a * t * t + b * t + c, D = d * t + e;
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${t}} \\frac{${poly([a, b, c])}}{${poly([d, e])}}\\).`,
        fields: [{ label: "Limit =", answer: N / D, type: "limit" }],
        explain: `The denominator isn't 0 at \\(x = ${t}\\), so use direct substitution: \\(\\dfrac{${N}}{${D}} = ${tnum(N / D)}\\).` };
    }
    if (kind === "factor") {
      let a, b, c; do { a = R(-6, 6); b = R(-6, 6); c = R(-6, 6); } while (a === b || a === c || b === c);
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${a}} \\frac{${poly([1, -(a + b), a * b])}}{${poly([1, -(a + c), a * c])}}\\).`,
        fields: [{ label: "Limit =", answer: (a - b) / (a - c), type: "limit" }],
        explain: `Substitution gives \\(\\tfrac{0}{0}\\). Factor and cancel: \\(\\dfrac{(${xm(a)})(${xm(b)})}{(${xm(a)})(${xm(c)})} = \\dfrac{${xm(b)}}{${xm(c)}}\\). Now substitute: \\(\\dfrac{${a - b}}{${a - c}} = ${tnum((a - b) / (a - c))}\\).` };
    }
    if (kind === "cube") {
      const a = RNZ(-3, 3), c3 = a ** 3;
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${a}} \\frac{x^3 ${sgn(-c3)}}{${xm(a)}}\\).`,
        fields: [{ label: "Limit =", answer: 3 * a * a, type: "limit" }],
        explain: `Difference/sum of cubes: \\(x^3 ${sgn(-c3)} = (${xm(a)})(${poly([1, a, a * a])})\\). Cancel \\(${xm(a)}\\) and substitute: \\(${par(a)}^2 + ${par(a)}\\cdot${par(a)} + ${par(a)}^2 = ${3 * a * a}\\).` };
    }
    if (kind === "rational") {
      const q = R(1, 5), c = R(-5, 5), p = q * q - c;
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${c}} \\frac{\\sqrt{${poly([1, p])}} - ${q}}{${xm(c)}}\\).`,
        fields: [{ label: "Limit =", answer: 1 / (2 * q), type: "limit" }],
        explain: `Rationalize: multiply top and bottom by \\(\\sqrt{${poly([1, p])}} + ${q}\\). The numerator becomes \\((${poly([1, p])}) - ${q * q} = ${xm(c)}\\), which cancels. Left with \\(\\dfrac{1}{\\sqrt{${poly([1, p])}} + ${q}} \\to \\dfrac{1}{${q} + ${q}} = ${frac(1, 2 * q)}\\).` };
    }
    const k = R(2, 9), m = R(2, 9), t = pick(["sinx", "sinsin", "tan", "cos"]);
    if (t === "cos") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to 0} \\frac{1 - \\cos ${k}x}{x}\\).`,
      fields: [{ label: "Limit =", answer: 0, type: "limit" }],
      explain: `Use \\(\\displaystyle\\lim_{\\theta\\to0}\\frac{1-\\cos\\theta}{\\theta} = 0\\): \\(\\dfrac{1 - \\cos ${k}x}{x} = ${k}\\cdot\\dfrac{1 - \\cos ${k}x}{${k}x} \\to ${k}\\cdot 0 = 0\\).` };
    const top = t === "tan" ? `\\tan ${k}x` : `\\sin ${k}x`, bot = t === "sinsin" ? `\\sin ${m}x` : `${m}x`;
    return { prompt: `Find \\(\\displaystyle\\lim_{x \\to 0} \\frac{${top}}{${bot}}\\).`,
      fields: [{ label: "Limit =", answer: k / m, type: "limit" }],
      explain: `Use \\(\\displaystyle\\lim_{\\theta\\to0}\\frac{\\sin\\theta}{\\theta} = 1\\)${t === "tan" ? " (and \\(\\cos 0 = 1\\))" : ""}. Rewrite as \\(\\dfrac{${k}}{${m}}\\cdot\\dfrac{${top}}{${k}x}${t === "sinsin" ? `\\cdot\\dfrac{${m}x}{${bot}}` : ""} \\to \\dfrac{${k}}{${m}}\\cdot 1 = ${frac(k, m)}\\).` };
  }},

  continuity: { course: CF, exam: "calc", ch: 1, name: "1.4 Continuity & one-sided limits", gen() {
    const kind = pick(["param", "onesided", "type"]);
    if (kind === "param") {
      const p = RNZ(-3, 3), a = RNZ(-5, 5), b = R(-9, 9), k = RNZ(-4, 4), c = a * p + b - k * p * p;
      return { prompt: `Find the value of \\(k\\) that makes \\(f\\) continuous everywhere: \\[f(x) = \\begin{cases} ${poly([a, b])}, & x < ${p} \\\\ kx^2${c ? " " + sgn(c) : ""}, & x \\ge ${p} \\end{cases}\\]`,
        fields: [{ label: "k =", answer: k }],
        explain: `The two pieces must meet at \\(x = ${p}\\): \\(${a}(${p}) ${sgn(b)} = k(${p})^2${c ? " " + sgn(c) : ""}\\), so \\(${a * p + b} = ${p * p}k${c ? " " + sgn(c) : ""}\\) and \\(k = ${k}\\).` };
    }
    if (kind === "onesided") {
      const p = R(-3, 3), a = RNZ(-4, 4), b = R(-6, 6), c = RNZ(-2, 2), d = R(-6, 6);
      const L = a * p + b, Rr = c * p * p + d;
      return { prompt: `\\[f(x) = \\begin{cases} ${poly([a, b])}, & x < ${p} \\\\ ${poly([c, 0, d])}, & x \\ge ${p} \\end{cases}\\] Find the one-sided limits at \\(x = ${p}\\). Is \\(f\\) continuous at \\(x = ${p}\\)?`,
        fields: [{ label: `Limit from the left =`, answer: L }, { label: `Limit from the right =`, answer: Rr }, { label: "Continuous?", answer: L === Rr ? "Yes" : "No", type: "choice", options: ["Yes", "No"] }],
        explain: `Left: use \\(${poly([a, b])}\\) → \\(${L}\\). Right: use \\(${poly([c, 0, d])}\\) → \\(${Rr}\\). ${L === Rr ? `They match and equal \\(f(${p}) = ${Rr}\\), so \\(f\\) is continuous.` : "They are different, so the limit doesn't exist and \\(f\\) is not continuous (a jump)."}` };
    }
    let a, b, c; do { a = R(-5, 5); b = R(-5, 5); c = R(-5, 5); } while (a === b || a === c || b === c);
    const at = pick([a, c]), OPT = ["Removable", "Nonremovable (vertical asymptote)"];
    return { prompt: `\\(f(x) = \\dfrac{${poly([1, -(a + b), a * b])}}{${poly([1, -(a + c), a * c])}}\\). What kind of discontinuity does \\(f\\) have at \\(x = ${at}\\)?`,
      fields: [{ label: "Discontinuity", answer: at === a ? OPT[0] : OPT[1], type: "choice", options: OPT }],
      explain: `Factor: \\(\\dfrac{(${xm(a)})(${xm(b)})}{(${xm(a)})(${xm(c)})}\\). The factor \\(${xm(a)}\\) cancels, so \\(x = ${a}\\) is a <strong>removable</strong> discontinuity (a hole). The factor \\(${xm(c)}\\) stays in the denominator, so \\(x = ${c}\\) is <strong>nonremovable</strong> (a vertical asymptote).` };
  }},

  "infinite-limits": { course: CF, exam: "calc", ch: 1, name: "1.5 Infinite limits", gen() {
    let a, b; do { a = R(-5, 5); b = R(-6, 6); } while (a + b === 0);
    const n = pick([1, 1, 2, 3]), side = pick(["+", "-"]);
    const sNum = Math.sign(a + b), sDen = side === "+" ? 1 : (n % 2 ? -1 : 1), ans = sNum * sDen > 0 ? INF : -INF;
    const den = n === 1 ? xm(a) : `(${xm(a)})^{${n}}`;
    return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${a}^{${side}}} \\frac{${poly([1, b])}}{${den}}\\). (Type <b>inf</b> for \\(\\infty\\) or <b>-inf</b> for \\(-\\infty\\).)`,
      fields: [{ label: "Limit =", answer: ans, type: "limit" }],
      explain: `As \\(x \\to ${a}^{${side}}\\) the numerator approaches \\(${a + b}\\) (${sNum > 0 ? "positive" : "negative"}) and the denominator approaches 0 through ${sDen > 0 ? "positive" : "negative"} values${n % 2 === 0 ? " (an even power is never negative)" : ` (\\(x ${side === "+" ? ">" : "<"} ${a}\\))`}. ${sNum > 0 ? "Positive" : "Negative"} ÷ small ${sDen > 0 ? "positive" : "negative"} → \\(${ans > 0 ? "\\infty" : "-\\infty"}\\).` };
  }},

  /* ---------- Chapter 2: Differentiation ---------- */

  "tangent-line": { course: CF, exam: "calc", ch: 2, name: "2.1 Equation of the tangent line", gen() {
    const cubic = Math.random() < 0.4;
    const cs = cubic ? [RNZ(-2, 2), R(-3, 3), R(-5, 5), R(-9, 9)] : [RNZ(-4, 4), R(-8, 8), R(-9, 9)];
    const f = (x) => cs.reduce((s, c) => s * x + c, 0);
    const dcs = cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i)), df = (x) => dcs.reduce((s, c) => s * x + c, 0);
    const t = R(-3, 3), m = df(t), y0 = f(t), b = y0 - m * t;
    return { prompt: `Find the equation of the tangent line to \\(f(x) = ${poly(cs)}\\) at \\(x = ${t}\\). Write it as \\(y = mx + b\\).`,
      fields: [{ label: "m =", answer: m }, { label: "b =", answer: b }],
      explain: `Point: \\(f(${t}) = ${y0}\\). Slope: \\(f'(x) = ${poly(dcs)}\\), so \\(m = f'(${t}) = ${m}\\). Point-slope: \\(y - ${par(y0)} = ${m}(x - ${par(t)})\\), so \\(b = ${y0} - (${m})(${t}) = ${b}\\).` };
  }},

  "derivative-rules": { course: CF, exam: "calc", ch: 2, name: "2.2 Basic rules: powers, trig, velocity", gen() {
    const kind = pick(["powers", "powers", "trig", "velocity"]);
    if (kind === "powers") {
      const s = R(1, 2), t = s * s, a = RNZ(-4, 4), n = R(2, 4), b = RNZ(-8, 8), m = R(1, 2), c = RNZ(-6, 6);
      const ans = a * n * t ** (n - 1) - (b * m) / t ** (m + 1) + c / (2 * s);
      const tex = `${term(a, `x^{${n}}`)} ${b < 0 ? "-" : "+"} \\dfrac{${Math.abs(b)}}{x${m > 1 ? `^{${m}}` : ""}} ${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}\\sqrt{x}`;
      return { prompt: `Let \\(f(x) = ${tex}\\). Find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: ans }],
        explain: `Rewrite with exponents: \\(${term(a, `x^{${n}}`)} ${sgn(b)}x^{-${m}} ${sgn(c)}x^{1/2}\\). Power rule: \\(f'(x) = ${a * n}x^{${n - 1}} ${sgn(-b * m)}x^{-${m + 1}} ${c < 0 ? "-" : "+"} ${frac(Math.abs(c), 2)}x^{-1/2}\\). At \\(x = ${t}\\): \\(${a * n * t ** (n - 1)} ${sgn(-b * m)}\\cdot\\tfrac{1}{${t ** (m + 1)}} ${c < 0 ? "-" : "+"} ${frac(Math.abs(c), 2)}\\cdot\\tfrac{1}{${s}} = ${tnum(ans)}\\).` };
    }
    if (kind === "trig") {
      const a = RNZ(-6, 6), b = RNZ(-6, 6), i = R(0, 3), X = ["0", "\\tfrac{\\pi}{2}", "\\pi", "\\tfrac{3\\pi}{2}"][i];
      const S = [0, 1, 0, -1][i], C = [1, 0, -1, 0][i], ans = a * C - b * S;
      return { prompt: `Let \\(f(x) = ${term(a, "\\sin x")} ${b < 0 ? "-" : "+"} ${term(Math.abs(b), "\\cos x")}\\). Find \\(f'\\left(${X}\\right)\\).`,
        fields: [{ label: "f′ =", answer: ans }],
        explain: `\\(f'(x) = ${term(a, "\\cos x")} ${-b < 0 ? "-" : "+"} ${term(Math.abs(b), "\\sin x")}\\). At \\(x = ${X}\\): \\(\\cos = ${C}\\), \\(\\sin = ${S}\\), so \\(f' = ${a}(${C}) ${sgn(-b)}(${S}) = ${ans}\\).` };
    }
    const v0 = R(2, 12) * 8, s0 = R(0, 30) * 10, t1 = R(1, 5), v = -32 * t1 + v0;
    return { prompt: `A ball's height in feet is \\(s(t) = -16t^2 + ${v0}t${s0 ? ` + ${s0}` : ""}\\). Find its velocity at \\(t = ${t1}\\) seconds.`,
      fields: [{ label: "v (ft/s) =", answer: v }],
      explain: `Velocity is the derivative: \\(v(t) = s'(t) = -32t + ${v0}\\). So \\(v(${t1}) = -32(${t1}) + ${v0} = ${v}\\) ft/s${v < 0 ? " (negative means it's falling)" : ""}.` };
  }},

  "product-quotient": { course: CF, exam: "calc", ch: 2, name: "2.3 Product & quotient rules; higher derivatives", gen() {
    const kind = pick(["product", "quotient", "second"]);
    if (kind === "product") {
      const a = RNZ(-4, 4), b = R(-6, 6), c = RNZ(-3, 3), d = R(-6, 6), t = R(-3, 3);
      const ans = a * (c * t * t + d) + (a * t + b) * 2 * c * t;
      return { prompt: `Let \\(f(x) = (${poly([a, b])})(${poly([c, 0, d])})\\). Use the product rule to find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: ans }],
        explain: `\\(f' = u'v + uv'\\) with \\(u = ${poly([a, b])}\\), \\(v = ${poly([c, 0, d])}\\): \\(f'(x) = ${a}(${poly([c, 0, d])}) + (${poly([a, b])})(${poly([2 * c, 0])})\\). At \\(x = ${t}\\): \\(${a}(${c * t * t + d}) + (${a * t + b})(${2 * c * t}) = ${ans}\\).` };
    }
    if (kind === "quotient") {
      let a, b, c, d, t; do { a = RNZ(-5, 5); b = R(-9, 9); c = RNZ(-4, 4); d = R(-9, 9); t = R(-3, 3); } while (c * t + d === 0 || a * d - b * c === 0);
      const D = c * t + d, ans = (a * d - b * c) / (D * D);
      return { prompt: `Let \\(f(x) = \\dfrac{${poly([a, b])}}{${poly([c, d])}}\\). Use the quotient rule to find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: ans }],
        explain: `\\(f'(x) = \\dfrac{${a}(${poly([c, d])}) - (${poly([a, b])})(${c})}{(${poly([c, d])})^2} = \\dfrac{${a * d - b * c}}{(${poly([c, d])})^2}\\). At \\(x = ${t}\\): \\(\\dfrac{${a * d - b * c}}{${D}^2} = ${tnum(ans)}\\).` };
    }
    const cs = [RNZ(-3, 3), R(-5, 5), R(-6, 6), R(-9, 9), R(-9, 9)], t = R(-2, 2);
    const d2 = [12 * cs[0], 6 * cs[1], 2 * cs[2]], ans = d2[0] * t * t + d2[1] * t + d2[2];
    return { prompt: `Let \\(f(x) = ${poly(cs)}\\). Find \\(f''(${t})\\).`,
      fields: [{ label: `f''(${t}) =`, answer: ans }],
      explain: `\\(f'(x) = ${poly([4 * cs[0], 3 * cs[1], 2 * cs[2], cs[3]])}\\), so \\(f''(x) = ${poly(d2)}\\) and \\(f''(${t}) = ${ans}\\).` };
  }},

  "chain-rule": { course: CF, exam: "calc", ch: 2, name: "2.4 The chain rule", gen() {
    const kind = pick(["power", "sqrt", "trig", "table"]);
    if (kind === "power") {
      let a, b, t, n; do { a = RNZ(-3, 3); b = R(-5, 5); t = R(-2, 2); n = R(2, 5); } while (Math.abs(a * t + b) > 3);
      const u = a * t + b, ans = n * u ** (n - 1) * a;
      return { prompt: `Let \\(f(x) = (${poly([a, b])})^{${n}}\\). Find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: ans }],
        explain: `Chain rule: \\(f'(x) = ${n}(${poly([a, b])})^{${n - 1}}\\cdot ${par(a)}\\). At \\(x = ${t}\\): \\(${n}(${u})^{${n - 1}}(${a}) = ${ans}\\).` };
    }
    if (kind === "sqrt") {
      const [p, q, r] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), t = pick([p, -p, q, -q]), c = r * r - t * t;
      return { prompt: `Let \\(f(x) = \\sqrt{x^2 + ${c}}\\). Find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: t / r }],
        explain: `\\(f(x) = (x^2 + ${c})^{1/2}\\), so \\(f'(x) = \\tfrac{1}{2}(x^2 + ${c})^{-1/2}\\cdot 2x = \\dfrac{x}{\\sqrt{x^2 + ${c}}}\\). At \\(x = ${t}\\): \\(\\dfrac{${t}}{\\sqrt{${r * r}}} = ${frac(t, r)}\\).` };
    }
    if (kind === "trig") {
      const k = R(2, 6), a = RNZ(-4, 4);
      return { prompt: `Let \\(f(x) = ${term(a, `\\sin(${k}x)`)}\\). Find \\(f'\\left(\\tfrac{\\pi}{${k}}\\right)\\).`,
        fields: [{ label: "f′ =", answer: -a * k }],
        explain: `\\(f'(x) = ${a}\\cos(${k}x)\\cdot ${k} = ${a * k}\\cos(${k}x)\\). At \\(x = \\tfrac{\\pi}{${k}}\\): \\(${a * k}\\cos(\\pi) = ${a * k}(-1) = ${-a * k}\\).` };
    }
    const x0 = R(-3, 3), g0 = R(-5, 5), gp = RNZ(-5, 5), fp = RNZ(-6, 6), fdecoy = RNZ(-6, 6), gdecoy = R(-6, 6);
    return { prompt: `Let \\(h(x) = f(g(x))\\). You know \\(g(${x0}) = ${g0}\\), \\(g'(${x0}) = ${gp}\\), \\(f'(${g0}) = ${fp}\\), \\(f'(${x0}) = ${fdecoy}\\) and \\(f(${g0}) = ${gdecoy}\\). Find \\(h'(${x0})\\).`,
      fields: [{ label: `h'(${x0}) =`, answer: fp * gp }],
      explain: `Chain rule: \\(h'(x) = f'(g(x))\\cdot g'(x)\\). So \\(h'(${x0}) = f'(g(${x0}))\\cdot g'(${x0}) = f'(${g0})\\cdot ${par(gp)} = ${fp}\\cdot${par(gp)} = ${fp * gp}\\). (The values \\(f'(${x0})\\) and \\(f(${g0})\\) aren't needed.)` };
  }},

  implicit: { course: CF, exam: "calc", ch: 2, name: "2.5 Implicit differentiation", gen() {
    let a, x0, y0; do { a = R(-3, 3); x0 = RNZ(-4, 4); y0 = RNZ(-4, 4); } while (a * x0 + 2 * y0 === 0);
    const c = x0 * x0 + a * x0 * y0 + y0 * y0, num = -(2 * x0 + a * y0), den = a * x0 + 2 * y0;
    const eq = a === 0 ? `x^2 + y^2 = ${c}` : `x^2 ${a < 0 ? "-" : "+"} ${term(Math.abs(a), "xy")} + y^2 = ${c}`;
    return { prompt: `Find \\(\\dfrac{dy}{dx}\\) for \\(${eq}\\) at the point \\((${x0},\\ ${y0})\\).`,
      fields: [{ label: "dy/dx =", answer: num / den }],
      explain: `Differentiate both sides with respect to \\(x\\): \\(2x${a ? ` ${a < 0 ? "-" : "+"} ${Math.abs(a) === 1 ? "" : Math.abs(a)}\\left(y + x\\dfrac{dy}{dx}\\right)` : ""} + 2y\\dfrac{dy}{dx} = 0\\). Solve: \\(\\dfrac{dy}{dx} = -\\dfrac{2x ${a ? `${a < 0 ? "-" : "+"} ${term(Math.abs(a), "y")}` : ""}}{${a ? `${term(a, "x")} + ` : ""}2y}\\). At \\((${x0},\\ ${y0})\\): \\(\\dfrac{${num}}{${den}} = ${tnum(num / den)}\\).` };
  }},

  "related-rates": { course: CF, exam: "calc", ch: 2, name: "2.6 Related rates", gen() {
    const kind = pick(["circle", "sphere", "ladder", "square"]);
    if (kind === "circle") {
      const r = R(2, 20), dr = R(1, 6);
      return { prompt: `A circular ripple's radius grows at ${dr} cm/s. How fast is the area increasing when the radius is ${r} cm? Give the answer as a multiple of \\(\\pi\\).`,
        fields: [{ label: "dA/dt = ___ π  (enter the number)", answer: 2 * r * dr }],
        explain: `\\(A = \\pi r^2\\), so \\(\\dfrac{dA}{dt} = 2\\pi r\\dfrac{dr}{dt} = 2\\pi(${r})(${dr}) = ${2 * r * dr}\\pi\\) cm²/s.` };
    }
    if (kind === "sphere") {
      const r = R(1, 6), k = R(1, 12) * 4;
      return { prompt: `Air is pumped into a spherical balloon at \\(${k}\\pi\\) cubic inches per second. How fast is the radius increasing when the radius is ${r} inches?`,
        fields: [{ label: "dr/dt (in/s) =", answer: k / (4 * r * r) }],
        explain: `\\(V = \\tfrac{4}{3}\\pi r^3\\), so \\(\\dfrac{dV}{dt} = 4\\pi r^2\\dfrac{dr}{dt}\\). Then \\(${k}\\pi = 4\\pi(${r})^2\\dfrac{dr}{dt}\\), so \\(\\dfrac{dr}{dt} = \\dfrac{${k}}{${4 * r * r}} = ${frac(k, 4 * r * r)}\\) in/s.` };
    }
    if (kind === "ladder") {
      const [p, q, L] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20]]), [x, y] = pick([[p, q], [q, p]]), v = R(1, 4);
      return { prompt: `A ${L}-foot ladder leans against a wall. The bottom slides away from the wall at ${v} ft/s. How fast is the top sliding down the wall when the bottom is ${x} ft from the wall? (Enter \\(dy/dt\\), which is negative.)`,
        fields: [{ label: "dy/dt (ft/s) =", answer: -x * v / y }],
        explain: `\\(x^2 + y^2 = ${L * L}\\). When \\(x = ${x}\\), \\(y = ${y}\\). Differentiate: \\(2x\\dfrac{dx}{dt} + 2y\\dfrac{dy}{dt} = 0\\), so \\(\\dfrac{dy}{dt} = -\\dfrac{x}{y}\\dfrac{dx}{dt} = -\\dfrac{${x}}{${y}}(${v}) = ${tnum(-x * v / y)}\\) ft/s.` };
    }
    const s = R(2, 15), ds = R(1, 5);
    return { prompt: `Each side of a square grows at ${ds} in/min. How fast is the area growing when each side is ${s} inches?`,
      fields: [{ label: "dA/dt (in²/min) =", answer: 2 * s * ds }],
      explain: `\\(A = s^2\\), so \\(\\dfrac{dA}{dt} = 2s\\dfrac{ds}{dt} = 2(${s})(${ds}) = ${2 * s * ds}\\) in²/min.` };
  }},

  /* ---------- Chapter 3: Applications of Differentiation ---------- */

  "extrema-interval": { course: CF, exam: "calc", ch: 3, name: "3.1 Extrema on a closed interval", gen() {
    let p, q; do { p = R(-3, 3); q = R(-3, 3); } while (p === q || (p + q) % 2 !== 0);
    const k = pick([1, -1]), c = R(-6, 6);
    const cs = [k, -k * 3 * (p + q) / 2, k * 3 * p * q, c], f = (x) => cs.reduce((s, v) => s * x + v, 0);
    const lo = Math.min(p, q) - R(0, 2), hi = Math.max(p, q) + R(0, 2);
    const pts = [...new Set([lo, p, q, hi])].sort((x, y) => x - y), vals = pts.map(f);
    const mx = Math.max(...vals), mn = Math.min(...vals);
    if (Math.random() < 0.4) return { prompt: `Find the critical numbers of \\(f(x) = ${poly(cs)}\\). Enter them in either order.`,
      fields: [{ label: "x =", answer: p, group: "c" }, { label: "x =", answer: q, group: "c" }],
      explain: `\\(f'(x) = ${poly([3 * k, -3 * k * (p + q), 3 * k * p * q])} = ${3 * k}(${xm(p)})(${xm(q)})\\). Set it equal to 0: \\(x = ${p}\\) or \\(x = ${q}\\).` };
    return { prompt: `Find the absolute maximum and minimum values of \\(f(x) = ${poly(cs)}\\) on \\([${lo},\\ ${hi}]\\).`,
      fields: [{ label: "Absolute max value =", answer: mx }, { label: "Absolute min value =", answer: mn }],
      explain: `\\(f'(x) = ${3 * k}(${xm(p)})(${xm(q)})\\), so the critical numbers are ${p} and ${q}. Evaluate at the critical numbers and the endpoints: ${pts.map((x, i) => `\\(f(${x}) = ${vals[i]}\\)`).join(", ")}. Largest: ${mx}. Smallest: ${mn}.` };
  }},

  mvt: { course: CF, exam: "calc", ch: 3, name: "3.2 Rolle's Theorem & the Mean Value Theorem", gen() {
    const kind = pick(["quad", "quad", "recip", "sqrt"]);
    if (kind === "quad") {
      const A = RNZ(-3, 3), B = R(-6, 6), C = R(-9, 9), a = R(-4, 2), b = a + R(1, 5);
      return { prompt: `Find the value of \\(c\\) guaranteed by the Mean Value Theorem for \\(f(x) = ${poly([A, B, C])}\\) on \\([${a},\\ ${b}]\\).`,
        fields: [{ label: "c =", answer: (a + b) / 2 }],
        explain: `Average rate of change: \\(\\dfrac{f(${b}) - f(${a})}{${b} - ${par(a)}} = ${A * (a + b) + B}\\). Set \\(f'(c) = ${2 * A}c ${sgn(B)} = ${A * (a + b) + B}\\), so \\(c = ${tnum((a + b) / 2)}\\). (For a quadratic, \\(c\\) is always the midpoint.)` };
    }
    if (kind === "recip") {
      const [a, b] = pick([[1, 4], [1, 9], [4, 9], [2, 8], [1, 16], [4, 16], [3, 12], [9, 16]]), k = RNZ(-6, 6);
      return { prompt: `Find the value of \\(c\\) guaranteed by the Mean Value Theorem for \\(f(x) = \\dfrac{${k}}{x}\\) on \\([${a},\\ ${b}]\\).`,
        fields: [{ label: "c =", answer: Math.sqrt(a * b) }],
        explain: `Average rate: \\(\\dfrac{\\frac{${k}}{${b}} - \\frac{${k}}{${a}}}{${b - a}} = -\\dfrac{${k}}{${a * b}}\\). And \\(f'(c) = -\\dfrac{${k}}{c^2}\\). So \\(c^2 = ${a * b}\\) and \\(c = ${Math.sqrt(a * b)}\\) (in the interval).` };
    }
    const [sa, sb] = pick([[0, 2], [1, 3], [0, 4], [1, 5], [2, 4], [1, 2], [0, 1]]), a = sa * sa, b = sb * sb, c = ((sa + sb) / 2) ** 2;
    return { prompt: `Find the value of \\(c\\) guaranteed by the Mean Value Theorem for \\(f(x) = \\sqrt{x}\\) on \\([${a},\\ ${b}]\\).`,
      fields: [{ label: "c =", answer: c }],
      explain: `Average rate: \\(\\dfrac{${sb} - ${sa}}{${b} - ${a}} = ${frac(sb - sa, b - a)}\\). Set \\(f'(c) = \\dfrac{1}{2\\sqrt{c}} = ${frac(sb - sa, b - a)}\\), so \\(\\sqrt{c} = ${tnum((sa + sb) / 2)}\\) and \\(c = ${tnum(c)}\\).` };
  }},

  "increasing-decreasing": { course: CF, exam: "calc", ch: 3, name: "3.3 Increasing/decreasing & First Derivative Test", gen() {
    let p, q; do { p = R(-4, 3); q = R(-3, 4); } while (p >= q || (p + q) % 2 !== 0);
    const k = pick([1, -1, 2]), c = R(-6, 6), cs = [k, -k * 3 * (p + q) / 2, k * 3 * p * q, c];
    const up = [[-INF, false, p, false], [q, false, INF, false]], down = [[p, false, q, false]];
    const askInc = Math.random() < 0.5, maxAt = k > 0 ? p : q, minAt = k > 0 ? q : p;
    return { prompt: `For \\(f(x) = ${poly(cs)}\\), find the open interval(s) where \\(f\\) is ${askInc ? "increasing" : "decreasing"}, and the \\(x\\)-value of the relative ${askInc ? "maximum" : "minimum"}.`,
      fields: [{ label: askInc ? "Increasing on" : "Decreasing on", answer: (askInc === k > 0) ? up : down, type: "interval" },
               { label: `Relative ${askInc ? "max" : "min"} at x =`, answer: askInc ? maxAt : minAt }],
      explain: `\\(f'(x) = ${3 * k}(${xm(p)})(${xm(q)})\\), so the critical numbers are ${p} and ${q}. Test the sign of \\(f'\\): it is ${k > 0 ? "positive" : "negative"} on \\((-\\infty, ${p})\\), ${k > 0 ? "negative" : "positive"} on \\((${p}, ${q})\\), and ${k > 0 ? "positive" : "negative"} on \\((${q}, \\infty)\\). Increasing where \\(f' > 0\\), decreasing where \\(f' < 0\\). \\(f'\\) changes from + to − at \\(x = ${maxAt}\\) (relative max) and from − to + at \\(x = ${minAt}\\) (relative min).` };
  }},

  concavity: { course: CF, exam: "calc", ch: 3, name: "3.4 Concavity & the Second Derivative Test", gen() {
    const kind = pick(["cubic", "quartic", "test"]);
    if (kind === "cubic") {
      const a = pick([1, -1, 2, -2]), m = R(-4, 4), b = -3 * a * m, c = R(-9, 9), d = R(-9, 9);
      const upIv = a > 0 ? [[m, false, INF, false]] : [[-INF, false, m, false]];
      return { prompt: `For \\(f(x) = ${poly([a, b, c, d])}\\), find the \\(x\\)-coordinate of the point of inflection and the interval where \\(f\\) is concave up.`,
        fields: [{ label: "Inflection at x =", answer: m }, { label: "Concave up on", answer: upIv, type: "interval" }],
        explain: `\\(f'(x) = ${poly([3 * a, 2 * b, c])}\\), \\(f''(x) = ${poly([6 * a, 2 * b])} = ${6 * a}(${xm(m)})\\). \\(f'' = 0\\) at \\(x = ${m}\\) and changes sign there. \\(f'' > 0\\) when \\(x ${a > 0 ? ">" : "<"} ${m}\\), so concave up on \\(${tiv(upIv)}\\).` };
    }
    if (kind === "quartic") {
      const s = R(1, 3), c = R(-9, 9), cs = [1, 0, -6 * s * s, 0, c];
      return { prompt: `For \\(f(x) = ${poly(cs)}\\), find both inflection \\(x\\)-values (either order) and the interval where \\(f\\) is concave down.`,
        fields: [{ label: "x =", answer: -s, group: "i" }, { label: "x =", answer: s, group: "i" }, { label: "Concave down on", answer: [[-s, false, s, false]], type: "interval" }],
        explain: `\\(f''(x) = 12x^2 - ${12 * s * s} = 12(x^2 - ${s * s})\\), which is 0 at \\(x = \\pm ${s}\\) and negative between them. Concave down on \\((${-s}, ${s})\\).` };
    }
    let p, q; do { p = R(-4, 3); q = R(-3, 4); } while (p >= q || (p + q) % 2 !== 0);
    const k = pick([1, -1]), cs = [k, -k * 3 * (p + q) / 2, k * 3 * p * q, R(-6, 6)], at = pick([p, q]);
    const f2 = 6 * k * at - 3 * k * (p + q), OPT = ["Relative maximum", "Relative minimum"];
    return { prompt: `\\(x = ${at}\\) is a critical number of \\(f(x) = ${poly(cs)}\\). Find \\(f''(${at})\\) and use the Second Derivative Test.`,
      fields: [{ label: `f''(${at}) =`, answer: f2 }, { label: `At x = ${at}, f has a`, answer: f2 < 0 ? OPT[0] : OPT[1], type: "choice", options: OPT }],
      explain: `\\(f''(x) = ${poly([6 * k, -3 * k * (p + q)])}\\), so \\(f''(${at}) = ${f2}\\). ${f2 < 0 ? "Negative means concave down, so it's a <strong>relative maximum</strong>." : "Positive means concave up, so it's a <strong>relative minimum</strong>."}` };
  }},

  "limits-infinity": { course: CF, exam: "calc", ch: 3, name: "3.5 Limits at infinity", gen() {
    const toward = pick(["\\infty", "-\\infty"]), neg = toward === "-\\infty";
    if (Math.random() < 0.25) {
      const s = R(1, 4), c = R(1, 9), p = RNZ(-5, 5), q = R(-9, 9), ans = (neg ? -s : s) / p;
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${toward}} \\frac{\\sqrt{${s * s}x^2 + ${c}}}{${poly([p, q])}}\\).`,
        fields: [{ label: "Limit =", answer: ans, type: "limit" }],
        explain: `Divide top and bottom by \\(|x| = \\sqrt{x^2}\\)${neg ? ", and for \\(x < 0\\), \\(|x| = -x\\)" : ""}. The top approaches \\(\\sqrt{${s * s}} = ${s}\\) and the bottom approaches \\(${neg ? -p : p}\\). Limit: \\(${tnum(ans)}\\).` };
    }
    const n = R(1, 3), m = R(1, 3), a = RNZ(-6, 6), b = RNZ(-6, 6);
    const top = [a, ...Array.from({ length: n }, () => R(-9, 9))], bot = [b, ...Array.from({ length: m }, () => R(-9, 9))];
    let ans, why;
    if (n < m) { ans = 0; why = "The degree of the numerator is smaller, so the limit is 0."; }
    else if (n === m) { ans = a / b; why = `The degrees are equal, so the limit is the ratio of the leading coefficients: \\(${frac(a, b)}\\).`; }
    else { const sg = Math.sign(a / b) * (neg && (n - m) % 2 ? -1 : 1); ans = sg > 0 ? INF : -INF; why = `The numerator's degree is bigger, so the quotient behaves like \\(${cf(a / b)}x${n - m > 1 ? `^{${n - m}}` : ""}\\), which goes to \\(${sg > 0 ? "\\infty" : "-\\infty"}\\).`; }
    return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${toward}} \\frac{${poly(top)}}{${poly(bot)}}\\). (Type <b>inf</b> or <b>-inf</b> if needed.)`,
      fields: [{ label: "Limit =", answer: ans, type: "limit" }], explain: why };
  }},

  "curve-asymptotes": { course: CF, exam: "calc", ch: 3, name: "3.6 Asymptotes & holes (curve sketching)", gen() {
    return TOPICS["rational-functions"].gen();
  }},

  optimization: { course: CF, exam: "calc", ch: 3, name: "3.7 Optimization", gen() {
    const kind = pick(["river", "box", "sum", "product"]);
    if (kind === "river") {
      const F = R(10, 60) * 4;
      return { prompt: `A farmer has ${F} m of fence to enclose a rectangle along a straight river (no fence along the river). What width \\(x\\) (the two sides perpendicular to the river) maximizes the area, and what is the maximum area?`,
        fields: [{ label: "x (m) =", answer: F / 4 }, { label: "Max area (m²) =", answer: F * F / 8 }],
        explain: `Length along the river is \\(${F} - 2x\\), so \\(A = x(${F} - 2x) = ${F}x - 2x^2\\). \\(A' = ${F} - 4x = 0\\) gives \\(x = ${F / 4}\\) (\\(A'' = -4 < 0\\), so it's a max). Area \\(= ${F / 4}\\cdot ${F / 2} = ${F * F / 8}\\).` };
    }
    if (kind === "box") {
      const k = R(1, 5), s = 6 * k;
      return { prompt: `An open box is made from a ${s}-inch square sheet by cutting equal squares of side \\(x\\) from each corner and folding up the sides. What \\(x\\) gives the largest volume, and what is that volume?`,
        fields: [{ label: "x (in) =", answer: k }, { label: "Max volume (in³) =", answer: 16 * k ** 3 }],
        explain: `\\(V = x(${s} - 2x)^2\\). \\(V' = (${s} - 2x)^2 - 4x(${s} - 2x) = (${s} - 2x)(${s} - 6x)\\). On \\(0 < x < ${s / 2}\\), \\(V' = 0\\) at \\(x = ${k}\\). \\(V = ${k}(${s - 2 * k})^2 = ${16 * k ** 3}\\).` };
    }
    if (kind === "sum") {
      const n = R(2, 15), P = n * n;
      return { prompt: `Two positive numbers have a product of ${P}. What is the smallest possible value of their sum?`,
        fields: [{ label: "Minimum sum =", answer: 2 * n }],
        explain: `\\(S = x + \\dfrac{${P}}{x}\\). \\(S' = 1 - \\dfrac{${P}}{x^2} = 0\\) gives \\(x = ${n}\\) (\\(S'' > 0\\), a minimum). Both numbers are ${n}, so the sum is ${2 * n}.` };
    }
    const S = R(3, 30) * 2;
    return { prompt: `Two numbers add up to ${S}. What is the largest possible value of their product?`,
      fields: [{ label: "Maximum product =", answer: S * S / 4 }],
      explain: `\\(P = x(${S} - x) = ${S}x - x^2\\). \\(P' = ${S} - 2x = 0\\) gives \\(x = ${S / 2}\\). Product: \\(${S / 2}\\cdot${S / 2} = ${S * S / 4}\\).` };
  }},

  "newtons-method": { course: CF, name: "3.8 Newton's Method (not on the final)", gen() {   // no exam/ch: left out of the mock final and Review Mix
    if (Math.random() < 0.5) {
      let a; do { a = R(2, 60); } while (Number.isInteger(Math.sqrt(a)));
      const x1 = Math.round(Math.sqrt(a)), x2 = (x1 * x1 + a) / (2 * x1);
      return { prompt: `Use one step of Newton's Method on \\(f(x) = x^2 - ${a}\\) starting at \\(x_1 = ${x1}\\). Find \\(x_2\\). (Fraction, or decimal to 4 places.)`,
        fields: [{ label: "x₂ =", answer: x2, tol: 0.0006 }],
        explain: `\\(x_2 = x_1 - \\dfrac{f(x_1)}{f'(x_1)} = ${x1} - \\dfrac{${x1 * x1 - a}}{${2 * x1}} = ${tnum(x2)} \\approx ${x2.toFixed(4)}\\).` };
    }
    let p, q, x1, d; do { p = R(-5, 5); q = R(-9, 9); x1 = RNZ(-3, 3); d = 3 * x1 * x1 + p; } while (d === 0);
    const fx = x1 ** 3 + p * x1 + q, x2 = x1 - fx / d;
    return { prompt: `Use one step of Newton's Method on \\(f(x) = ${poly([1, 0, p, q])}\\) starting at \\(x_1 = ${x1}\\). Find \\(x_2\\). (Fraction, or decimal to 4 places.)`,
      fields: [{ label: "x₂ =", answer: x2, tol: 0.0006 }],
      explain: `\\(f(${x1}) = ${fx}\\) and \\(f'(x) = ${poly([3, 0, p])}\\), so \\(f'(${x1}) = ${d}\\). \\(x_2 = ${x1} - \\dfrac{${fx}}{${d}} = ${tnum(x2)} \\approx ${x2.toFixed(4)}\\).` };
  }},

  /* ---------- Chapter 5 (derivatives) and 8.7 ---------- */

  "ln-derivatives": { course: CF, exam: "calc", ch: 5, name: "5.1 Derivatives of ln x", gen() {
    const kind = pick(["linear", "quad", "props", "props"]);
    if (kind === "linear") {
      let a, b, t; do { a = RNZ(-6, 6); b = R(-9, 9); t = R(-3, 4); } while (a * t + b <= 0);
      return { prompt: `Let \\(f(x) = \\ln(${poly([a, b])})\\). Find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: a / (a * t + b) }],
        explain: `\\(\\dfrac{d}{dx}\\ln u = \\dfrac{u'}{u}\\): \\(f'(x) = \\dfrac{${a}}{${poly([a, b])}}\\). At \\(x = ${t}\\): \\(\\dfrac{${a}}{${a * t + b}} = ${frac(a, a * t + b)}\\).` };
    }
    if (kind === "quad") {
      const c = R(1, 12), t = R(-4, 4);
      return { prompt: `Let \\(f(x) = \\ln(x^2 + ${c})\\). Find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: 2 * t / (t * t + c) }],
        explain: `\\(f'(x) = \\dfrac{2x}{x^2 + ${c}}\\). At \\(x = ${t}\\): \\(\\dfrac{${2 * t}}{${t * t + c}} = ${frac(2 * t, t * t + c)}\\).` };
    }
    let a, b, c, t; do { a = R(-4, 6); b = R(-4, 6); c = R(-4, 6); t = R(0, 4); } while (a === b || c === a || c === b || t + a <= 0 || t + b <= 0 || t + c <= 0);
    const ans = 1 / (t + a) + 1 / (t + b) - 1 / (t + c);
    const f = (p) => (p === 0 ? "x" : `x ${sgn(p)}`);
    return { prompt: `Let \\(f(x) = \\ln\\left[\\dfrac{(${f(a)})(${f(b)})}{${f(c)}}\\right]\\). Find \\(f'(${t})\\). (Hint: expand with log properties first.)`,
      fields: [{ label: `f'(${t}) =`, answer: ans }],
      explain: `Expand: \\(f(x) = \\ln(${f(a)}) + \\ln(${f(b)}) - \\ln(${f(c)})\\). So \\(f'(x) = \\dfrac{1}{${f(a)}} + \\dfrac{1}{${f(b)}} - \\dfrac{1}{${f(c)}}\\). At \\(x = ${t}\\): \\(\\tfrac{1}{${t + a}} + \\tfrac{1}{${t + b}} - \\tfrac{1}{${t + c}} = ${tnum(ans)}\\).` };
  }},

  "inverse-derivative": { course: CF, exam: "calc", ch: 5, name: "5.3 Derivative of an inverse function", gen() {
    const k = R(1, 6), c = R(-9, 9), b = R(-2, 2), n = pick([3, 3, 5]);
    const a = b ** n + k * b + c, fp = n * b ** (n - 1) + k;
    return { prompt: `Let \\(f(x) = x^{${n}} + ${term(k, "x")}${c ? " " + sgn(c) : ""}\\). Find \\(\\left(f^{-1}\\right)'(${a})\\).`,
      fields: [{ label: `(f⁻¹)'(${a}) =`, answer: 1 / fp }],
      explain: `First find \\(b\\) with \\(f(b) = ${a}\\): \\(b = ${b}\\). Then \\(\\left(f^{-1}\\right)'(${a}) = \\dfrac{1}{f'(${b})}\\). Since \\(f'(x) = ${n}x^{${n - 1}} + ${k}\\), \\(f'(${b}) = ${fp}\\), so the answer is \\(${frac(1, fp)}\\).` };
  }},

  "exp-derivatives": { course: CF, exam: "calc", ch: 5, name: "5.4 Derivatives of exponential functions", gen() {
    const kind = pick(["product", "chain", "quotient", "tangent"]);
    const k = RNZ(-5, 5), ek = k === 1 ? "e^{x}" : k === -1 ? "e^{-x}" : `e^{${k}x}`;
    if (kind === "product") {
      const a = RNZ(-6, 6), b = R(-6, 6);
      return { prompt: `Let \\(f(x) = (${poly([a, b])})${ek}\\). Find \\(f'(0)\\).`,
        fields: [{ label: "f'(0) =", answer: a + b * k }],
        explain: `Product rule: \\(f'(x) = ${a}${ek} + (${poly([a, b])})\\cdot ${k}${ek}\\). At 0, \\(e^0 = 1\\): \\(${a} + (${b})(${k}) = ${a + b * k}\\).` };
    }
    if (kind === "chain") {
      const a = RNZ(-4, 4), t = R(-1, 1), u = a * t * t + k * t;
      return { prompt: `Let \\(f(x) = e^{${poly([a, k, 0])}}\\). Find \\(f'(${t})\\)${u !== 0 ? " as a multiple of \\(e^{" + u + "}\\)" : ""}.`,
        fields: [{ label: u !== 0 ? `f'(${t}) = ___ · e^${u}  (enter the number)` : `f'(${t}) =`, answer: 2 * a * t + k }],
        explain: `\\(f'(x) = e^{${poly([a, k, 0])}}\\cdot(${poly([2 * a, k])})\\). At \\(x = ${t}\\): \\(e^{${u}}\\cdot(${2 * a * t + k})\\)${u === 0 ? ` \\(= ${2 * a * t + k}\\)` : ""}.` };
    }
    if (kind === "quotient") {
      const c = RNZ(-5, 5);
      return { prompt: `Let \\(f(x) = \\dfrac{${ek}}{${xm(-c)}}\\). Find \\(f'(0)\\).`,
        fields: [{ label: "f'(0) =", answer: (k * c - 1) / (c * c) }],
        explain: `Quotient rule: \\(f'(x) = \\dfrac{${k}${ek}(${xm(-c)}) - ${ek}}{(${xm(-c)})^2}\\). At 0: \\(\\dfrac{${k}(${c}) - 1}{${c * c}} = ${frac(k * c - 1, c * c)}\\).` };
    }
    const b = R(-5, 5);
    return { prompt: `Find the tangent line to \\(y = ${ek}${b ? " " + sgn(b) : ""}\\) at \\(x = 0\\), written as \\(y = mx + b\\).`,
      fields: [{ label: "m =", answer: k }, { label: "b =", answer: 1 + b }],
      explain: `\\(y' = ${k}${ek}\\), so \\(m = ${k}e^0 = ${k}\\). The point is \\((0,\\ ${1 + b})\\), so \\(b = ${1 + b}\\).` };
  }},

  "other-bases": { course: CF, exam: "calc", ch: 5, name: "5.5 Bases other than e; logarithmic differentiation", gen() {
    const kind = pick(["exp", "log", "logdiff"]);
    if (kind === "exp") {
      let a, k, t; do { a = pick([2, 3, 5, 10]); k = RNZ(-3, 3); t = R(-1, 2); } while (a ** Math.abs(k * t) > 100);
      const M = k * a ** (k * t);
      return { prompt: `Let \\(f(x) = ${a}^{${k === 1 ? "" : k === -1 ? "-" : k}x}\\). Then \\(f'(${t}) = M\\ln ${a}\\). Find \\(M\\).`,
        fields: [{ label: "M =", answer: M }],
        explain: `\\(\\dfrac{d}{dx}a^{u} = a^{u}\\ln a\\cdot u'\\): \\(f'(x) = ${a}^{${k}x}\\ln ${a}\\cdot ${par(k)}\\). At \\(x = ${t}\\): \\(${a}^{${k * t}}\\cdot ${par(k)} = ${tnum(M)}\\), times \\(\\ln ${a}\\).` };
    }
    if (kind === "log") {
      let a, k, b, t; do { a = pick([2, 3, 5, 10]); k = RNZ(-4, 4); b = R(-6, 9); t = R(-2, 3); } while (k * t + b <= 0);
      return { prompt: `Let \\(f(x) = \\log_{${a}}(${poly([k, b])})\\). Then \\(f'(${t}) = \\dfrac{M}{\\ln ${a}}\\). Find \\(M\\).`,
        fields: [{ label: "M =", answer: k / (k * t + b) }],
        explain: `\\(\\dfrac{d}{dx}\\log_a u = \\dfrac{u'}{u\\ln a}\\): \\(f'(x) = \\dfrac{${k}}{(${poly([k, b])})\\ln ${a}}\\). At \\(x = ${t}\\): \\(M = \\dfrac{${k}}{${k * t + b}} = ${frac(k, k * t + b)}\\).` };
    }
    const k = R(1, 4);
    return { prompt: `Use logarithmic differentiation to find \\(\\dfrac{dy}{dx}\\) at \\(x = 1\\) for \\(y = x^{${k === 1 ? "" : k}x}\\).`,
      fields: [{ label: "dy/dx at x = 1 =", answer: k }],
      explain: `\\(\\ln y = ${k === 1 ? "" : k}x\\ln x\\). Differentiate: \\(\\dfrac{y'}{y} = ${k}\\ln x + ${k}\\). At \\(x = 1\\): \\(y = 1\\) and \\(\\ln 1 = 0\\), so \\(y' = 1\\cdot(0 + ${k}) = ${k}\\).` };
  }},

  "inverse-trig-derivatives": { course: CF, exam: "calc", ch: 5, name: "5.6 Derivatives of inverse trig functions", gen() {
    const kind = pick(["arctan", "arcsin", "zero"]);
    if (kind === "arctan") {
      const k = R(1, 4), t = R(-3, 3);
      return { prompt: `Let \\(f(x) = \\arctan(${k === 1 ? "" : k}x)\\). Find \\(f'(${t})\\).`,
        fields: [{ label: `f'(${t}) =`, answer: k / (1 + k * k * t * t) }],
        explain: `\\(\\dfrac{d}{dx}\\arctan u = \\dfrac{u'}{1 + u^2}\\): \\(f'(x) = \\dfrac{${k}}{1 + ${k * k === 1 ? "" : k * k}x^2}\\). At \\(x = ${t}\\): \\(\\dfrac{${k}}{${1 + k * k * t * t}} = ${frac(k, 1 + k * k * t * t)}\\).` };
    }
    if (kind === "arcsin") {
      const [p, q, r] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), x = pick([p, -p]);
      return { prompt: `Let \\(f(x) = \\arcsin\\left(\\dfrac{x}{${r}}\\right)\\). Find \\(f'(${x})\\).`,
        fields: [{ label: `f'(${x}) =`, answer: 1 / q }],
        explain: `\\(\\dfrac{d}{dx}\\arcsin u = \\dfrac{u'}{\\sqrt{1 - u^2}}\\), so \\(f'(x) = \\dfrac{1}{\\sqrt{${r * r} - x^2}}\\). At \\(x = ${x}\\): \\(\\dfrac{1}{\\sqrt{${r * r - x * x}}} = ${frac(1, q)}\\).` };
    }
    const k = R(2, 6), fn = pick(["arcsin", "arccos"]);
    return { prompt: `Let \\(f(x) = \\${fn}(${k}x)\\). Find \\(f'(0)\\).`,
      fields: [{ label: "f'(0) =", answer: fn === "arcsin" ? k : -k }],
      explain: `\\(\\dfrac{d}{dx}\\${fn} u = ${fn === "arccos" ? "-" : ""}\\dfrac{u'}{\\sqrt{1 - u^2}}\\): \\(f'(x) = ${fn === "arccos" ? "-" : ""}\\dfrac{${k}}{\\sqrt{1 - ${k * k}x^2}}\\). At 0: \\(${fn === "arccos" ? -k : k}\\).` };
  }},

  lhopital: { course: CF, exam: "calc", ch: 8, name: "8.7 L'Hôpital's Rule & indeterminate forms", gen() {
    const kind = pick(["exp", "power", "sinexp", "cos", "ln", "inf", "form"]);
    const k = R(2, 6), m = R(2, 6);
    if (kind === "exp") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to 0} \\frac{e^{${k}x} - 1}{${m}x}\\).`,
      fields: [{ label: "Limit =", answer: k / m, type: "limit" }],
      explain: `Form \\(\\tfrac{0}{0}\\). L'Hôpital: \\(\\displaystyle\\lim_{x\\to0}\\frac{${k}e^{${k}x}}{${m}} = ${frac(k, m)}\\).` };
    if (kind === "power") {
      const a = RNZ(-3, 3), n = R(2, 5);
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to ${a}} \\frac{x^{${n}} ${sgn(-(a ** n))}}{${xm(a)}}\\).`,
        fields: [{ label: "Limit =", answer: n * a ** (n - 1), type: "limit" }],
        explain: `Form \\(\\tfrac{0}{0}\\). L'Hôpital: \\(\\displaystyle\\lim_{x\\to${a}}\\frac{${n}x${n > 2 ? `^{${n - 1}}` : ""}}{1} = ${n}(${a})${n > 2 ? `^{${n - 1}}` : ""} = ${n * a ** (n - 1)}\\).` };
    }
    if (kind === "sinexp") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to 0} \\frac{\\sin ${k}x}{e^{${m}x} - 1}\\).`,
      fields: [{ label: "Limit =", answer: k / m, type: "limit" }],
      explain: `Form \\(\\tfrac{0}{0}\\). L'Hôpital: \\(\\displaystyle\\lim_{x\\to0}\\frac{${k}\\cos ${k}x}{${m}e^{${m}x}} = ${frac(k, m)}\\).` };
    if (kind === "cos") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to 0} \\frac{1 - \\cos ${k}x}{x^2}\\).`,
      fields: [{ label: "Limit =", answer: k * k / 2, type: "limit" }],
      explain: `Form \\(\\tfrac{0}{0}\\). L'Hôpital twice: \\(\\dfrac{${k}\\sin ${k}x}{2x} \\to \\dfrac{${k * k}\\cos ${k}x}{2} \\to ${frac(k * k, 2)}\\).` };
    if (kind === "ln") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to 1} \\frac{\\ln x}{x^{${k}} - 1}\\).`,
      fields: [{ label: "Limit =", answer: 1 / k, type: "limit" }],
      explain: `Form \\(\\tfrac{0}{0}\\). L'Hôpital: \\(\\displaystyle\\lim_{x\\to1}\\frac{1/x}{${k}x^{${k - 1}}} = \\dfrac{1}{${k}} \\).` };
    if (kind === "inf") {
      const t = pick(["xexp", "lnpow", "expx"]), n = R(1, 3);
      if (t === "xexp") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to \\infty} \\frac{x^{${n}}}{e^{x}}\\).`,
        fields: [{ label: "Limit =", answer: 0, type: "limit" }],
        explain: `Form \\(\\tfrac{\\infty}{\\infty}\\). Apply L'Hôpital ${n} time${n > 1 ? "s" : ""}: the top becomes the constant ${[1, 1, 2, 6][n]} while the bottom stays \\(e^x \\to \\infty\\). Limit 0.` };
      if (t === "lnpow") return { prompt: `Find \\(\\displaystyle\\lim_{x \\to \\infty} \\frac{\\ln x}{x^{${n}}}\\).`,
        fields: [{ label: "Limit =", answer: 0, type: "limit" }],
        explain: `Form \\(\\tfrac{\\infty}{\\infty}\\). L'Hôpital: \\(\\dfrac{1/x}{${n === 1 ? "1" : `${n}x^{${n - 1}}`}} = \\dfrac{1}{${n === 1 ? "x" : `${n}x^{${n}}`}} \\to 0\\).` };
      return { prompt: `Find \\(\\displaystyle\\lim_{x \\to \\infty} \\frac{e^{${k}x}}{x^{${n}}}\\). (Type <b>inf</b> for \\(\\infty\\).)`,
        fields: [{ label: "Limit =", answer: INF, type: "limit" }],
        explain: `Form \\(\\tfrac{\\infty}{\\infty}\\). Apply L'Hôpital ${n} time${n > 1 ? "s" : ""}: the bottom becomes a constant while the top is still a multiple of \\(e^{${k}x} \\to \\infty\\). Limit \\(\\infty\\).` };
    }
    const OPT = ["0/0", "∞/∞", "Not indeterminate"], c = pick([
      [`\\displaystyle\\lim_{x\\to0}\\frac{\\sin ${k}x}{x}`, 0, "both top and bottom approach 0"],
      [`\\displaystyle\\lim_{x\\to\\infty}\\frac{${k}x^2 + 1}{e^{x}}`, 1, "both top and bottom grow without bound"],
      [`\\displaystyle\\lim_{x\\to0}\\frac{\\cos x}{x + ${k}}`, 2, `the top approaches 1 and the bottom approaches ${k}, so the limit is simply \\(\\tfrac{1}{${k}}\\) (don't use L'Hôpital)`],
      [`\\displaystyle\\lim_{x\\to1}\\frac{\\ln x}{x - 1}`, 0, "both top and bottom approach 0"],
      [`\\displaystyle\\lim_{x\\to\\infty}\\frac{\\ln x}{x}`, 1, "both top and bottom grow without bound"],
      [`\\displaystyle\\lim_{x\\to0}\\frac{e^{x} + ${k}}{x + 1}`, 2, `the top approaches ${1 + k} and the bottom approaches 1, so the limit is simply ${1 + k}`],
    ]);
    return { prompt: `What form does \\(${c[0]}\\) have when you substitute? (L'Hôpital's Rule only applies to the indeterminate forms.)`,
      fields: [{ label: "Form", answer: OPT[c[1]], type: "choice", options: OPT }],
      explain: `Substituting, ${c[2]}.` };
  }},

  "power-rule": { course: CF, exam: "calc", ch: 2, name: "2.2 Power rule", gen() {
    const a = RNZ(-9, 9), n = R(2, 9);
    return { prompt: `If \\(f(x) = ${term(a, `x^{${n}}`)}\\), then \\(f'(x) = C\\,x^{p}\\). Find \\(C\\) and \\(p\\).`,
      fields: [{ label: "C =", answer: a * n }, { label: "p =", answer: n - 1 }],
      explain: `Power rule: \\(\\dfrac{d}{dx}[a x^n] = a n x^{n-1}\\), so \\(f'(x) = ${a}\\cdot ${n}\\, x^{${n - 1}} = ${a * n}x${n - 1 > 1 ? `^{${n - 1}}` : ""}\\).` };
  }},
  "tangent-slope": { course: CF, exam: "calc", ch: 2, name: "2.1 Slope of the tangent line", gen() {
    const a = RNZ(-4, 4), b = R(-8, 8), c = R(-9, 9), p = R(-4, 4), ans = 2 * a * p + b;
    return { prompt: `Find the slope of the tangent line to \\(f(x) = ${poly([a, b, c])}\\) at \\(x = ${p}\\).`,
      fields: [{ label: `f'(${p}) =`, answer: ans }],
      explain: `\\(f'(x) = ${poly([2 * a, b])}\\), so \\(f'(${p}) = ${2 * a}(${p}) ${sgn(b)} = ${ans}\\).` };
  }},
  /* =======================================================
     Calculus — final unit: 6.1, 6.2, 7.1, 7.2, 7.3 (Larson)
     Volumes are entered as the coefficient of π.
     ======================================================= */
  "slope-euler": { course: CU, name: "6.1 Slope fields & Euler's Method", gen() {
    const forms = [["x + y", (x, y) => x + y], ["x - y", (x, y) => x - y], ["xy", (x, y) => x * y], ["2x + y", (x, y) => 2 * x + y], ["x^{2} - y", (x, y) => x * x - y], ["y - 2x", (x, y) => y - 2 * x]];
    const [ft, f] = pick(forms);
    if (Math.random() < 0.4) {
      const x = R(-3, 3), y = R(-3, 3), m = f(x, y);
      return { prompt: `A slope field is drawn for \\(\\dfrac{dy}{dx} = ${ft}\\). What is the slope of the segment drawn at \\((${x},\\ ${y})\\)?`,
        fields: [{ label: "Slope =", answer: m }],
        explain: `Substitute \\(x = ${x}\\) and \\(y = ${y}\\) into \\(${ft}\\): the slope is \\(${m}\\). ${m === 0 ? "The segment is horizontal." : m > 0 ? "The segment rises to the right." : "The segment falls to the right."}` };
    }
    const x0 = R(-1, 1), y0 = R(-2, 3), h = pick([0.5, 0.25, 1, 0.5]);
    const m0 = f(x0, y0), y1 = y0 + h * m0, x1 = x0 + h, m1 = f(x1, y1), y2 = y1 + h * m1, x2 = x1 + h;
    const d = (v) => String(Math.round(v * 1e6) / 1e6);
    return { prompt: `Use Euler's Method with step size \\(h = ${h}\\) to approximate \\(y(${d(x2)})\\), given \\(\\dfrac{dy}{dx} = ${ft}\\) and \\(y(${x0}) = ${y0}\\). (Take two steps.)`,
      fields: [{ label: `y(${d(x2)}) ≈`, answer: y2, tol: 0.0001 }],
      explain: `Euler's Method: \\(y_{n+1} = y_n + h\\cdot f(x_n, y_n)\\).<br>Step 1: slope at \\((${x0},\\ ${y0})\\) is \\(${d(m0)}\\), so \\(y_1 = ${y0} + ${h}(${d(m0)}) = ${d(y1)}\\) at \\(x_1 = ${d(x1)}\\).<br>Step 2: slope at \\((${d(x1)},\\ ${d(y1)})\\) is \\(${d(m1)}\\), so \\(y_2 = ${d(y1)} + ${h}(${d(m1)}) = ${d(y2)}\\) at \\(x_2 = ${d(x2)}\\).` };
  }},

  "growth-decay": { course: CU, name: "6.2 Differential equations: growth & decay", gen() {
    const kind = pick(["value", "rate", "double", "half"]);
    if (kind === "value") {
      const C = pick([50, 100, 200, 250, 500]), k = pick([0.02, 0.03, 0.05, 0.08, -0.04, -0.06, 0.1]), t = R(3, 20), y = C * Math.exp(k * t);
      return { prompt: `\\(\\dfrac{dy}{dt} = ${k}y\\) and \\(y(0) = ${C}\\). Find \\(y(${t})\\). Round to the nearest hundredth.`,
        fields: [{ label: `y(${t}) ≈`, answer: y, tol: 0.006 }],
        explain: `The rate of change is proportional to \\(y\\), so \\(y = Ce^{kt}\\) with \\(C = y(0) = ${C}\\) and \\(k = ${k}\\). Then \\(y(${t}) = ${C}e^{${k}\\cdot ${t}} \\approx ${y.toFixed(2)}\\).` };
    }
    if (kind === "rate") {
      const C = pick([20, 50, 100, 400]), t1 = R(2, 10), r = pick([1.5, 2, 3, 0.5, 0.8, 1.25]), y1 = C * r, k = Math.log(r) / t1;
      return { prompt: `The rate of change of \\(y\\) is proportional to \\(y\\). When \\(t = 0\\), \\(y = ${C}\\), and when \\(t = ${t1}\\), \\(y = ${y1}\\). Find the constant \\(k\\). Round to the nearest thousandth.`,
        fields: [{ label: "k ≈", answer: k, tol: 0.0006 }],
        explain: `\\(y = Ce^{kt}\\) with \\(C = ${C}\\). Then \\(${y1} = ${C}e^{${t1}k}\\), so \\(e^{${t1}k} = ${r}\\) and \\(k = \\dfrac{\\ln ${r}}{${t1}} \\approx ${k.toFixed(3)}\\)${k < 0 ? " (negative: decay)" : " (positive: growth)"}.` };
    }
    if (kind === "double") {
      const C = pick([10, 25, 100, 300]), t1 = R(2, 8), n = R(2, 4), y = C * 2 ** n;
      return { prompt: `A population grows at a rate proportional to its size. It starts at ${C} and doubles in ${t1} years. What is the population after ${n * t1} years?`,
        fields: [{ label: "Population =", answer: y }],
        explain: `\\(y = Ce^{kt}\\), and doubling in ${t1} years means \\(e^{${t1}k} = 2\\). After \\(${n * t1} = ${n}\\cdot ${t1}\\) years, \\(y = ${C}\\left(e^{${t1}k}\\right)^{${n}} = ${C}\\cdot 2^{${n}} = ${y}\\).` };
    }
    const h = pick([5, 8, 10, 12, 20, 30]), A0 = pick([40, 100, 250]), t = R(2, 50), k = -Math.log(2) / h, A = A0 * Math.exp(k * t);
    return { prompt: `A radioactive substance decays at a rate proportional to the amount present, with a half-life of ${h} years. Starting with ${A0} grams, how much remains after ${t} years? Round to the nearest tenth.`,
      fields: [{ label: "Amount (g) ≈", answer: A, tol: 0.051 }],
      explain: `\\(y = Ce^{kt}\\). Half-life: \\(\\tfrac{1}{2} = e^{${h}k}\\), so \\(k = \\dfrac{\\ln(1/2)}{${h}} \\approx ${k.toFixed(4)}\\). Then \\(y(${t}) = ${A0}e^{${k.toFixed(4)}\\cdot ${t}} \\approx ${A.toFixed(1)}\\) g.` };
  }},

  "area-between": { course: CU, name: "7.1 Area between two curves", gen() {
    let a, b; do { a = R(-4, 3); b = R(-3, 4); } while (b - a < 1);
    const p = R(-4, 4), q = R(-5, 5), m = p + a + b, c = q - a * b;          // f(x) = mx + c (top), g(x) = x² + px + q (bottom)
    const area = (b - a) ** 3 / 6, F = (x) => -(x ** 3) / 3 + ((a + b) * x * x) / 2 - a * b * x;
    return { prompt: `Find where \\(f(x) = ${poly([m, c])}\\) and \\(g(x) = ${poly([1, p, q])}\\) intersect, and the area of the region between them.`,
      fields: [{ label: "x =", answer: a, group: "x" }, { label: "x =", answer: b, group: "x" }, { label: "Area =", answer: area }],
      explain: `Set \\(f(x) = g(x)\\): \\(${poly([1, p, q])} = ${poly([m, c])}\\), so \\(${poly([1, -(a + b), a * b])} = 0\\) and \\((${xm(a)})(${xm(b)}) = 0\\): \\(x = ${a}\\) and \\(x = ${b}\\). Between them the line is on top, so \\(f(x) - g(x) = ${poly([-1, a + b, -a * b])}\\).<br>\\(\\displaystyle A = \\int_{${a}}^{${b}} \\left(${poly([-1, a + b, -a * b])}\\right)dx = \\left[-\\tfrac{x^{3}}{3}${(a + b) === 0 ? "" : ` ${a + b > 0 ? "+" : "-"} \\tfrac{${Math.abs(a + b) === 1 ? "" : Math.abs(a + b)}x^{2}}{2}`}${a * b === 0 ? "" : ` ${-a * b > 0 ? "+" : "-"} ${Math.abs(a * b) === 1 ? "" : Math.abs(a * b)}x`}\\right]_{${a}}^{${b}} = ${tnum(F(b))} - ${par(tnum(F(a)))} = ${tnum(area)}\\).` };
  }},

  "disk-washer": { course: CU, name: "7.2 Volume: disk & washer method", gen() {
    const note = "Enter the coefficient of \\(\\pi\\) (for example, 8/3 for \\(\\tfrac{8\\pi}{3}\\)).";
    if (Math.random() < 0.55) {
      const opts = [["x", (b) => b ** 3 / 3, "x^{2}", "\\tfrac{x^{3}}{3}"], ["\\sqrt{x}", (b) => b ** 2 / 2, "x", "\\tfrac{x^{2}}{2}"], ["x^{2}", (b) => b ** 5 / 5, "x^{4}", "\\tfrac{x^{5}}{5}"],
        ["2x", (b) => (4 * b ** 3) / 3, "4x^{2}", "\\tfrac{4x^{3}}{3}"], ["3", (b) => 9 * b, "9", "9x"]];
      const [ft, V, sq, anti] = pick(opts), b = R(1, 4), v = V(b);
      return { prompt: `The region bounded by \\(y = ${ft}\\), the \\(x\\)-axis, \\(x = 0\\) and \\(x = ${b}\\) is revolved about the \\(x\\)-axis. Find the volume. ${note}`,
        fields: [{ label: "Volume = (coefficient) · π:", answer: v }],
        explain: `Disk method: \\(\\displaystyle V = \\pi\\int_{0}^{${b}} [R(x)]^{2}\\,dx\\) with \\(R(x) = ${ft}\\). \\(\\displaystyle V = \\pi\\int_{0}^{${b}} ${sq}\\,dx = \\pi\\left[${anti}\\right]_{0}^{${b}} = ${piC(v)}\\).` };
    }
    const k = pick([1, 2, 3]), v = (2 * k ** 5) / 15, line = k === 1 ? "x" : `${k}x`;
    return { prompt: `The region between \\(y = ${line}\\) and \\(y = x^{2}\\) (from \\(x = 0\\) to \\(x = ${k}\\)) is revolved about the \\(x\\)-axis. Find the volume. ${note}`,
      fields: [{ label: "Volume = (coefficient) · π:", answer: v }],
      explain: `The curves meet at \\(x = 0\\) and \\(x = ${k}\\). On that interval \\(y = ${line}\\) is on top, so it is the outer radius \\(R\\) and \\(y = x^{2}\\) is the inner radius \\(r\\). Washer method: \\(\\displaystyle V = \\pi\\int_{0}^{${k}} \\left(R^{2} - r^{2}\\right)dx = \\pi\\int_{0}^{${k}} \\left(${k === 1 ? "" : k * k}x^{2} - x^{4}\\right)dx = \\pi\\left[${k === 1 ? "\\tfrac{x^{3}}{3}" : `\\tfrac{${k * k}x^{3}}{3}`} - \\tfrac{x^{5}}{5}\\right]_{0}^{${k}} = ${piC(v)}\\).` };
  }},

  "shell-method": { course: CU, name: "7.3 Volume: shell method", gen() {
    const note = "Enter the coefficient of \\(\\pi\\) (for example, 8/3 for \\(\\tfrac{8\\pi}{3}\\)).";
    const kind = pick(["x2", "x", "tri", "between", "sqrt"]);
    let region, h, integrand, anti, v, b;
    if (kind === "x2") { b = R(1, 3); region = `\\(y = x^{2}\\), the \\(x\\)-axis and \\(x = ${b}\\)`; h = "x^{2}"; integrand = "x^{3}"; anti = "\\tfrac{x^{4}}{4}"; v = 2 * b ** 4 / 4; }
    else if (kind === "x") { b = R(1, 4); region = `\\(y = x\\), the \\(x\\)-axis and \\(x = ${b}\\)`; h = "x"; integrand = "x^{2}"; anti = "\\tfrac{x^{3}}{3}"; v = 2 * b ** 3 / 3; }
    else if (kind === "tri") { b = R(2, 5); region = `\\(y = ${b} - x\\) and the coordinate axes`; h = `${b} - x`; integrand = `${b}x - x^{2}`; anti = `\\tfrac{${b}x^{2}}{2} - \\tfrac{x^{3}}{3}`; v = 2 * (b ** 3 / 2 - b ** 3 / 3); }
    else if (kind === "between") { b = pick([1, 2, 3]); const ln = b === 1 ? "x" : `${b}x`; region = `\\(y = ${ln}\\) and \\(y = x^{2}\\)`; h = `${ln} - x^{2}`; integrand = `${b === 1 ? "" : b}x^{2} - x^{3}`; anti = `${b === 1 ? "\\tfrac{x^{3}}{3}" : `\\tfrac{${b}x^{3}}{3}`} - \\tfrac{x^{4}}{4}`; v = 2 * (b ** 4 / 3 - b ** 4 / 4); }
    else { const s = pick([1, 2]); b = s * s; region = `\\(y = \\sqrt{x}\\), the \\(x\\)-axis and \\(x = ${b}\\)`; h = "\\sqrt{x}"; integrand = "x^{3/2}"; anti = "\\tfrac{2}{5}x^{5/2}"; v = (4 * s ** 5) / 5; }
    return { prompt: `The region bounded by ${region} is revolved about the \\(y\\)-axis. Use the shell method to find the volume. ${note}`,
      fields: [{ label: "Volume = (coefficient) · π:", answer: v }],
      explain: `Shell method: \\(\\displaystyle V = 2\\pi\\int_{a}^{b} p(x)\\,h(x)\\,dx\\), with radius \\(p(x) = x\\) and height \\(h(x) = ${h}\\) on \\([0, ${b}]\\). \\(\\displaystyle V = 2\\pi\\int_{0}^{${b}} \\left(${integrand}\\right)dx = 2\\pi\\left[${anti}\\right]_{0}^{${b}} = ${piC(v)}\\).` };
  }},

  "definite-integral": { course: "Calculus (other topics)", name: "Definite integrals of linear functions", gen() {
    const m = RNZ(-6, 6), q = R(-8, 8), a = R(-3, 2), b = a + R(1, 4);
    const F = (x) => (m * x * x) / 2 + q * x, ans = F(b) - F(a);
    return { prompt: `Evaluate \\(\\displaystyle\\int_{${a}}^{${b}} \\left(${poly([m, q])}\\right)dx\\)`,
      fields: [{ label: "Answer", answer: ans }],
      explain: `An antiderivative is \\(F(x) = ${m === 2 ? "" : m === -2 ? "-" : frac(m, 2)}x^2 ${q ? sgn(q) + "x" : ""}\\). So \\(F(${b}) - F(${a}) = ${tnum(F(b))} - (${tnum(F(a))}) = ${tnum(ans)}\\).` };
  }},

  /* =======================================================
     Computer Science Principles
     ======================================================= */
  binary: { course: "Computer Science Principles", name: "Binary ↔ decimal", gen() {
    const n = R(5, 255), bin = n.toString(2);
    const places = bin.split("").reverse().map((d, i) => (d === "1" ? 2 ** i : null)).filter((x) => x !== null).reverse();
    if (Math.random() < 0.5) return { prompt: `Convert the binary number \\(${bin}_2\\) to decimal.`, fields: [{ label: "Decimal", answer: n }],
      explain: `Add the place values where there is a 1: \\(${places.join(" + ")} = ${n}\\).` };
    return { prompt: `Convert the decimal number \\(${n}\\) to binary.`, fields: [{ label: "Binary", answer: bin, type: "text" }],
      explain: `\\(${n} = ${places.join(" + ")}\\), so \\(${n}_{10} = ${bin}_2\\).` };
  }},
};

/* ---------- answer checking (shared by every mode) ---------- */
function parseNum(s) {
  s = String(s).trim().replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/^\+/, "");
  if (s === "") return NaN;
  if (/^-?\d+\/-?\d+$/.test(s)) { const [n, d] = s.split("/").map(Number); return d === 0 ? NaN : n / d; }
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return Number(s);
  return NaN;
}
function parseEnd(s) {
  if (/^\+?inf$/.test(s)) return INF;
  if (s === "-inf") return -INF;
  return parseNum(s);
}
// "(-inf, 2] U (5, inf)" → [[-Inf,false,2,true],[5,false,Inf,false]]  or null
function parseIntervals(s) {
  s = String(s).toLowerCase().replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/∞/g, "inf").replace(/infinity/g, "inf").replace(/oo/g, "inf");
  if (["allrealnumbers", "allreals", "r", "ℝ"].includes(s)) s = "(-inf,inf)";
  if (!s) return null;
  const out = [];
  for (const part of s.split(/u|∪/)) {
    const m = part.match(/^([\(\[])([^,]+),([^,]+)([\)\]])$/);
    if (!m) return null;
    const lo = parseEnd(m[2]), hi = parseEnd(m[3]);
    if (isNaN(lo) || isNaN(hi)) return null;
    out.push([lo, m[1] === "[", hi, m[4] === "]"]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}
const same = (a, b) => a === b || Math.abs(a - b) < 1e-6;
function intervalsEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return a.every((x, i) => same(x[0], b[i][0]) && same(x[2], b[i][2]) && x[1] === b[i][1] && x[3] === b[i][3]);
}
function parseLimit(v) {
  const t = String(v).toLowerCase().replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/∞/g, "inf").replace(/infinity/g, "inf").replace(/oo/g, "inf");
  if (/^\+?inf$/.test(t)) return INF;
  if (t === "-inf") return -INF;
  return parseNum(t);
}
function fieldCorrect(f, v) {
  if (f.type === "limit") { const x = parseLimit(v); return !isNaN(x) && same(x, f.answer); }
  if (f.tol) { const x = parseNum(v); return !isNaN(x) && Math.abs(x - f.answer) <= f.tol; }
  if (f.type === "interval") return intervalsEqual(parseIntervals(v), [...f.answer].sort((a, b) => a[0] - b[0]));
  if (f.type === "choice") return v === f.answer;
  if (f.type === "text") return String(v).trim().replace(/^0+(?=\d)/, "") === String(f.answer);
  const x = parseNum(v); return !isNaN(x) && same(x, f.answer);
}
// values: array of strings, one per field
function checkProblem(p, values) {
  const done = new Set();
  return p.fields.every((f, i) => {
    if (!f.group) return fieldCorrect(f, values[i]);
    if (done.has(f.group)) return true;
    done.add(f.group);
    const idx = p.fields.map((g, j) => (g.group === f.group ? j : -1)).filter((j) => j >= 0);
    const want = idx.map((j) => p.fields[j].answer).sort((a, b) => a - b);
    const got = idx.map((j) => parseNum(values[j])).sort((a, b) => a - b);
    return got.every((g, k) => !isNaN(g) && same(g, want[k]));
  });
}
function answerText(f) {
  if (f.type === "interval") return f.answer.map(([lo, lc, hi, hc]) => `${lc ? "[" : "("}${num(lo)}, ${num(hi)}${hc ? "]" : ")"}`).join(" ∪ ");
  if (typeof f.answer === "number") return num(f.answer);
  return String(f.answer);
}
