# Hotfix — `learner` Level Coverage Map

> **Scope:** Complete `learner` level syllabus across MERN + Foundations + DSA-lite + Deploy/System Design/Security vocabulary.
> **Importance Tags:**
> - `CORE` — ≥ 10 questions across ≥ 5 styles (code/syntax) or ≥ 3–4 natural styles (conceptual), all 3 difficulties (`1` recognize, `2` apply, `3` trace/combine)
> - `STANDARD` — ≥ 5 questions across ≥ 3 styles
> - `RECOGNITION` — ≥ 2 questions
>
> **Style IDs:** Refer to `/docs/QUESTION_STYLES.md` (`mcq`, `predict-output`, `fill-blank`, `short-answer`, `fix-bug`, `arrange-code`, `spot-line`, `match-nodes`, `true-or-myth`, `read-error`, `complexity-call`, `refactor-pick`, `query-builder`, `command-type`, `edge-case-hunt`, `add-component`, `workflow-design`, `speed-round`, `boss-post`).

---

## 1. JavaScript (`js`)

### 1.1 Running Code, Output & Syntax Basics
- [ ] `JS-001` | `CORE` | `console.log()` single & multiple arguments | Styles: `predict-output`, `fill-blank`, `mcq`, `fix-bug`, `spot-line`
- [ ] `JS-002` | `STANDARD` | `console.info()`, `console.warn()`, `console.error()` | Styles: `mcq`, `match-nodes`, `true-or-myth`
- [ ] `JS-003` | `CORE` | Output of expressions inside `console.log()` | Styles: `predict-output`, `mcq`, `fill-blank`, `spot-line`, `fix-bug`
- [ ] `JS-004` | `STANDARD` | Single-line (`//`) and multi-line (`/* */`) comments | Styles: `mcq`, `spot-line`, `fix-bug`, `true-or-myth`
- [ ] `JS-005` | `STANDARD` | Semicolons and Automatic Semicolon Insertion (ASI) basics | Styles: `predict-output`, `spot-line`, `true-or-myth`, `mcq`
- [ ] `JS-006` | `STANDARD` | Case sensitivity in identifiers and keywords | Styles: `spot-line`, `fix-bug`, `predict-output`, `true-or-myth`
- [ ] `JS-007` | `RECOGNITION` | Reserved words (cannot be variable names) | Styles: `mcq`, `spot-line`, `true-or-myth`
- [ ] `JS-008` | `STANDARD` | Identifier naming rules (letters, `$`, `_`, no leading digits) & `camelCase` convention | Styles: `mcq`, `spot-line`, `fix-bug`, `match-nodes`

### 1.2 Variables & Scope Basics
- [ ] `JS-009` | `CORE` | `let` declaration, initialization, and reassignment | Styles: `predict-output`, `fill-blank`, `fix-bug`, `spot-line`, `arrange-code`
- [ ] `JS-010` | `CORE` | `const` declaration and reassignment error (`TypeError`) | Styles: `predict-output`, `spot-line`, `fix-bug`, `read-error`, `mcq`
- [ ] `JS-011` | `CORE` | `const` with objects and arrays (mutation allowed, reassignment forbidden) | Styles: `predict-output`, `true-or-myth`, `spot-line`, `fix-bug`, `mcq`
- [ ] `JS-012` | `RECOGNITION` | `var` recognition and why `let`/`const` are preferred | Styles: `mcq`, `true-or-myth`, `refactor-pick`
- [ ] `JS-013` | `STANDARD` | Declaration vs. initialization vs. assignment | Styles: `match-nodes`, `mcq`, `arrange-code`, `predict-output`
- [ ] `JS-014` | `STANDARD` | Uninitialized `let` default value (`undefined`) | Styles: `predict-output`, `mcq`, `fill-blank`
- [ ] `JS-015` | `STANDARD` | Redeclaration rules (`let`/`const` vs `var`) | Styles: `spot-line`, `read-error`, `true-or-myth`, `predict-output`
- [ ] `JS-016` | `CORE` | Block scope (`{ ... }`) vs. function scope basics | Styles: `predict-output`, `spot-line`, `fix-bug`, `mcq`, `true-or-myth`
- [ ] `JS-017` | `RECOGNITION` | Hoisting basics (`var` vs `let`/`const`) | Styles: `predict-output`, `true-or-myth`, `mcq`
- [ ] `JS-018` | `RECOGNITION` | Temporal Dead Zone (TDZ) intro (`ReferenceError` before `let`/`const`) | Styles: `read-error`, `spot-line`, `mcq`

