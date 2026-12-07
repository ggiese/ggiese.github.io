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

const TOPICS = {

  /* =======================================================
     Advanced Algebra — Test Review, Chapters 1–3 and 5
     (OpenStax Algebra and Trigonometry 2e)
     ======================================================= */

  radicals: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 1, name: "1.3 Simplify square roots", gen() {
    const m = pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), k = R(2, 9), n = k * k * m;
    return { prompt: `Simplify \\(\\sqrt{${n}}\\) into the form \\(a\\sqrt{b}\\), where \\(b\\) has no perfect-square factors.`,
      fields: [{ label: "a =", answer: k }, { label: "b =", answer: m }],
      explain: `Find the largest perfect square that divides ${n}: \\(${n} = ${k * k}\\cdot ${m}\\). So \\(\\sqrt{${n}} = \\sqrt{${k * k}}\\cdot\\sqrt{${m}} = ${k}\\sqrt{${m}}\\).` };
  }},

  "rational-exponents": { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 1, name: "1.3 Rational exponents", gen() {
    const n = pick([2, 2, 3, 3, 4]);
    const r = n === 2 ? R(2, 12) : n === 3 ? R(2, 5) : R(2, 3);
    const p = pick([1, 2, 3].filter((p) => gcd(p, n) === 1 && r ** p <= 1000));
    const neg = Math.random() < 0.35, base = r ** n, val = r ** p;
    const root = n === 2 ? `\\sqrt{${base}}` : `\\sqrt[${n}]{${base}}`;
    return { prompt: `Evaluate \\(${base}^{${neg ? "-" : ""}${p}/${n}}\\)`,
      fields: [{ label: "Answer", answer: neg ? 1 / val : val }],
      explain: `The denominator ${n} means take the ${n === 2 ? "square" : n === 3 ? "cube" : "fourth"} root first: \\(${root} = ${r}\\). Then raise to the power ${p}: \\(${r}^{${p}} = ${val}\\).` +
        (neg ? ` The negative exponent means take the reciprocal: \\(\\tfrac{1}{${val}}\\).` : "") };
  }},

  factoring: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 1, name: "1.5 Factor trinomials", gen() {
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

  complex: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 2, name: "2.4 Complex numbers", gen() {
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
        explain: `FOIL: \\(${par(a)}\\cdot${par(c)} + ${par(a)}\\cdot${par(d)}i + ${par(b)}i\\cdot${par(c)} + ${par(b)}\\cdot${par(d)}i^2\\). Since \\(i^2 = -1\\): \\((${a * c} - ${par(b * d)}) + (${a * d} + ${par(b * c)})i = ${cx(ra, rb)}\\).` };
    }
    // division: build numerator from a whole-number answer
    const e = R(-5, 5), f = RNZ(-5, 5), c = RNZ(-4, 4), d = RNZ(-4, 4);
    const na = e * c - f * d, nb = e * d + f * c, den = c * c + d * d;
    return { prompt: `Simplify \\(\\dfrac{${cx(na, nb)}}{${cx(c, d)}}\\).` + tail, fields: COMPLEX_FIELDS(e, f),
      explain: `Multiply top and bottom by the conjugate \\(${cx(c, -d)}\\). The denominator becomes \\(${c}^2 + ${par(d)}^2 = ${den}\\), and the numerator becomes \\(${cx(e * den, f * den)}\\). Divide each part by ${den}: \\(${cx(e, f)}\\).` };
  }},

  "quadratic-equations": { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 2, name: "2.5 Quadratic equations", gen() {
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

  inequalities: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 2, name: "2.7 Linear & absolute value inequalities", gen() {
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

  domain: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 3, name: "3.2 Domain (interval notation)", gen() {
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

  composition: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 3, name: "3.4 Composition of functions", gen() {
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

  vertex: { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 5, name: "5.1 Quadratic functions: vertex & max/min", gen() {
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

  "synthetic-division": { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 5, name: "5.4 Synthetic division & Remainder Theorem", gen() {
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

  "rational-functions": { course: "Advanced Algebra · Test Review (Ch. 1–5)", ch: 5, name: "5.6 Rational functions: asymptotes & holes", gen() {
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

  /* =======================================================
     Other Advanced Algebra topics
     ======================================================= */

  arithmetic: { course: "Advanced Algebra", name: "Arithmetic sequences: find the nth term", gen() {
    const a1 = R(-10, 15), d = RNZ(-6, 8), n = R(12, 40);
    const t = [0, 1, 2, 3].map((k) => a1 + k * d), ans = a1 + (n - 1) * d;
    return { prompt: `Find \\(a_{${n}}\\) for the arithmetic sequence \\(${t.join(",\\ ")},\\ \\dots\\)`,
      fields: [{ label: `a${n} =`, answer: ans }],
      explain: `\\(d = ${t[1]} - ${par(t[0])} = ${d}\\). Then \\(a_{${n}} = a_1 + (n-1)d = ${a1} + (${n - 1})(${d}) = ${ans}\\).` };
  }},
  geometric: { course: "Advanced Algebra", name: "Geometric sequences: find the nth term", gen() {
    const r = pick([2, 3, -2, -3, 2, 3]), a1 = pick([1, 2, 3, 4, 5, -2, -3]), n = R(5, 8);
    const t = [0, 1, 2, 3].map((k) => a1 * r ** k), ans = a1 * r ** (n - 1);
    return { prompt: `Find \\(a_{${n}}\\) for the geometric sequence \\(${t.join(",\\ ")},\\ \\dots\\)`,
      fields: [{ label: `a${n} =`, answer: ans }],
      explain: `\\(r = \\dfrac{${t[1]}}{${t[0]}} = ${r}\\). Then \\(a_{${n}} = a_1 r^{n-1} = ${a1}\\cdot(${r})^{${n - 1}} = ${ans}\\).` };
  }},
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
  logs: { course: "Advanced Algebra", name: "Evaluate logarithms", gen() {
    const b = pick([2, 3, 4, 5, 10]), k = pick([-3, -2, -1, 0, 1, 2, 3, 4].filter((k) => !(b >= 5 && k > 3)));
    const val = k >= 0 ? `${b ** k}` : `\\tfrac{1}{${b ** -k}}`;
    if (Math.random() < 0.5) return { prompt: `Evaluate \\(\\log_{${b}} ${val}\\)`, fields: [{ label: "Answer", answer: k }],
      explain: `Ask: \\(${b}\\) to what power gives \\(${val}\\)? Since \\(${b}^{${k}} = ${val}\\), \\(\\log_{${b}} ${val} = ${k}\\).` };
    return { prompt: `Solve for \\(x\\): \\(\\log_{${b}} x = ${k}\\)`, fields: [{ label: "x =", answer: b ** k }],
      explain: `Rewrite in exponential form: \\(x = ${b}^{${k}} = ${val}\\).` };
  }},

  /* =======================================================
     Calculus
     ======================================================= */
  "power-rule": { course: "Calculus", name: "Power rule derivatives", gen() {
    const a = RNZ(-9, 9), n = R(2, 9);
    return { prompt: `If \\(f(x) = ${term(a, `x^{${n}}`)}\\), then \\(f'(x) = C\\,x^{p}\\). Find \\(C\\) and \\(p\\).`,
      fields: [{ label: "C =", answer: a * n }, { label: "p =", answer: n - 1 }],
      explain: `Power rule: \\(\\dfrac{d}{dx}[a x^n] = a n x^{n-1}\\), so \\(f'(x) = ${a}\\cdot ${n}\\, x^{${n - 1}} = ${a * n}x^{${n - 1}}\\).` };
  }},
  "tangent-slope": { course: "Calculus", name: "Slope of the tangent line", gen() {
    const a = RNZ(-4, 4), b = R(-8, 8), c = R(-9, 9), p = R(-4, 4), ans = 2 * a * p + b;
    return { prompt: `Find the slope of the tangent line to \\(f(x) = ${poly([a, b, c])}\\) at \\(x = ${p}\\).`,
      fields: [{ label: `f'(${p}) =`, answer: ans }],
      explain: `\\(f'(x) = ${poly([2 * a, b])}\\), so \\(f'(${p}) = ${2 * a}(${p}) ${sgn(b)} = ${ans}\\).` };
  }},
  "definite-integral": { course: "Calculus", name: "Definite integrals of linear functions", gen() {
    const m = RNZ(-6, 6), q = R(-8, 8), a = R(-3, 2), b = a + R(1, 4);
    const F = (x) => (m * x * x) / 2 + q * x, ans = F(b) - F(a);
    return { prompt: `Evaluate \\(\\displaystyle\\int_{${a}}^{${b}} \\left(${poly([m, q])}\\right)dx\\)`,
      fields: [{ label: "Answer", answer: ans }],
      explain: `An antiderivative is \\(F(x) = ${frac(m, 2)}x^2 ${q ? sgn(q) + "x" : ""}\\). So \\(F(${b}) - F(${a}) = ${tnum(F(b))} - (${tnum(F(a))}) = ${tnum(ans)}\\).` };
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
function fieldCorrect(f, v) {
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
