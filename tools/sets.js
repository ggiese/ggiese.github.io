/* =========================================================
   FLASHCARD SETS
   ---------------------------------------------------------
   To add a new set, copy one block below, give it a new id
   (letters, numbers and dashes only), and edit the cards.

   Each card is  ["front", "back"]
   Math: put it between \\( and \\)  e.g. "\\(x^2\\)"
   (Use two backslashes inside these quotes.)

   Link straight to a set with:
     tools/flashcards.html?set=YOUR-SET-ID
   ========================================================= */

const FLASHCARD_SETS = {

  "alg2-sequences": {
    title: "Sequences & Series",
    course: "Advanced Algebra",
    cards: [
      ["Arithmetic sequence: explicit formula", "\\(a_n = a_1 + (n-1)d\\)"],
      ["Arithmetic sequence: recursive formula", "\\(a_n = a_{n-1} + d\\)"],
      ["Geometric sequence: explicit formula", "\\(a_n = a_1 \\cdot r^{\\,n-1}\\)"],
      ["Geometric sequence: recursive formula", "\\(a_n = a_{n-1} \\cdot r\\)"],
      ["Common difference \\(d\\)", "The constant amount added to get from one term to the next: \\(d = a_{n} - a_{n-1}\\)"],
      ["Common ratio \\(r\\)", "The constant factor multiplied to get from one term to the next: \\(r = \\dfrac{a_n}{a_{n-1}}\\)"],
      ["Sum of a finite arithmetic series", "\\(S_n = \\dfrac{n(a_1 + a_n)}{2}\\)"],
      ["Sum of a finite geometric series", "\\(S_n = \\dfrac{a_1(1 - r^n)}{1 - r}\\)"],
      ["Sum of an infinite geometric series (when \\(|r| < 1\\))", "\\(S = \\dfrac{a_1}{1 - r}\\)"],
      ["Sequence vs. series", "A sequence is a list of terms; a series is the sum of the terms."],
      ["Summation notation \\(\\displaystyle\\sum_{k=1}^{n} a_k\\)", "Add the terms \\(a_k\\) for \\(k = 1, 2, \\dots, n\\)"],
    ],
  },

  "alg2-transformations": {
    title: "Function Transformations",
    course: "Advanced Algebra",
    cards: [
      ["\\(y = f(x) + k\\)", "Shift up \\(k\\) units (down if \\(k<0\\))"],
      ["\\(y = f(x - h)\\)", "Shift right \\(h\\) units (left if \\(h<0\\))"],
      ["\\(y = -f(x)\\)", "Reflect over the \\(x\\)-axis"],
      ["\\(y = f(-x)\\)", "Reflect over the \\(y\\)-axis"],
      ["\\(y = a\\,f(x)\\) with \\(|a| > 1\\)", "Vertical stretch by a factor of \\(|a|\\)"],
      ["\\(y = a\\,f(x)\\) with \\(0 < |a| < 1\\)", "Vertical compression by a factor of \\(|a|\\)"],
      ["\\(y = f(bx)\\) with \\(|b| > 1\\)", "Horizontal compression by a factor of \\(\\tfrac{1}{|b|}\\)"],
      ["\\(y = f(bx)\\) with \\(0 < |b| < 1\\)", "Horizontal stretch by a factor of \\(\\tfrac{1}{|b|}\\)"],
      ["Vertex of \\(y = a(x-h)^2 + k\\)", "\\((h,\\ k)\\)"],
      ["\\(y = (x+3)^2 - 5\\) compared with \\(y = x^2\\)", "Left 3, down 5"],
    ],
  },

  "alg2-logs": {
    title: "Exponents & Logarithms",
    course: "Advanced Algebra",
    cards: [
      ["Definition of a logarithm: \\(\\log_b x = y\\) means…", "\\(b^y = x\\)"],
      ["Product property", "\\(\\log_b(MN) = \\log_b M + \\log_b N\\)"],
      ["Quotient property", "\\(\\log_b\\!\\left(\\dfrac{M}{N}\\right) = \\log_b M - \\log_b N\\)"],
      ["Power property", "\\(\\log_b(M^p) = p\\,\\log_b M\\)"],
      ["Change of base formula", "\\(\\log_b x = \\dfrac{\\log x}{\\log b} = \\dfrac{\\ln x}{\\ln b}\\)"],
      ["\\(\\log_b 1\\)", "\\(0\\)"],
      ["\\(\\log_b b\\)", "\\(1\\)"],
      ["\\(\\log_b(b^x)\\)", "\\(x\\)"],
      ["\\(b^{\\log_b x}\\)", "\\(x\\)"],
      ["Common log \\(\\log x\\)", "Base 10: \\(\\log_{10} x\\)"],
      ["Natural log \\(\\ln x\\)", "Base \\(e\\): \\(\\log_e x\\)"],
      ["Exponential growth model", "\\(y = a(1 + r)^t\\)"],
      ["Exponential decay model", "\\(y = a(1 - r)^t\\)"],
      ["Continuous growth", "\\(A = Pe^{rt}\\)"],
      ["Compound interest", "\\(A = P\\left(1 + \\dfrac{r}{n}\\right)^{nt}\\)"],
    ],
  },

  "trig-unit-circle": {
    title: "Unit Circle Values",
    course: "Advanced Algebra / Calculus",
    cards: [
      ["\\(\\sin 0\\)", "\\(0\\)"],
      ["\\(\\cos 0\\)", "\\(1\\)"],
      ["\\(\\sin \\tfrac{\\pi}{6}\\)", "\\(\\tfrac{1}{2}\\)"],
      ["\\(\\cos \\tfrac{\\pi}{6}\\)", "\\(\\tfrac{\\sqrt{3}}{2}\\)"],
      ["\\(\\tan \\tfrac{\\pi}{6}\\)", "\\(\\tfrac{\\sqrt{3}}{3}\\)"],
      ["\\(\\sin \\tfrac{\\pi}{4}\\)", "\\(\\tfrac{\\sqrt{2}}{2}\\)"],
      ["\\(\\cos \\tfrac{\\pi}{4}\\)", "\\(\\tfrac{\\sqrt{2}}{2}\\)"],
      ["\\(\\tan \\tfrac{\\pi}{4}\\)", "\\(1\\)"],
      ["\\(\\sin \\tfrac{\\pi}{3}\\)", "\\(\\tfrac{\\sqrt{3}}{2}\\)"],
      ["\\(\\cos \\tfrac{\\pi}{3}\\)", "\\(\\tfrac{1}{2}\\)"],
      ["\\(\\tan \\tfrac{\\pi}{3}\\)", "\\(\\sqrt{3}\\)"],
      ["\\(\\sin \\tfrac{\\pi}{2}\\)", "\\(1\\)"],
      ["\\(\\cos \\tfrac{\\pi}{2}\\)", "\\(0\\)"],
      ["\\(\\sin \\pi\\)", "\\(0\\)"],
      ["\\(\\cos \\pi\\)", "\\(-1\\)"],
      ["\\(\\sin \\tfrac{3\\pi}{2}\\)", "\\(-1\\)"],
      ["\\(\\cos \\tfrac{2\\pi}{3}\\)", "\\(-\\tfrac{1}{2}\\)"],
      ["\\(\\sin \\tfrac{5\\pi}{6}\\)", "\\(\\tfrac{1}{2}\\)"],
      ["\\(\\cos \\tfrac{7\\pi}{6}\\)", "\\(-\\tfrac{\\sqrt{3}}{2}\\)"],
      ["\\(\\sin \\tfrac{7\\pi}{4}\\)", "\\(-\\tfrac{\\sqrt{2}}{2}\\)"],
      ["\\(30^\\circ\\) in radians", "\\(\\tfrac{\\pi}{6}\\)"],
      ["\\(135^\\circ\\) in radians", "\\(\\tfrac{3\\pi}{4}\\)"],
      ["Pythagorean identity", "\\(\\sin^2\\theta + \\cos^2\\theta = 1\\)"],
    ],
  },

  "calc-derivatives": {
    title: "Derivative Rules",
    course: "Calculus",
    cards: [
      ["Limit definition of the derivative", "\\(f'(x) = \\displaystyle\\lim_{h\\to 0} \\frac{f(x+h) - f(x)}{h}\\)"],
      ["\\(\\dfrac{d}{dx}[c]\\)", "\\(0\\)"],
      ["Power rule: \\(\\dfrac{d}{dx}[x^n]\\)", "\\(n\\,x^{n-1}\\)"],
      ["Product rule: \\(\\dfrac{d}{dx}[f g]\\)", "\\(f'g + fg'\\)"],
      ["Quotient rule: \\(\\dfrac{d}{dx}\\left[\\dfrac{f}{g}\\right]\\)", "\\(\\dfrac{f'g - fg'}{g^2}\\)"],
      ["Chain rule: \\(\\dfrac{d}{dx}[f(g(x))]\\)", "\\(f'(g(x))\\cdot g'(x)\\)"],
      ["\\(\\dfrac{d}{dx}[\\sin x]\\)", "\\(\\cos x\\)"],
      ["\\(\\dfrac{d}{dx}[\\cos x]\\)", "\\(-\\sin x\\)"],
      ["\\(\\dfrac{d}{dx}[\\tan x]\\)", "\\(\\sec^2 x\\)"],
      ["\\(\\dfrac{d}{dx}[\\sec x]\\)", "\\(\\sec x \\tan x\\)"],
      ["\\(\\dfrac{d}{dx}[\\csc x]\\)", "\\(-\\csc x \\cot x\\)"],
      ["\\(\\dfrac{d}{dx}[\\cot x]\\)", "\\(-\\csc^2 x\\)"],
      ["\\(\\dfrac{d}{dx}[e^x]\\)", "\\(e^x\\)"],
      ["\\(\\dfrac{d}{dx}[a^x]\\)", "\\(a^x \\ln a\\)"],
      ["\\(\\dfrac{d}{dx}[\\ln x]\\)", "\\(\\dfrac{1}{x}\\)"],
      ["\\(\\dfrac{d}{dx}[\\log_a x]\\)", "\\(\\dfrac{1}{x \\ln a}\\)"],
      ["\\(\\dfrac{d}{dx}[\\arcsin x]\\)", "\\(\\dfrac{1}{\\sqrt{1-x^2}}\\)"],
      ["\\(\\dfrac{d}{dx}[\\arctan x]\\)", "\\(\\dfrac{1}{1+x^2}\\)"],
    ],
  },

  "calc-integrals": {
    title: "Basic Integrals",
    course: "Calculus",
    cards: [
      ["\\(\\displaystyle\\int x^n\\,dx\\quad (n \\ne -1)\\)", "\\(\\dfrac{x^{n+1}}{n+1} + C\\)"],
      ["\\(\\displaystyle\\int \\frac{1}{x}\\,dx\\)", "\\(\\ln|x| + C\\)"],
      ["\\(\\displaystyle\\int e^x\\,dx\\)", "\\(e^x + C\\)"],
      ["\\(\\displaystyle\\int a^x\\,dx\\)", "\\(\\dfrac{a^x}{\\ln a} + C\\)"],
      ["\\(\\displaystyle\\int \\sin x\\,dx\\)", "\\(-\\cos x + C\\)"],
      ["\\(\\displaystyle\\int \\cos x\\,dx\\)", "\\(\\sin x + C\\)"],
      ["\\(\\displaystyle\\int \\sec^2 x\\,dx\\)", "\\(\\tan x + C\\)"],
      ["\\(\\displaystyle\\int \\sec x \\tan x\\,dx\\)", "\\(\\sec x + C\\)"],
      ["\\(\\displaystyle\\int \\frac{1}{1+x^2}\\,dx\\)", "\\(\\arctan x + C\\)"],
      ["\\(\\displaystyle\\int \\frac{1}{\\sqrt{1-x^2}}\\,dx\\)", "\\(\\arcsin x + C\\)"],
      ["Fundamental Theorem of Calculus (Part 2)", "\\(\\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)\\), where \\(F' = f\\)"],
      ["Fundamental Theorem of Calculus (Part 1)", "\\(\\dfrac{d}{dx}\\displaystyle\\int_a^x f(t)\\,dt = f(x)\\)"],
      ["Average value of \\(f\\) on \\([a,b]\\)", "\\(\\dfrac{1}{b-a}\\displaystyle\\int_a^b f(x)\\,dx\\)"],
    ],
  },

  "csp-programming": {
    title: "Programming Vocabulary",
    course: "Computer Science Principles",
    cards: [
      ["Algorithm", "A finite, step-by-step set of instructions for solving a problem or completing a task."],
      ["Sequencing", "Running instructions one after another in order."],
      ["Selection", "Choosing which instructions to run based on a condition (if / else)."],
      ["Iteration", "Repeating a set of instructions (loops)."],
      ["Variable", "A named place in memory that stores a value that can change."],
      ["Boolean", "A data type with only two values: true or false."],
      ["List (array)", "An ordered collection of values, each accessed by its index."],
      ["Procedure (function)", "A named group of instructions that can take parameters and be called many times."],
      ["Parameter", "An input variable listed in a procedure's definition."],
      ["Argument", "The actual value passed to a procedure when it is called."],
      ["Abstraction", "Hiding details to manage complexity, such as using a procedure without knowing how it works inside."],
      ["Event-driven programming", "Code runs in response to events such as clicks, key presses or timers."],
      ["Syntax error", "A mistake in the rules of the language, so the program will not run."],
      ["Logic error", "The program runs but produces the wrong result."],
      ["Debugging", "Finding and fixing errors in a program."],
      ["Pseudocode", "A plain-language outline of an algorithm, not written in a real programming language."],
    ],
  },

  "csp-internet": {
    title: "The Internet",
    course: "Computer Science Principles",
    cards: [
      ["Internet", "A worldwide network of networks that use common protocols to communicate."],
      ["World Wide Web", "A system of linked pages and files accessed over the Internet using HTTP."],
      ["Protocol", "An agreed-upon set of rules for how data is sent and received."],
      ["IP address", "A number that identifies a device on a network so data can be routed to it."],
      ["IPv4 vs. IPv6", "IPv4 uses 32-bit addresses; IPv6 uses 128-bit addresses to allow far more devices."],
      ["DNS (Domain Name System)", "Translates domain names like kernhigh.org into IP addresses."],
      ["Packet", "A small chunk of data, with header information, sent across a network."],
      ["Router", "A device that forwards packets toward their destination."],
      ["TCP", "A protocol that breaks data into packets, numbers them, and makes sure they all arrive and are reassembled in order."],
      ["UDP", "A faster protocol that sends packets without checking that they arrive."],
      ["HTTP / HTTPS", "The protocol for requesting web pages; HTTPS adds encryption."],
      ["Bandwidth", "The maximum amount of data that can be sent in a fixed amount of time, often bits per second."],
      ["Latency", "The time it takes for a bit to travel from sender to receiver."],
      ["Redundancy", "Extra paths or components so the network still works if one part fails."],
      ["Fault tolerant", "Able to keep working even when some components fail."],
      ["Encryption", "Encoding data so that only authorized parties can read it."],
      ["Public key encryption", "Uses a public key to encrypt and a matching private key to decrypt."],
      ["Bit", "A binary digit: 0 or 1."],
      ["Byte", "8 bits."],
    ],
  },

};