### 1.3 Data Types & `typeof`
- [ ] `JS-019` | `CORE` | Primitive types overview: `number`, `string`, `boolean`, `undefined`, `null` | Styles: `match-nodes`, `mcq`, `fill-blank`, `true-or-myth`, `short-answer`
- [ ] `JS-020` | `CORE` | `typeof` operator on primitives, arrays, objects, functions | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`, `true-or-myth`
- [ ] `JS-021` | `STANDARD` | `typeof null === "object"` historical quirk | Styles: `predict-output`, `true-or-myth`, `mcq`
- [ ] `JS-022` | `STANDARD` | `NaN`, `Infinity`, `-Infinity`, `-0` | Styles: `predict-output`, `mcq`, `true-or-myth`
- [ ] `JS-023` | `STANDARD` | Floating-point precision quirk (`0.1 + 0.2 !== 0.3`) | Styles: `predict-output`, `true-or-myth`, `mcq`
- [ ] `JS-024` | `RECOGNITION` | `BigInt` (`10n`) recognition | Styles: `mcq`, `predict-output`, `true-or-myth`
- [ ] `JS-025` | `RECOGNITION` | `Symbol` recognition | Styles: `mcq`, `true-or-myth`

### 1.4 Numbers, Arithmetic & `Math`
- [ ] `JS-026` | `CORE` | Arithmetic operators (`+`, `-`, `*`, `/`, `%`, `**`) | Styles: `predict-output`, `fill-blank`, `mcq`, `fix-bug`, `spot-line`
- [ ] `JS-027` | `CORE` | Operator precedence and parentheses | Styles: `predict-output`, `fill-blank`, `fix-bug`, `mcq`, `arrange-code`
- [ ] `JS-028` | `STANDARD` | Prefix (`++x`, `--x`) vs. postfix (`x++`, `x--`) increment/decrement | Styles: `predict-output`, `mcq`, `spot-line`, `fill-blank`
- [ ] `JS-029` | `CORE` | Compound assignment (`+=`, `-=`, `*=`, `/=`, `%=`, `**=`) | Styles: `predict-output`, `fill-blank`, `refactor-pick`, `fix-bug`, `mcq`
- [ ] `JS-030` | `STANDARD` | Integer vs. float division in JS (no separate `int` division) | Styles: `predict-output`, `true-or-myth`, `mcq`
- [ ] `JS-031` | `CORE` | `Math.round()`, `Math.floor()`, `Math.ceil()`, `Math.trunc()` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`, `fix-bug`
- [ ] `JS-032` | `STANDARD` | `Math.abs()`, `Math.min()`, `Math.max()`, `Math.pow()`, `Math.sqrt()` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`
- [ ] `JS-033` | `STANDARD` | `Math.random()` range (`[0, 1)`) and scaling to an integer range | Styles: `fill-blank`, `mcq`, `fix-bug`, `predict-output`
- [ ] `JS-034` | `STANDARD` | `Number()`, `parseInt()`, `parseFloat()`, `.toFixed()` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `spot-line`
- [ ] `JS-035` | `STANDARD` | `Number.isNaN()` vs `isNaN()` and `Number.isInteger()` | Styles: `predict-output`, `mcq`, `true-or-myth`

### 1.5 Strings
- [ ] `JS-036` | `CORE` | Single quotes, double quotes, backticks, and escape characters (`\n`, `\t`, `\'`, `\"`, `\\`) | Styles: `predict-output`, `fix-bug`, `spot-line`, `fill-blank`, `mcq`
- [ ] `JS-037` | `CORE` | Template literals (`${expr}`) and multi-line strings | Styles: `predict-output`, `fill-blank`, `refactor-pick`, `fix-bug`, `mcq`
- [ ] `JS-038` | `CORE` | String concatenation vs. numeric addition (`"5" + 3` vs `"5" - 3`) | Styles: `predict-output`, `mcq`, `true-or-myth`, `spot-line`, `fill-blank`
- [ ] `JS-039` | `CORE` | `.length`, bracket indexing `str[i]`, `.charAt()` | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`, `edge-case-hunt`
- [ ] `JS-040` | `CORE` | `.slice()` and `.substring()` | Styles: `predict-output`, `fill-blank`, `mcq`, `fix-bug`, `match-nodes`
- [ ] `JS-041` | `CORE` | `.indexOf()`, `.includes()`, `.startsWith()`, `.endsWith()` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`, `fix-bug`
- [ ] `JS-042` | `STANDARD` | `.toUpperCase()`, `.toLowerCase()`, `.trim()` | Styles: `predict-output`, `fill-blank`, `fix-bug`, `match-nodes`
- [ ] `JS-043` | `STANDARD` | `.replace()`, `.replaceAll()`, `.split()`, `.repeat()`, `.padStart()`, `.padEnd()` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`
- [ ] `JS-044` | `CORE` | Immutability of strings (`str[0] = "X"` has no effect) | Styles: `predict-output`, `true-or-myth`, `spot-line`, `fix-bug`, `short-answer`
- [ ] `JS-045` | `STANDARD` | Comparing strings lexicographically (`"a" < "b"`, `"10" < "2"`) | Styles: `predict-output`, `true-or-myth`, `mcq`

### 1.6 Booleans, Comparison & Logic
- [ ] `JS-046` | `CORE` | Strict equality (`===`, `!==`) vs. loose equality (`==`, `!=`) | Styles: `predict-output`, `fix-bug`, `spot-line`, `true-or-myth`, `mcq`
- [ ] `JS-047` | `STANDARD` | Relational operators (`<`, `>`, `<=`, `>=`) | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`
- [ ] `JS-048` | `CORE` | Logical operators (`&&`, `||`, `!`) and double negation (`!!`) | Styles: `predict-output`, `fill-blank`, `mcq`, `fix-bug`, `true-or-myth`
- [ ] `JS-049` | `CORE` | Short-circuit evaluation (`&&` and `||` returning operand values) | Styles: `predict-output`, `mcq`, `fill-blank`, `spot-line`, `short-answer`
- [ ] `JS-050` | `CORE` | Complete falsy list (`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`) & truthy values (`"0"`, `"false"`, `[]`, `{}`) | Styles: `mcq`, `match-nodes`, `predict-output`, `true-or-myth`, `edge-case-hunt`
- [ ] `JS-051` | `STANDARD` | Nullish coalescing (`??`) vs. logical OR (`||`) at intro level | Styles: `predict-output`, `fill-blank`, `refactor-pick`, `mcq`
- [ ] `JS-052` | `STANDARD` | Optional chaining (`?.`) at intro level | Styles: `predict-output`, `fill-blank`, `fix-bug`, `mcq`
- [ ] `JS-053` | `STANDARD` | `NaN !== NaN` and comparing different types | Styles: `predict-output`, `true-or-myth`, `spot-line`, `mcq`

