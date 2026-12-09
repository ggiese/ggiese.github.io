# Mr. Giese's Classroom — ggiese.github.io

Classroom website for Mr. Giese's math classes at West High School.
Plain HTML, CSS and JavaScript, so there is no build step. Edit a file, commit it, and GitHub Pages publishes it in about a minute.

## What's where

```
index.html                 Home page: classes, study tools, bio, schedule, contact
portfolio.html             Student project portfolio (Scratch, App Inventor, Python, NetLogo)
classes/
  algebra-2.html           Advanced Algebra: units, assignment sheets, resources
  calculus.html            Calculus
  calculus-final.html      Calculus final study guide (section by section)
  applied-algebra.html     Applied Algebra
  applied-algebra-final.html  Applied Algebra final study guide
  cs-principles.html       PLTW Computer Science Principles (not in the menu; kept for reference)
tools/
  index.html               Study tools landing page
  flashcards.html          Flashcards & quiz engine
  sets.js                  ← all flashcard sets live here
  practice.html            Practice problem generator: Practice, Review Mix and Mock Test modes
  practice-topics.js       ← all practice problem types live here
  transformations.html     Function transformation explorer + challenge mode
  graphing-practice.html   Graph lines, inequalities and systems on a grid (auto-checked)
  derivative-explorer.html Graphs f, f′, f″ with tangent/secant lines, extrema and inflection points
404.html                   "Page not found" page (also catches old 2016 links)
assets/
  css/site.css             Colors, fonts, layout for every page
  js/site.js               ← header menu, footer, contact info for every page
  img/, files/             Images and downloadable files
```

## Common edits

**Change the menu, contact info or class list (every page at once):** edit the `SITE` block at the top of `assets/js/site.js`.

**Update the teaching schedule:** edit the table in `index.html` (search for `Teaching Schedule`).

**Add a link to a unit:** open the class page, find the unit's `<details class="unit">` block, and copy one of its `<li>` lines:

```html
<li><a href="https://docs.google.com/..." target="_blank" rel="noopener">Unit 6 notes</a></li>
```

**Add a new unit:** copy a whole `<details class="unit"> … </details>` block and change the number and title.

**Add a flashcard set:** open `tools/sets.js`, copy one set, give it a new id, and edit the cards. Each card is `["front", "back"]`. Math goes between `\\(` and `\\)`, for example `"\\(x^2\\)"`. Link to it with `tools/flashcards.html?set=your-new-id`. Add the link to `tools/index.html` and the class page so students can find it.

**Add a practice topic:** in `tools/practice-topics.js`, copy one entry inside `TOPICS` (for example `slope`) and change the generator. Each one returns a `prompt`, the `fields` with correct answers, and an `explain` solution. Give it a `ch:` number to include it in the Advanced Algebra Review Mix and Mock Test, or `exam: "calc", ch:` for the Calculus final. Exams and their chapter boxes are listed in `EXAMS` at the top of the same file. Link with `tools/practice.html?topic=your-topic`, `?mode=mix` or `?mode=test`.

**Link a tool to a specific setting:**
- `tools/flashcards.html?set=calc-derivatives&mode=quiz` opens straight into a quiz
- `tools/transformations.html?f=sin` (options: `quad`, `abs`, `sqrt`, `cubic`, `exp`, `recip`, `sin`)

**Add a new class:** copy `classes/calculus.html`, rename it, edit the content, then add it to `classes` in `assets/js/site.js` and add a card in `index.html`.

## Publishing

1. In GitHub, open the `ggiese.github.io` repository.
2. Upload or edit the files (**Add file → Upload files**, or the pencil icon on any file).
3. Commit. The site updates at https://ggiese.github.io within a minute or two.

Math formulas use KaTeX loaded from cdn.jsdelivr.net, and fonts come from Google Fonts. If either is blocked on a network, the pages still work, with plain text math and system fonts.

## Syllabi

Each class has a syllabus page (`classes/syllabus-*.html`) with a **Download PDF** button. The PDFs in `assets/files/syllabi/` are copies of those pages with ¾-inch margins built in. When you change a syllabus page, make a new PDF too (or ask Claude to), so the two match.

## Reference sheets

Each class has a reference sheet (`classes/reference-*.html`) with a **Download PDF** button. The PDFs in `assets/files/reference/` are copies of those pages. When you change a reference sheet, make a new PDF too (or ask Claude to), so the two match.
