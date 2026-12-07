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

const TR = "Advanced Algebra · Test Review (Ch. 1–3, 5.1–5.4)";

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
     Other Advanced Algebra topics (not on the Ch. 1–3, 5.1–5.4 test)
     ======================================================= */

  "rational-functions": { course: "Advanced Algebra", name: "5.6 Rational functions: asymptotes & holes", gen() {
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
      explain: `Power rule: \\(\\dfrac{d}{dx}[a x^n] = a n x^{n-1}\\), so \\(f'(x) = ${a}\\cdot ${n}\\, x^{${n - 1}} = ${a * n}x${n - 1 > 1 ? `^{${n - 1}}` : ""}\\).` };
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