### 1.7 Conditionals
- [ ] `JS-054` | `CORE` | `if`, `else if`, `else` and branch order | Styles: `predict-output`, `arrange-code`, `fix-bug`, `spot-line`, `fill-blank`
- [ ] `JS-055` | `STANDARD` | Nested `if` vs. guard-style early checks | Styles: `refactor-pick`, `predict-output`, `arrange-code`, `mcq`
- [ ] `JS-056` | `CORE` | Ternary operator (`cond ? a : b`) | Styles: `predict-output`, `fill-blank`, `refactor-pick`, `fix-bug`, `mcq`
- [ ] `JS-057` | `CORE` | `switch` (`case`, `break`, `default`, fall-through trap) | Styles: `predict-output`, `spot-line`, `fix-bug`, `fill-blank`, `mcq`
- [ ] `JS-058` | `CORE` | Common conditional traps (`=` vs `==` in `if`, missing `{}` braces, missing `break`) | Styles: `spot-line`, `fix-bug`, `predict-output`, `read-error`, `mcq`

### 1.8 Loops
- [ ] `JS-059` | `CORE` | `for` loop anatomy (init, condition, update) & counting up/down | Styles: `predict-output`, `fill-blank`, `fix-bug`, `spot-line`, `arrange-code`
- [ ] `JS-060` | `CORE` | `while` and `do...while` loops | Styles: `predict-output`, `fill-blank`, `mcq`, `spot-line`, `fix-bug`
- [ ] `JS-061` | `CORE` | `for...of` (iterating arrays and strings) | Styles: `predict-output`, `fill-blank`, `refactor-pick`, `fix-bug`, `mcq`
- [ ] `JS-062` | `STANDARD` | `for...in` on objects and why to avoid it on arrays | Styles: `predict-output`, `true-or-myth`, `spot-line`, `mcq`
- [ ] `JS-063` | `CORE` | `break` and `continue` | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`, `mcq`
- [ ] `JS-064` | `STANDARD` | Nested loops and tracing total iterations | Styles: `predict-output`, `complexity-call`, `fill-blank`, `mcq`
- [ ] `JS-065` | `CORE` | Off-by-one errors (`<=` vs `<` with `.length`) and infinite loop recognition | Styles: `spot-line`, `fix-bug`, `predict-output`, `edge-case-hunt`, `mcq`
- [ ] `JS-066` | `STANDARD` | Loop variable scope with `let` vs `var` (intro) | Styles: `predict-output`, `spot-line`, `mcq`
- [ ] `JS-067` | `RECOGNITION` | Loop labels recognition | Styles: `mcq`, `predict-output`

### 1.9 Functions & Callbacks (Intro)
- [ ] `JS-068` | `CORE` | Function declaration vs. function expression | Styles: `fill-blank`, `mcq`, `predict-output`, `match-nodes`, `fix-bug`
- [ ] `JS-069` | `CORE` | Arrow functions (concise implicit return vs. block body `{ return ... }`) | Styles: `predict-output`, `fix-bug`, `spot-line`, `fill-blank`, `refactor-pick`
- [ ] `JS-070` | `CORE` | Parameters vs. arguments, missing arguments (`undefined`), default parameters | Styles: `predict-output`, `fill-blank`, `fix-bug`, `edge-case-hunt`, `mcq`
- [ ] `JS-071` | `CORE` | `return` values vs. `console.log()` (missing `return` returns `undefined`) | Styles: `predict-output`, `spot-line`, `fix-bug`, `short-answer`, `mcq`
- [ ] `JS-072` | `STANDARD` | Rest parameters (`...args`) intro | Styles: `predict-output`, `fill-blank`, `mcq`, `fix-bug`
- [ ] `JS-073` | `STANDARD` | Global vs. local function scope & primitive parameter passing (pass-by-value) | Styles: `predict-output`, `true-or-myth`, `mcq`, `spot-line`
- [ ] `JS-074` | `RECOGNITION` | Simple recursion recognition (base case + recursive call) | Styles: `predict-output`, `spot-line`, `mcq`
- [ ] `JS-075` | `CORE` | Functions as values & passing a callback (`fn` vs `fn()` mistake) | Styles: `predict-output`, `spot-line`, `fix-bug`, `mcq`, `true-or-myth`
- [ ] `JS-076` | `CORE` | Callbacks with `forEach`, `map`, `filter` (recognition & basic tracing) | Styles: `predict-output`, `fill-blank`, `match-nodes`, `fix-bug`, `mcq`
- [ ] `JS-077` | `STANDARD` | `setTimeout` and `setInterval` with a callback (simple tracing, no Promises) | Styles: `predict-output`, `fill-blank`, `spot-line`, `mcq`

### 1.10 Arrays (Basics)
- [ ] `JS-078` | `CORE` | Creating arrays, zero-based indexing, `.length`, out-of-range index (`undefined`) | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`, `edge-case-hunt`
- [ ] `JS-079` | `CORE` | `push`, `pop`, `shift`, `unshift` (mutation & return values) | Styles: `predict-output`, `match-nodes`, `fill-blank`, `fix-bug`, `mcq`
- [ ] `JS-080` | `CORE` | `includes`, `indexOf`, `join`, `concat`, `reverse` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`, `fix-bug`
- [ ] `JS-081` | `STANDARD` | `slice` (non-mutating) vs. `splice` (mutating) intro | Styles: `predict-output`, `true-or-myth`, `mcq`, `fix-bug`
- [ ] `JS-082` | `STANDARD` | `sort()` default lexicographical behavior trap (`[10, 2].sort()`) | Styles: `predict-output`, `true-or-myth`, `spot-line`, `mcq`
- [ ] `JS-083` | `STANDARD` | Array spread (`[...a, ...b]`), destructuring (`const [x, y] = arr`), nested arrays | Styles: `predict-output`, `fill-blank`, `fix-bug`, `mcq`
- [ ] `JS-084` | `STANDARD` | `Array.isArray()` and why `typeof [] === "object"` | Styles: `predict-output`, `mcq`, `true-or-myth`, `fill-blank`

### 1.11 Objects (Basics)
- [ ] `JS-085` | `CORE` | Object literals, dot (`.`) vs. bracket (`["key"]`) access, adding/updating/`delete` | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`, `mcq`
- [ ] `JS-086` | `CORE` | Nested objects, object methods, and `this` in object methods (intro) | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`, `mcq`
- [ ] `JS-087` | `STANDARD` | `Object.keys()`, `Object.values()`, `Object.entries()` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`
- [ ] `JS-088` | `STANDARD` | Shorthand property syntax, computed keys (`{ [k]: v }`), `in` / `hasOwnProperty` | Styles: `predict-output`, `fill-blank`, `refactor-pick`, `mcq`
- [ ] `JS-089` | `CORE` | Object/array references vs. copies (mutating shared reference) | Styles: `predict-output`, `true-or-myth`, `spot-line`, `fix-bug`, `short-answer`
- [ ] `JS-090` | `STANDARD` | Object destructuring (`const { name } = user`) and optional chaining (`user?.address?.city`) | Styles: `predict-output`, `fill-blank`, `fix-bug`, `mcq`

### 1.12 Type Conversion, Dates, JSON, Errors & Modern Syntax
- [ ] `JS-091` | `CORE` | Explicit conversion (`String()`, `Number()`, `Boolean()`, `.toString()`) & unary `+` | Styles: `predict-output`, `match-nodes`, `fill-blank`, `mcq`, `edge-case-hunt`
- [ ] `JS-092` | `CORE` | `JSON.stringify()` and `JSON.parse()` basics + JSON syntax rules (double quotes, no trailing commas) | Styles: `predict-output`, `spot-line`, `fix-bug`, `read-error`, `true-or-myth`
- [ ] `JS-093` | `RECOGNITION` | `new Date()` recognition | Styles: `mcq`, `predict-output`
- [ ] `JS-094` | `CORE` | Reading `ReferenceError`, `TypeError`, `SyntaxError` messages & common causes | Styles: `read-error`, `match-nodes`, `spot-line`, `fix-bug`, `mcq`
- [ ] `JS-095` | `RECOGNITION` | `try / catch` block recognition and `import/export` vs `require` recognition | Styles: `mcq`, `match-nodes`, `arrange-code`

---

## 2. HTML (`html`)

- [ ] `HTML-001` | `CORE` | Document structure (`<!DOCTYPE html>`, `<html>`, `<head>`, `<body>`, `<meta charset>`, viewport `<meta>`, `<title>`) | Styles: `arrange-code`, `fill-blank`, `spot-line`, `fix-bug`, `match-nodes`
- [ ] `HTML-002` | `STANDARD` | HTML comments (`<!-- -->`) & whitespace collapsing | Styles: `predict-output`, `spot-line`, `fix-bug`, `mcq`
- [ ] `HTML-003` | `CORE` | Text & content tags (`h1`–`h6`, `p`, `br`, `hr`, `strong`/`em`, `span`, `div`, `pre`, `code`, `blockquote`) | Styles: `match-nodes`, `mcq`, `fill-blank`, `fix-bug`, `refactor-pick`
- [ ] `HTML-004` | `STANDARD` | Block vs. inline elements, nesting rules, void/self-closing elements, entities (`&lt;`, `&amp;`, `&nbsp;`) | Styles: `true-or-myth`, `spot-line`, `fix-bug`, `match-nodes`
- [ ] `HTML-005` | `STANDARD` | Lists (`ul`, `ol`, `li`, nested lists, `dl` recognition) | Styles: `arrange-code`, `fix-bug`, `spot-line`, `mcq`
- [ ] `HTML-006` | `CORE` | Links & media (`a` with `href`/`target`/`rel`, absolute vs relative URLs, `#id` anchors, `img` `src`/`alt`, `audio`/`video` recognition) | Styles: `fill-blank`, `fix-bug`, `spot-line`, `match-nodes`, `mcq`
- [ ] `HTML-007` | `STANDARD` | Tables (`table`, `thead`, `tbody`, `tr`, `th`, `td`, `colspan`/`rowspan`) | Styles: `arrange-code`, `fill-blank`, `spot-line`, `mcq`
- [ ] `HTML-008` | `CORE` | Forms (`form` `action`/`method`, `input` types, `label` `for`/`id`, `button` `type`, `select`/`option`, `textarea`, `name`/`value`/`placeholder`/`required`/`disabled`/`readonly`) | Styles: `fill-blank`, `fix-bug`, `spot-line`, `arrange-code`, `match-nodes`
- [ ] `HTML-009` | `STANDARD` | Form `GET` vs `POST` at intro level | Styles: `mcq`, `true-or-myth`, `match-nodes`
- [ ] `HTML-010` | `CORE` | Semantic tags (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) | Styles: `match-nodes`, `refactor-pick`, `add-component`, `mcq`, `short-answer`
- [ ] `HTML-011` | `CORE` | `id` vs `class`, `style`, `data-*`, `hidden`, boolean attributes, `id` uniqueness | Styles: `spot-line`, `fix-bug`, `true-or-myth`, `match-nodes`, `mcq`
- [ ] `HTML-012` | `STANDARD` | Linking CSS (`<link rel="stylesheet">`) & `<script src>` placement (`defer` vs `async` recognition) | Styles: `fill-blank`, `arrange-code`, `spot-line`, `mcq`
- [ ] `HTML-013` | `CORE` | Accessibility basics (`alt` text, form `label`, heading order, semantic landmarks) | Styles: `spot-line`, `fix-bug`, `refactor-pick`, `mcq`, `true-or-myth`
- [ ] `HTML-014` | `STANDARD` | HTML vs. JSX differences (`class` vs `className`, `for` vs `htmlFor`, self-closing tags) | Styles: `match-nodes`, `fix-bug`, `spot-line`, `mcq`

---

## 3. CSS (`css`)

- [ ] `CSS-001` | `CORE` | CSS syntax (rule, selector, declaration, property, value, `;`, `/* */`) & inline vs `<style>` vs external file | Styles: `spot-line`, `fix-bug`, `fill-blank`, `match-nodes`, `mcq`
- [ ] `CSS-002` | `CORE` | Selectors: element, `.class`, `#id`, `*`, grouping (`,`), descendant (` `), child (`>`), `+`, `~`, attribute `[attr]`, `:hover`/`:focus`/`:active`/`:nth-child`, `::before`/`::after` | Styles: `match-nodes`, `predict-output`, `fill-blank`, `spot-line`, `mcq`
- [ ] `CSS-003` | `CORE` | Specificity, cascade order, inheritance, and `!important` (recognition) | Styles: `predict-output`, `mcq`, `true-or-myth`, `spot-line`, `short-answer`
- [ ] `CSS-004` | `CORE` | Units & values (`px`, `%`, `em`, `rem`, `vw`, `vh`, `auto`), colors (`hex`, `rgb`/`rgba`, `hsl`, `opacity`), CSS variables (`--var`, `var()`) | Styles: `match-nodes`, `fill-blank`, `predict-output`, `fix-bug`, `mcq`
- [ ] `CSS-005` | `STANDARD` | Text & fonts (`font-family`, `font-size`, `font-weight`, `line-height`, `text-align`, `text-decoration`, `color`) | Styles: `match-nodes`, `fill-blank`, `fix-bug`, `mcq`
- [ ] `CSS-006` | `CORE` | Box model (`content`, `padding`, `border`, `margin`, `width`/`height`, `box-sizing: border-box`, margin collapse, `overflow`) | Styles: `predict-output`, `fill-blank`, `fix-bug`, `true-or-myth`, `match-nodes`
- [ ] `CSS-007` | `CORE` | Display & positioning (`block`, `inline`, `inline-block`, `none`, `visibility`, `static`/`relative`/`absolute`/`fixed`/`sticky`, `top/left`, `z-index`, `float` recognition) | Styles: `match-nodes`, `mcq`, `fix-bug`, `spot-line`, `predict-output`
- [ ] `CSS-008` | `CORE` | Flexbox (`display: flex`, `flex-direction`, `justify-content`, `align-items`, `align-content`, `flex-wrap`, `gap`, `flex-grow/shrink/basis`, `align-self`, `order`, centering) | Styles: `fill-blank`, `match-nodes`, `fix-bug`, `predict-output`, `mcq`
- [ ] `CSS-009` | `STANDARD` | Grid intro (`display: grid`, `grid-template-columns/rows`, `fr` unit, `gap`) | Styles: `fill-blank`, `predict-output`, `match-nodes`, `mcq`
- [ ] `CSS-010` | `STANDARD` | Backgrounds, borders & depth (`background-color/image/size/position`, `border`, `border-radius`, `box-shadow`, `opacity`) | Styles: `match-nodes`, `fill-blank`, `fix-bug`, `mcq`
- [ ] `CSS-011` | `STANDARD` | Motion intro (`transition`, `:hover` effects, `transform: translate/scale/rotate`, `@keyframes` recognition) | Styles: `fill-blank`, `fix-bug`, `match-nodes`, `mcq`
- [ ] `CSS-012` | `STANDARD` | Responsive design (mobile-first, `@media (min-width / max-width)`, responsive images) | Styles: `fill-blank`, `fix-bug`, `true-or-myth`, `mcq`
- [ ] `CSS-013` | `STANDARD` | CSS debugging (DevTools inspection, missing `;`, missing units like `20` instead of `20px`, specificity surprises) | Styles: `spot-line`, `fix-bug`, `read-error`, `mcq`

---

## 4. Browser & DOM Basics (`browser-dom`)

- [ ] `DOM-001` | `STANDARD` | DOM tree vocabulary (`node`, `element`, `parent`, `child`, `sibling`) | Styles: `match-nodes`, `mcq`, `true-or-myth`
- [ ] `DOM-002` | `CORE` | Selecting elements (`getElementById`, `querySelector`, `querySelectorAll`) | Styles: `fill-blank`, `fix-bug`, `spot-line`, `match-nodes`, `mcq`
- [ ] `DOM-003` | `CORE` | `textContent` vs `innerHTML` (and XSS caution with `innerHTML`) | Styles: `predict-output`, `refactor-pick`, `true-or-myth`, `spot-line`, `mcq`
- [ ] `DOM-004` | `CORE` | Changing styles & classes (`el.style`, `classList.add/remove/toggle`), attributes, `createElement` + `appendChild` | Styles: `fill-blank`, `arrange-code`, `fix-bug`, `spot-line`, `mcq`
- [ ] `DOM-005` | `CORE` | Events (`addEventListener`, `click`, `input`, `submit`, `keydown`), `event` object basics, `event.preventDefault()`, reading form `.value` | Styles: `fill-blank`, `fix-bug`, `spot-line`, `arrange-code`, `mcq`
- [ ] `DOM-006` | `STANDARD` | Script placement (`<head>` with `defer` vs bottom of `<body>`) and browser console | Styles: `read-error`, `spot-line`, `fix-bug`, `mcq`
- [ ] `DOM-007` | `CORE` | Web fundamentals: client vs server, request/response, URL parts (`protocol`, `host`, `port`, `path`, `query`, `hash`), `localhost`, API, JSON, HTTP | Styles: `match-nodes`, `fill-blank`, `mcq`, `true-or-myth`, `short-answer`

---

## 5. React (`react`)

- [ ] `REACT-001` | `STANDARD` | What React is, what a component is, Capitalized component naming rule | Styles: `mcq`, `spot-line`, `fix-bug`, `true-or-myth`
- [ ] `REACT-002` | `CORE` | JSX syntax rules (single root / `<>...</>`, `className`, self-closing tags, camelCase attributes, `{expr}`, `{/* comment */}`) | Styles: `spot-line`, `fix-bug`, `match-nodes`, `fill-blank`, `mcq`
- [ ] `REACT-003` | `CORE` | Reading simple function components, rendering expressions, & predicting output | Styles: `predict-output`, `fill-blank`, `spot-line`, `fix-bug`, `mcq`
- [ ] `REACT-004` | `CORE` | Props as read-only inputs (`props.name` / `{ name }`) | Styles: `predict-output`, `fill-blank`, `fix-bug`, `true-or-myth`, `mcq`
- [ ] `REACT-005` | `CORE` | Conditional rendering with ternary (`? :`) and `&&` (including `0 && ...` trap) | Styles: `predict-output`, `spot-line`, `fix-bug`, `fill-blank`, `mcq`
- [ ] `REACT-006` | `STANDARD` | Rendering lists with `.map()` and `key` recognition | Styles: `fill-blank`, `spot-line`, `fix-bug`, `mcq`
- [ ] `REACT-007` | `STANDARD` | Event handlers (`onClick={handleClick}` vs `onClick={handleClick()}` trap) | Styles: `spot-line`, `fix-bug`, `predict-output`, `mcq`
- [ ] `REACT-008` | `RECOGNITION` | State vocabulary & `const [count, setCount] = useState(0)` shape recognition | Styles: `mcq`, `fill-blank`, `true-or-myth`
- [ ] `REACT-009` | `RECOGNITION` | Vite React project file/folder structure (`index.html`, `src/main.jsx`, `src/App.jsx`, `package.json`) | Styles: `match-nodes`, `mcq`

---

## 6. Node.js (`node`)

- [ ] `NODE-001` | `STANDARD` | What Node.js is, running `node file.js`, REPL, `console` vs browser `window`/`document` | Styles: `mcq`, `true-or-myth`, `read-error`, `command-type`
- [ ] `NODE-002` | `STANDARD` | Terminal basics (`cd`, `ls`, `mkdir`, `pwd`) | Styles: `match-nodes`, `command-type`, `fill-blank`, `mcq`
- [ ] `NODE-003` | `RECOGNITION` | `process.argv` recognition & `require` (CommonJS) vs `import` (ESM) | Styles: `mcq`, `match-nodes`, `true-or-myth`
- [ ] `NODE-004` | `RECOGNITION` | Built-in modules by name (`fs`, `path`, `os`, `http`) | Styles: `match-nodes`, `mcq`
- [ ] `NODE-005` | `CORE` | `npm` vs `node`, `npm init`, `package.json` fields (`name`, `scripts`, `dependencies`, `devDependencies`), `npm install`, `node_modules`, `.gitignore` | Styles: `match-nodes`, `command-type`, `fill-blank`, `spot-line`, `true-or-myth`
- [ ] `NODE-006` | `STANDARD` | Environment variable recognition (`process.env`, why `.env` is ignored in Git) | Styles: `mcq`, `true-or-myth`, `spot-line`

---

## 7. Express (`express`)

- [ ] `EXP-001` | `CORE` | Minimal Express app (`express()`, `app.get()`, `app.listen(port)`), `req` and `res` basics | Styles: `arrange-code`, `fill-blank`, `spot-line`, `fix-bug`, `mcq`
- [ ] `EXP-002` | `STANDARD` | `res.send()` vs `res.json()`, route paths, testing in browser on `localhost:port`, intro error messages (`Cannot GET /...`, `EADDRINUSE`) | Styles: `match-nodes`, `read-error`, `mcq`, `true-or-myth`
- [ ] `EXP-003` | `CORE` | HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) & typical meanings | Styles: `match-nodes`, `mcq`, `fill-blank`, `true-or-myth`, `short-answer`
- [ ] `EXP-004` | `CORE` | HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`) | Styles: `match-nodes`, `mcq`, `fill-blank`, `read-error`, `short-answer`

---

## 8. MongoDB (`mongo`)

- [ ] `MONGO-001` | `CORE` | Database vs. Collection vs. Document (and spreadsheet analogy: sheet/table/row) | Styles: `match-nodes`, `mcq`, `true-or-myth`, `short-answer`
- [ ] `MONGO-002` | `CORE` | Document structure (JSON/BSON look), `_id` field, fields & types, collection naming | Styles: `spot-line`, `fix-bug`, `mcq`, `true-or-myth`, `fill-blank`
- [ ] `MONGO-003` | `STANDARD` | Basic CRUD vocabulary (`insert`, `find`, `update`, `delete`) & simple query filter `{ name: "Asha" }` | Styles: `match-nodes`, `query-builder`, `fill-blank`, `mcq`
- [ ] `MONGO-004` | `RECOGNITION` | What Mongoose is & Atlas vs. local MongoDB (vocabulary) | Styles: `mcq`, `match-nodes`, `true-or-myth`

---

## 9. DSA-lite (`dsa-lite`)

- [ ] `DSA-001` | `CORE` | Tracing loops over arrays: counting matching items & summing values | Styles: `predict-output`, `fill-blank`, `fix-bug`, `spot-line`, `arrange-code`
- [ ] `DSA-002` | `CORE` | Finding min / max in an array | Styles: `predict-output`, `fill-blank`, `fix-bug`, `spot-line`, `edge-case-hunt`
- [ ] `DSA-003` | `STANDARD` | Reversing a string or array & checking palindromes | Styles: `predict-output`, `arrange-code`, `fill-blank`, `fix-bug`
- [ ] `DSA-004` | `STANDARD` | Simple frequency counting with an object (`counts[x] = (counts[x] || 0) + 1`) | Styles: `predict-output`, `fill-blank`, `fix-bug`, `spot-line`
- [ ] `DSA-005` | `STANDARD` | FizzBuzz-style multi-condition divisibility (`% 15` / `% 3 && % 5` ordering trap) | Styles: `predict-output`, `spot-line`, `fix-bug`, `arrange-code`
- [ ] `DSA-006` | `STANDARD` | Basic time-cost intuition ("how many times does this loop run?") | Styles: `predict-output`, `complexity-call`, `mcq`, `true-or-myth`

---

## 10. Deploy, System Design & Security Vocabulary (`deploy-system-security`)

- [ ] `INFRA-001` | `STANDARD` | Server, client, database, API, and port vocabulary | Styles: `match-nodes`, `mcq`, `fill-blank`, `true-or-myth`
- [ ] `INFRA-002` | `STANDARD` | What "deploy" means, dev vs. production, frontend vs. backend, request/response cycle | Styles: `match-nodes`, `workflow-design`, `mcq`, `true-or-myth`
- [ ] `INFRA-003` | `STANDARD` | Learner Security basics: HTTPS vs. HTTP, keeping secrets/API keys out of client code & Git | Styles: `spot-line`, `true-or-myth`, `mcq`, `short-answer`

---

## Deferred to Intern+ / Junior+ (Out of Scope for `learner`)

- Promises (`.then`, `.catch`, `.finally`), `async/await`, `Promise.all`, microtask queue
- Closures, lexical environments in depth, `bind`/`call`/`apply`, prototypes & classes
- React `useState` functional updates, `useEffect` dependency arrays, custom hooks, Context API
- Express middleware chains, `next()`, body-parser internals, router modules, CORS setup
- MongoDB indexes, aggregation pipelines, Mongoose schemas/validation, transactions
- Auth implementation (JWT signing/verification, `bcrypt`, `httpOnly` cookies, RBAC)
- Unit/integration testing frameworks (Vitest/Jest/React Testing Library)
- Dockerfiles, Docker Compose, Nginx, PM2, CI/CD pipelines, Kubernetes
- Graph/tree/DP algorithms, Big-O formal proofs, caching/sharding/queues
