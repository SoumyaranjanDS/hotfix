# Hotfix Question Styles Reference

## A. Introduction & Core Rule

This document is the single source of truth for all question **styles** in **Hotfix** — how each style is stored, rendered, interacted with, graded, and rewarded with XP. All **19 styles** are part of the unified launch scope (no separate `v1` vs. `v2` rollout).

> **Core Rule — Styles Are Level-Independent**
> A **style** defines only the interaction format, grading mechanics, and complexity multiplier of a post. Every style is universal and available across all categories and all career levels (`Learner` through `Staff/Architect`). Levels and categories govern only **question content, topic, and difficulty** — never style definitions. Do not couple a style to a specific level.

---

## B. Summary Table

| `id` | Display Name | One-Line Description | Input Type | Grading Type | Complexity Tier (XP) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `mcq` | Multiple Choice | Pick one (or multiple) options from 3–4 choices. | Tap (single or multi-select) | Exact match / Set match | Tier 1 (`1.0x`) | `active` |
| `predict-output` | Predict the Output | Read a snippet and type its exact output without options. | Typed text (code/OS keyboard) | Normalized match | Tier 3 (`1.5x`) | `active` |
| `fill-blank` | Fill in the Blank | Complete 1–3 gaps in code or text via typing or word bank. | Typed text or tap chips | Normalized / Ordered match | Tier 2 (`1.25x` bank) / Tier 3 (`1.5x` typed) | `active` |
| `short-answer` | Short Answer | Write a concise one-line explanation or answer. | Typed text | Keyword/rule + optional AI match | Tier 3 (`1.5x`) | `active` |
| `fix-bug` | Fix the Bug | Edit broken code or select and rewrite the faulty line. | Tap line + typed text | Test-based / Normalized match | Tier 4 (`1.75x`) | `active` |
| `arrange-code` | Arrange the Code | Reorder jumbled code lines into the correct sequence. | Drag-sort / tap-reorder | Order match (partial credit) | Tier 2 (`1.25x`) | `active` |
| `spot-line` | Spot the Broken Line | Tap the single buggy line in a snippet without editing it. | Tap line | Exact match | Tier 1 (`1.0x`) | `active` |
| `match-nodes` | Match the Nodes | Connect left-column items to right-column items, or review pre-wired links. | Tap-to-link / drag / tap-toggle | Set/edge match (per link) | Tier 2 (`1.25x` review) / Tier 3 (`1.5x` connect) | `active` |
| `workflow-design` | Workflow Design | Assemble and connect architecture or lifecycle blocks into a flow. | Drag-place + draw-connection | Graph / topology match | Tier 4 (`1.75x`) | `active` |
| `add-component` | Add Component | Place or select the missing piece in a code or component tree. | Tap slot / drag-drop | Exact / Structural match | Tier 2 (`1.25x`) | `active` |
| `true-or-myth` | True or Myth | Judge a confident engineering claim as true or myth. | Swipe left/right or tap | Exact match | Tier 1 (`1.0x`) | `active` |
| `read-error` | Read the Error | Inspect a stack trace or log and pinpoint the root cause. | Tap / typed text | Exact or normalized match | Tier 2 (`1.25x`) | `active` |
| `complexity-call` | Complexity Call | Identify the time or space complexity of a given snippet. | Tap / chip pick | Exact match | Tier 1 (`1.0x`) | `active` |
| `refactor-pick` | Refactor Pick | Compare two implementations and pick the cleaner or safer one. | Tap card | Exact match | Tier 1 (`1.0x`) | `active` |
| `query-builder` | Query Builder | Assemble a database query from modular clauses and operators. | Tap-assemble / drag-order | Normalized / AST / result match | Tier 2 (`1.25x`) | `active` |
| `command-type` | Command Type | Type the exact CLI command for a given scenario. | Typed text | Normalized / flag-set match | Tier 3 (`1.5x`) | `active` |
| `edge-case-hunt` | Edge-Case Hunt | Supply an input that breaks or falsifies a shown function. | Typed text | Test-based (property/eval) | Tier 4 (`1.75x`) | `active` |
| `speed-round` | Speed Round | Complete 5 rapid-fire mini-questions within 60 seconds. | Mixed (reuses other styles) | Composite per-item match | Tier 5 (`2.0x`) | `active` |
| `boss-post` | Boss Post | Multi-step level-up challenge combining several styles. | Mixed (multi-step) | Step-by-step composite | Tier 5 (`2.5x`) | `active` |

---

## C. Style Specifications

---

### 1. `mcq` — Multiple Choice

- **id & Display Name:** `mcq` — Multiple Choice
- **Purpose / What Skill It Tests:** Quick recognition, concept discrimination, trade-off evaluation, and spotting subtle differences across plausible choices.
- **How the User Interacts:** One-handed vertical thumb tap on 3–4 full-width option tiles. In single-correct mode, tapping an option submits immediately (or highlights and confirms, depending on card mode). In multi-correct mode, the user toggles multiple checkboxes and taps a primary `Check` button.
- **Input Type:** Tap (single-select or multi-select toggle).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<ticket or question text>",
    "code": "<optional snippet or null>",
    "language": "<optional language tag>",
    "multiSelect": false,
    "options": [
      { "id": "opt_a", "label": "<option text>" },
      { "id": "opt_b", "label": "<option text>" },
      { "id": "opt_c", "label": "<option text>" }
    ],
    "correctOptionIds": ["opt_b"]
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - Single-select: **Exact match** (`selectedId === correctOptionIds[0]`).
  - Multi-select: **Set match** (order-independent equality between `selectedIds` set and `correctOptionIds` set).
  - Normalization: Trim whitespace on IDs; deduplicate `selectedIds`.
- **Partial-Credit Rules:** None for single-select. For `multiSelect: true`, partial credit = `(correctSelected - wrongSelected) / totalCorrect`, clamped to `[0, 1]` (or binary pass/fail if strict mode is enabled on the question).
- **Feedback Hooks:** `selectedOptionId(s)`, `correctOptionIds`, `missedOptionIds`, `wronglyPickedIds`, plus persona reaction and one-line explanation.
- **Edge Cases & Accessibility Notes:** Support `role="radiogroup"` (single) and `role="group"` with `aria-checked` (multi). Shuffle option order on client render using a deterministic per-attempt seed if `shuffle: true`. Ensure tap targets are at least `44px` tall.
- **Status:** `active` (Tier 1 — `1.0x` XP)

---

### 2. `predict-output` — Predict the Output

- **id & Display Name:** `predict-output` — Predict the Output
- **Purpose / What Skill It Tests:** Mental execution, type coercion, scoping, async ordering, and precision without multiple-choice hints.
- **How the User Interacts:** Reads a short code block and types the expected output into a single-line or compact multi-line monospace input (with optional custom code keyboard symbols) and taps `Run / Check`.
- **Input Type:** Typed text.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<task instruction>",
    "code": "<code snippet>",
    "language": "<language tag>",
    "acceptedAnswers": ["<expected output 1>", "<expected output 2>"],
    "caseSensitive": true,
    "ignoreWhitespace": false
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Normalized match** against any entry in `acceptedAnswers`.
  - Normalization: Trim leading/trailing whitespace; normalize `\r\n` to `\n`; collapse internal runs of spaces when `ignoreWhitespace` is true; optionally normalize outer matching quotes (`'...'` vs `"..."`) if configured; apply `.toLowerCase()` when `caseSensitive` is false.
- **Partial-Credit Rules:** None (binary correct/incorrect).
- **Feedback Hooks:** `userOutput`, `expectedOutput`, `diffHint` (e.g. casing or quote mismatch), persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Disable OS autocorrect, autocapitalize, and smart quotes (`autocorrect="off"`, `autocapitalize="off"`, `spellcheck={false}`) so mobile keyboards do not corrupt code output. Announce validation errors via `aria-live="polite"`.
- **Status:** `active` (Tier 3 — `1.5x` XP)

---

### 3. `fill-blank` — Fill in the Blank

- **id & Display Name:** `fill-blank` — Fill in the Blank
- **Purpose / What Skill It Tests:** Syntax recall, API/method names, operator selection, and structural code completion.
- **How the User Interacts:** Sees code or prose with 1–3 inline numbered gaps (`{{0}}`, `{{1}}`). In **typed mode**, taps a gap to focus and types into it (Next button advances to the next gap). In **word-bank mode**, taps a word chip from a tray below to fill the active gap, or taps a filled gap to clear it.
- **Input Type:** Typed text or tap chips (word bank).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<task instruction>",
    "template": "<code or text containing {{0}}, {{1}} placeholders>",
    "language": "<optional language tag>",
    "inputMode": "typed | word-bank",
    "blanks": [
      { "index": 0, "acceptedAnswers": ["<val1>", "<val2>"], "caseSensitive": true },
      { "index": 1, "acceptedAnswers": ["<val3>"], "caseSensitive": true }
    ],
    "wordBank": ["<chip1>", "<chip2>", "<chip3>", "<distractor>"]
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Ordered per-blank normalized match**: every blank `i` must match one of `blanks[i].acceptedAnswers`.
  - Normalization per blank: Trim surrounding whitespace, disable smart-quote substitution, and fold case only when `caseSensitive: false`.
- **Partial-Credit Rules:** Fractional credit = `correctBlanksCount / totalBlanksCount` when 2–3 blanks are present; card highlights which specific blanks were wrong so the user can retry or review.
- **Feedback Hooks:** `blankResults` (per-index pass/fail), `userValues`, `expectedValues`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Each gap must have an explicit `aria-label="Blank 1 of N"`. Word-bank chips must support tap-to-place and tap-to-remove without requiring drag-and-drop. Handle narrow screens by wrapping long lines cleanly around inline inputs.
- **Status:** `active` (Tier 2 `1.25x` for `word-bank`; Tier 3 `1.5x` for `typed`)

---

### 4. `short-answer` — Short Answer

- **id & Display Name:** `short-answer` — Short Answer
- **Purpose / What Skill It Tests:** Concise technical articulation, root-cause naming, and trade-off reasoning in the user's own words.
- **How the User Interacts:** Reads a prompt/snippet and types a one-line response (e.g., 1–140 characters) with a live character counter, then taps `Submit`.
- **Input Type:** Typed text (single-line or auto-growing 2-line input).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<question text>",
    "code": "<optional snippet or null>",
    "maxLength": 140,
    "requiredKeywordGroups": [
      ["<synonym_a1>", "<synonym_a2>"],
      ["<synonym_b1>"]
    ],
    "forbiddenKeywords": ["<misconception_term>"],
    "rubricHint": "<reference rubric for AI-assisted grading>"
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Keyword/rule match** as the fast deterministic pass: response must contain at least one term from each group in `requiredKeywordGroups` and zero terms from `forbiddenKeywords`.
  - **AI-assisted grading** using `rubricHint` when enabled or when rule matching is borderline.
  - Normalization: Trim, lowercase, collapse repeated whitespace, strip punctuation except code-meaningful characters (`-`, `_`, `.`, `/`).
- **Partial-Credit Rules:** Fractional credit = `matchedGroups / totalGroups` if at least half of `requiredKeywordGroups` match; otherwise binary.
- **Feedback Hooks:** `matchedGroups`, `missingConcepts`, `sampleIdealAnswer`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Guard against empty/whitespace-only submissions. Provide clear placeholder guidance (`"In one short sentence..."`). Keep keyboard dismissal smooth on mobile so feedback is immediately visible.
- **Status:** `active` (Tier 3 — `1.5x` XP)

---

### 5. `fix-bug` — Fix the Bug

- **id & Display Name:** `fix-bug` — Fix the Bug
- **Purpose / What Skill It Tests:** Debugging, targeted code repair, and verifying behavior rather than only spotting errors.
- **How the User Interacts:** Views a short code block. Either (a) taps a line to unlock editing on that line and rewrites it using the code keyboard, or (b) edits directly in a compact code editor, then taps `Test Fix`.
- **Input Type:** Tap line + typed text (or direct inline code edit).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<bug ticket description>",
    "code": "<initial buggy code>",
    "language": "<language tag>",
    "editableLineIndices": [2],
    "validationMode": "test-cases | normalized-line",
    "testCases": [
      { "input": "<placeholder input>", "expected": "<placeholder output>" }
    ],
    "acceptedLineFixes": ["<valid fixed line 1>", "<valid fixed line 2>"]
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Test-based** (preferred when `validationMode: "test-cases"`): run sandboxed test cases against the user's patched snippet and verify all pass.
  - **Normalized match** (when `validationMode: "normalized-line"`): compare the edited line(s) against `acceptedLineFixes` after trimming, collapsing whitespace, and normalizing quotes/semicolons where flagged.
- **Partial-Credit Rules:** If `testCases` are used, fractional credit = `passedTests / totalTests` for XP (level-up accuracy requires all tests passing).
- **Feedback Hooks:** `editedLineIndex`, `failedTestCase` (actual vs expected), `passedCount`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Never execute untrusted code on the main thread or unsandboxed server; use isolated Worker/sandbox with strict timeout. Support a `Reset Line` button so mobile users can revert mistyped edits with one tap.
- **Status:** `active` (Tier 4 — `1.75x` XP)

---

### 6. `arrange-code` — Arrange the Code

- **id & Display Name:** `arrange-code` — Arrange the Code
- **Purpose / What Skill It Tests:** Execution order, middleware/hook ordering, async sequencing, and control-flow structure.
- **How the User Interacts:** Sees 4–7 shuffled code lines. Reorders them one-handedly by dragging a line's grip handle OR using tap-to-move / up-down quick-swap controls, then taps `Check Order`.
- **Input Type:** Drag-sort (with tap-swap fallback).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<task instruction>",
    "language": "<language tag>",
    "lines": [
      { "id": "line_1", "text": "<code line A>" },
      { "id": "line_2", "text": "<code line B>" },
      { "id": "line_3", "text": "<code line C>" }
    ],
    "correctOrder": ["line_2", "line_1", "line_3"],
    "equivalentOrders": []
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Order match**: `submittedOrder` equals `correctOrder` (or any sequence in `equivalentOrders` when multiple valid orderings exist).
  - Normalization: Compare canonical `line.id` arrays.
- **Partial-Credit Rules:** Positional accuracy = `correctlyPlacedCount / totalLines`. Lines in the exact right index highlight emerald while misplaced lines shake/highlight subtly.
- **Feedback Hooks:** `correctlyPlacedCount`, `firstMisplacedIndex`, `correctOrder`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Must not depend solely on pointer drag (which conflicts with vertical feed swipe-scroll on touch screens): lock vertical feed scroll while dragging a grip handle, AND provide accessible `Move Up` / `Move Down` or tap-source-then-tap-target controls with `aria-live` position announcements.
- **Status:** `active` (Tier 2 — `1.25x` XP)

---

### 7. `spot-line` — Spot the Broken Line

- **id & Display Name:** `spot-line` — Spot the Broken Line
- **Purpose / What Skill It Tests:** Code reading speed, bug localization, and spotting off-by-one, stale state, or security flaws under scan.
- **How the User Interacts:** Reads a numbered 4–10 line code block and taps directly on the single line containing the bug. Submitting happens on tap (or tap + `Confirm` if `confirmTap: true`).
- **Input Type:** Tap line.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<bug symptom or ticket>",
    "language": "<language tag>",
    "lines": [
      "<line 0>",
      "<line 1>",
      "<line 2>"
    ],
    "buggyLineIndices": [1]
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Exact match**: `tappedLineIndex` is included in `buggyLineIndices` (supports multiple valid indices if a bug spans two equivalent lines, though single-line is standard).
  - Normalization: Zero-based integer index comparison.
- **Partial-Credit Rules:** None (single tap).
- **Feedback Hooks:** `tappedLineIndex`, `buggyLineIndices`, line text of the faulty line, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Each line row must be at least `40–44px` tall with clear line numbers and `role="button"` / `aria-pressed`. Horizontal scrolling inside long code lines must not accidentally trigger a line tap.
- **Status:** `active` (Tier 1 — `1.0x` XP)

---

### 8. `match-nodes` — Match the Nodes

- **id & Display Name:** `match-nodes` — Match the Nodes
- **Purpose / What Skill It Tests:** Mental mapping between concepts, APIs, HTTP codes, hooks, errors, and architectures — both constructing links and auditing existing ones.
- **How the User Interacts:**
  - **Mode A (`connect`):** Two vertical columns (`leftNodes` and `rightNodes`). The user taps an item on the left, then taps its partner on the right (or drags a finger from a left anchor dot to a right anchor dot). An SVG bezier/line is drawn between connected pairs. Includes per-link tap-to-remove (`undo`), a `Clear All` button, and a `Check` button. Supports **1:1** and **one-to-many** links.
  - **Mode B (`review`):** Both columns are rendered with pre-drawn connection lines. Depending on `reviewGoal`, the user either taps the **wrong connections** directly to flag/strike them out, or picks the **single correct pre-wired configuration** from candidate sets, then taps `Check`.
- **Input Type:** Tap-left-then-tap-right / draw-connection (Mode A); tap-connection / tap-toggle (Mode B).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<matching instruction>",
    "mode": "connect | review",
    "cardinality": "one-to-one | one-to-many",
    "leftNodes": [
      { "id": "L1", "label": "<left item 1>" },
      { "id": "L2", "label": "<left item 2>" }
    ],
    "rightNodes": [
      { "id": "R1", "label": "<right item 1>" },
      { "id": "R2", "label": "<right item 2>" }
    ],
    "correctEdges": [
      { "from": "L1", "to": "R2" },
      { "from": "L2", "to": "R1" }
    ],
    "prewiredEdges": [
      { "id": "E1", "from": "L1", "to": "R1", "isWrong": true },
      { "id": "E2", "from": "L2", "to": "R2", "isWrong": true }
    ],
    "reviewGoal": "mark-wrong-edges | pick-correct-wiring"
  }
  ```
- **Answer-Checking Rules & Normalization:**
  - **Mode A (`connect`):** **Set match per connection** — normalize each edge to canonical `"from->to"` strings, deduplicate, and compare against `correctEdges`. In `one-to-one` mode, connecting a new partner to an already-used node replaces the old link; in `one-to-many` mode, multiple outgoing/incoming links are allowed up to `correctEdges` bounds.
  - **Mode B (`review`):** **Set match** on flagged `edge.id`s (for `mark-wrong-edges`) or **exact match** on selected wiring preset (for `pick-correct-wiring`).
- **Partial-Credit Rules:** Graded per connection: `(correctConnections - extraWrongConnections) / totalExpectedConnections`, clamped to `[0, 1]`. Each edge turns green (correct), red (wrong), or dashed amber (missed) on check.
- **Feedback Hooks:** `correctEdgeCount`, `wrongEdges`, `missedEdges`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:**
  - **Mobile UX for dense columns:** Keep columns capped at 4–6 items per screen, use compact 2-line max labels with color-coded anchor dots + subtle numbered badges so overlapping SVG lines remain readable, and prefer **tap-left-then-tap-right** as the primary touch gesture (drag-line optional) so it never fights vertical feed scrolling. Recompute SVG anchor coordinates on `ResizeObserver`.
  - **Accessibility:** Full keyboard/screen-reader support by allowing left-node selection + right-node pairing via standard buttons (`aria-pressed`, `aria-describedby="Connected to ..."`), never relying solely on canvas/SVG pointer dragging.
- **Status:** `active` (Tier 2 `1.25x` for `review`; Tier 3 `1.5x` for `connect`)

---

### 9. `workflow-design` — Workflow Design

- **id & Display Name:** `workflow-design` — Workflow Design
- **Purpose / What Skill It Tests:** End-to-end system flow, request lifecycles, auth sequences, and data pipelines.
- **How the User Interacts:** Places step blocks from a bottom tray onto a vertical/horizontal flow canvas and taps ports to connect them in sequence, then taps `Verify Flow`.
- **Input Type:** Tap-place / drag-place + tap-connect.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<architecture/flow goal>",
    "blocks": [
      { "id": "b1", "label": "<block A>" },
      { "id": "b2", "label": "<block B>" }
    ],
    "correctGraph": {
      "nodes": ["b1", "b2"],
      "edges": [{ "from": "b1", "to": "b2" }]
    }
  }
  ```
- **Answer-Checking Rules & Normalization:** **Graph / topology match** — verify required nodes are present and directed edges satisfy `correctGraph` (allowing equivalent parallel branches if defined).
- **Partial-Credit Rules:** Fraction of valid edges present minus invalid edges, clamped to `[0, 1]`.
- **Feedback Hooks:** `missingNodes`, `brokenEdges`, `cycleDetected`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Keep flow vertical on mobile (`top -> bottom`) to fit narrow viewports without horizontal panning. Provide tap-to-append and tap-to-connect controls for screen readers.
- **Status:** `active` (Tier 4 — `1.75x` XP)

---

### 10. `add-component` — Add Component

- **id & Display Name:** `add-component` — Add Component
- **Purpose / What Skill It Tests:** Architectural placement, component hierarchy, middleware insertion, and dependency boundaries.
- **How the User Interacts:** Views a code block or component tree with highlighted insertion slots (`+ Insert here`). Taps the target slot and picks the right component/snippet from a small tray.
- **Input Type:** Tap slot + tap item (or drag-drop).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<ticket requirement>",
    "treeOrCode": "<structure with slot markers>",
    "slots": ["slot_1", "slot_2", "slot_3"],
    "candidates": [
      { "id": "c1", "label": "<piece A>" },
      { "id": "c2", "label": "<piece B>" }
    ],
    "correctPlacement": { "slotId": "slot_2", "candidateId": "c1" }
  }
  ```
- **Answer-Checking Rules & Normalization:** **Exact match** on `(slotId, candidateId)` pair.
- **Partial-Credit Rules:** Optional `0.5` credit if the right candidate is placed in the wrong slot (or right slot with wrong candidate).
- **Feedback Hooks:** `chosenSlot`, `chosenCandidate`, `correctPlacement`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Clearly distinguish empty slots from filled slots with `aria-label`. Keep tree indentation compact on `375px` screens.
- **Status:** `active` (Tier 2 — `1.25x` XP)

---

### 11. `true-or-myth` — True or Myth

- **id & Display Name:** `true-or-myth` — True or Myth
- **Purpose / What Skill It Tests:** Myth-busting, fast intuition, and catching confident-sounding engineering misconceptions.
- **How the User Interacts:** Reads a bold statement card and swipes right (`True`) / left (`Myth`), or taps either of the two bottom action buttons.
- **Input Type:** Horizontal swipe or tap.
- **Question Payload Fields:**
  ```json
  {
    "statement": "<confident claim>",
    "isTrue": false
  }
  ```
- **Answer-Checking Rules & Normalization:** **Exact match** (`userChoice === isTrue`).
- **Partial-Credit Rules:** None.
- **Feedback Hooks:** `userChoice`, `isTrue`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Always pair horizontal swipe with explicit `True` / `Myth` tap buttons so users with motor impairments or reduced-motion preferences do not need to swipe. Avoid conflicting with browser back-swipe gestures near screen edges.
- **Status:** `active` (Tier 1 — `1.0x` XP)

---

### 12. `read-error` — Read the Error

- **id & Display Name:** `read-error` — Read the Error
- **Purpose / What Skill It Tests:** Log/stack-trace triage, identifying the failing frame, and diagnosing runtime/network errors.
- **How the User Interacts:** Scrolls a compact monospace log/stack trace, taps the key error line or picks the root cause from choices (or types the error code/symbol).
- **Input Type:** Tap line / tap option / typed text.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<incident summary>",
    "logOutput": "<monospace stack trace or log lines>",
    "responseMode": "tap-cause | tap-frame | typed",
    "options": [
      { "id": "cause_1", "label": "<cause A>" }
    ],
    "correctAnswer": "cause_1"
  }
  ```
- **Answer-Checking Rules & Normalization:** **Exact match** (for tap modes) or **normalized match** (trim, case-insensitive option for typed error names).
- **Partial-Credit Rules:** None.
- **Feedback Hooks:** `highlightedFrame`, `userAnswer`, `correctAnswer`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Wrap long stack-trace paths cleanly or allow horizontal scroll inside the log box without hijacking page scroll. Support high-contrast error highlighting.
- **Status:** `active` (Tier 2 — `1.25x` XP)

---

### 13. `complexity-call` — Complexity Call

- **id & Display Name:** `complexity-call` — Complexity Call
- **Purpose / What Skill It Tests:** Big-O time and space analysis of loops, recursion, and data-structure operations.
- **How the User Interacts:** Reads a snippet and taps the Big-O chip(s) for Time and/or Space complexity.
- **Input Type:** Tap chip(s).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<ask for time, space, or both>",
    "code": "<code snippet>",
    "language": "<language tag>",
    "askSpace": false,
    "choices": ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)"],
    "correctTime": "O(n log n)",
    "correctSpace": "O(1)"
  }
  ```
- **Answer-Checking Rules & Normalization:** **Exact match** on `time` (and `space` if `askSpace: true`). Normalize notation spacing (`O(n log n)`).
- **Partial-Credit Rules:** If both Time and Space are asked, `0.5` credit if one of the two is correct.
- **Feedback Hooks:** `selectedTime`, `selectedSpace`, `correctTime`, `correctSpace`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Render superscripts (`O(n²)`) visually while keeping screen-reader text clear (`"O of n squared"`).
- **Status:** `active` (Tier 1 — `1.0x` XP)

---

### 14. `refactor-pick` — Refactor Pick

- **id & Display Name:** `refactor-pick` — Refactor Pick
- **Purpose / What Skill It Tests:** Code quality, readability, immutability, security hygiene, and performance-aware refactoring.
- **How the User Interacts:** Switches between or views two stacked/tabbed code cards (`Version A` vs `Version B`) and taps `Pick A` or `Pick B`.
- **Input Type:** Tap card / tab toggle + tap.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<goal, e.g. safer or cleaner>",
    "language": "<language tag>",
    "versionA": "<code A>",
    "versionB": "<code B>",
    "correctVersion": "B"
  }
  ```
- **Answer-Checking Rules & Normalization:** **Exact match** (`selectedVersion === correctVersion`).
- **Partial-Credit Rules:** None.
- **Feedback Hooks:** `selectedVersion`, `correctVersion`, key diff line, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** On mobile, use stacked cards or a `Version A | Version B` segmented toggle rather than side-by-side columns so code remains readable without tiny fonts.
- **Status:** `active` (Tier 1 — `1.0x` XP)

---

### 15. `query-builder` — Query Builder

- **id & Display Name:** `query-builder` — Query Builder
- **Purpose / What Skill It Tests:** Constructing database queries, filters, aggregations, and joins from building blocks.
- **How the User Interacts:** Sees a target data requirement and taps clause/operator chips (e.g., `$match`, `$gt`, `SELECT`, `WHERE`) to assemble the query in a preview bar, with tap-to-remove.
- **Input Type:** Tap-assemble / drag-order.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<data requirement>",
    "dialect": "mongodb | sql",
    "tokens": ["<token1>", "<token2>", "<token3>"],
    "acceptedSequences": [
      ["<token1>", "<token2>"]
    ]
  }
  ```
- **Answer-Checking Rules & Normalization:** **Normalized sequence match** (or AST/result equivalence when multiple clause orders are valid, listed in `acceptedSequences`).
- **Partial-Credit Rules:** None (or prefix/clause match indicator on retry).
- **Feedback Hooks:** `assembledQuery`, `expectedQuery`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Allow tapping any placed token in the preview bar to remove it without clearing the whole query. Ensure token chips wrap cleanly on small screens.
- **Status:** `active` (Tier 2 — `1.25x` XP)

---

### 16. `command-type` — Command Type

- **id & Display Name:** `command-type` — Command Type
- **Purpose / What Skill It Tests:** Practical CLI fluency (Git, Docker, npm, shell tooling) without copy-paste guesswork.
- **How the User Interacts:** Reads a situation in a terminal-styled prompt and types the command into a monospace input (with quick-insert flag/symbol chips if enabled), then taps `Run`.
- **Input Type:** Typed text.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<CLI scenario>",
    "baseCommand": "<tool prefix, e.g. git>",
    "acceptedCommands": ["<command variant 1>", "<command variant 2>"],
    "flagOrderIndependent": true
  }
  ```
- **Answer-Checking Rules & Normalization:** **Normalized / flag-set match** — trim, collapse spaces, normalize quotes, and if `flagOrderIndependent: true`, compare base command + positional args + unordered flag set.
- **Partial-Credit Rules:** None.
- **Feedback Hooks:** `typedCommand`, `expectedCommand`, missing/extra flags, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Disable OS autocorrect and auto-dash replacement (`--` turning into em-dash `—` on iOS/Android) by normalizing `—` back to `--` before checking.
- **Status:** `active` (Tier 3 — `1.5x` XP)

---

### 17. `edge-case-hunt` — Edge-Case Hunt

- **id & Display Name:** `edge-case-hunt` — Edge-Case Hunt
- **Purpose / What Skill It Tests:** Adversarial thinking, boundary values, null/empty/overflow inputs, and defensive coding.
- **How the User Interacts:** Reads a function that looks mostly fine and types (or selects from a mini input builder) an argument that causes it to throw, loop, or return a wrong value.
- **Input Type:** Typed text.
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<find an input that breaks this>",
    "code": "<function snippet>",
    "language": "<language tag>",
    "evalRule": "throws | returns-wrong | matches-predicate",
    "exampleBreakingInputs": ["<placeholder input 1>", "<placeholder input 2>"]
  }
  ```
- **Answer-Checking Rules & Normalization:** **Test-based** — parse the user's typed literal safely (JSON/typed parser), run it against the target function in a sandbox, and verify it triggers `evalRule` (or matches `exampleBreakingInputs` if static).
- **Partial-Credit Rules:** None.
- **Feedback Hooks:** `userInput`, `actualBehavior`, `exampleBreakingInput`, persona reaction, and one-line explanation.
- **Edge Cases & Accessibility Notes:** Clearly document expected input syntax (e.g., `null`, `""`, `[]`, `-1`) with quick-insert chips for `null`, `undefined`, `0`, `""`, `[]` on mobile. Never `eval()` raw user input unsafely.
- **Status:** `active` (Tier 4 — `1.75x` XP)

---

### 18. `speed-round` — Speed Round

- **id & Display Name:** `speed-round` — Speed Round
- **Purpose / What Skill It Tests:** Recall speed, pattern recognition under time pressure, and fluency across fundamentals.
- **How the User Interacts:** Taps `Start 60s Round` and answers 5 rapid-fire sub-questions in place (reusing lightweight tap styles like `mcq`, `spot-line`, or `true-or-myth`) with a visible countdown bar.
- **Input Type:** Composite (reuses tap styles).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<round title>",
    "durationSeconds": 60,
    "items": [
      { "styleId": "mcq", "payload": { "...": "..." } }
    ]
  }
  ```
- **Answer-Checking Rules & Normalization:** Delegates each sub-item to its own `styleId` checker; overall round passes if score meets threshold (e.g., `>= 4/5` before timer hits `0`).
- **Partial-Credit Rules:** Per-item fractional credit (`clearedItems / totalItems`) awards XP for each sub-question answered correctly even if the full round threshold is missed.
- **Feedback Hooks:** `answeredCount`, `correctCount`, `timeRemainingSeconds`, per-item review list, persona reaction, and summary explanation.
- **Edge Cases & Accessibility Notes:** Provide a pause/reduced-pressure accessibility option or extended timer when `prefers-reduced-motion` / accessibility timer extension is enabled. Handle background tab switching gracefully.
- **Status:** `active` (Tier 5 — `2.0x` XP)

---

### 19. `boss-post` — Boss Post

- **id & Display Name:** `boss-post` — Boss Post
- **Purpose / What Skill It Tests:** Multi-step synthesis used to gate level-ups after a user reaches the accuracy threshold.
- **How the User Interacts:** Progresses through 2–4 linked steps on one card (e.g., Step 1 `spot-line` → Step 2 `fix-bug` → Step 3 `short-answer`), with a step indicator at the top of the card.
- **Input Type:** Composite (multi-step, reuses registered styles).
- **Question Payload Fields:**
  ```json
  {
    "prompt": "<boss ticket brief>",
    "passRule": "all-steps | min-score",
    "minScore": 1.0,
    "steps": [
      { "stepNumber": 1, "styleId": "spot-line", "payload": { "...": "..." } },
      { "stepNumber": 2, "styleId": "fix-bug", "payload": { "...": "..." } }
    ]
  }
  ```
- **Answer-Checking Rules & Normalization:** Each step is checked by its own `styleId` rules; boss post passes when `passRule` is satisfied across all steps.
- **Partial-Credit Rules:** Step-level progress is shown between steps; XP is awarded per cleared step (`clearedSteps / totalSteps`), while level promotion requires meeting `passRule`.
- **Feedback Hooks:** `clearedSteps`, `totalSteps`, `failedStepNumber`, persona reaction, and one-line wrap-up explanation.
- **Edge Cases & Accessibility Notes:** Preserve completed step state if the user accidentally scrolls slightly; show clear `Step X of Y` progress and allow reviewing previous step context without losing current input.
- **Status:** `active` (Tier 5 — `2.5x` XP)

---

## D. XP & Complexity Model

XP rewards scale orthogonally across two independent axes — **Question Level** (content difficulty) and **Style Complexity** (interaction & recall effort) — plus the user's active **Combo Multiplier**. This preserves the core rule: styles stay level-independent while harder interactions earn proportionally more XP at every level.

### 1. Base XP by Question Level

| Level Key | Display Name | Base XP |
| :--- | :--- | :--- |
| `learner` | Learner | `10` |
| `intern` | Intern | `15` |
| `junior` | Junior Dev | `20` |
| `sde1` | SDE-1 | `25` |
| `sde2` | SDE-2 | `35` |
| `senior` | Senior | `45` |
| `staff` | Staff/Architect | `60` |

### 2. Style Complexity Multipliers

| Tier | Multiplier | Effort Profile | Styles |
| :--- | :--- | :--- | :--- |
| **Tier 1** | `1.0x` | Fast recognition / single-tap judgment | `mcq`, `spot-line`, `true-or-myth`, `complexity-call`, `refactor-pick` |
| **Tier 2** | `1.25x` | Guided analysis / arranging or auditing pieces | `arrange-code`, `add-component`, `read-error`, `query-builder`, `fill-blank` (`word-bank`), `match-nodes` (`review`) |
| **Tier 3** | `1.5x` | Active unprompted recall / multi-link wiring | `predict-output`, `short-answer`, `command-type`, `fill-blank` (`typed`), `match-nodes` (`connect`) |
| **Tier 4** | `1.75x` | Deep repair, adversarial testing, flow design | `fix-bug`, `edge-case-hunt`, `workflow-design` |
| **Tier 5** | `2.0x` / `2.5x` | Timed sprint & multi-step promotion gate | `speed-round` (`2.0x`), `boss-post` (`2.5x`) |

### 3. Resulting XP Matrix (Before Combo)

| Level (`Base`) | Tier 1 (`1.0x`) | Tier 2 (`1.25x`) | Tier 3 (`1.5x`) | Tier 4 (`1.75x`) | `speed-round` (`2.0x`) | `boss-post` (`2.5x`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `learner` (`10`) | `10` | `13` | `15` | `18` | `20` | `25` |
| `intern` (`15`) | `15` | `19` | `23` | `26` | `30` | `38` |
| `junior` (`20`) | `20` | `25` | `30` | `35` | `40` | `50` |
| `sde1` (`25`) | `25` | `31` | `38` | `44` | `50` | `63` |
| `sde2` (`35`) | `35` | `44` | `53` | `61` | `70` | `88` |
| `senior` (`45`) | `45` | `56` | `68` | `79` | `90` | `113` |
| `staff` (`60`) | `60` | `75` | `90` | `105` | `120` | `150` |

### 4. Calculation Formula

```text
Awarded XP = Math.round(LevelBaseXP * StyleMultiplier * PartialCredit * ComboMultiplier)
```

- **PartialCredit:** `1.0` for full pass; `0.0` for incorrect; `[0.25 .. 0.75]` on styles that support partial credit (`arrange-code`, `match-nodes`, `fill-blank`, `workflow-design`, `add-component`, `complexity-call` two-part, `fix-bug` test-cases, `speed-round`, `boss-post`).
- **ComboMultiplier:** `1.0x` (streak `0–2`), `1.15x` (streak `3–5`), `1.3x` (streak `6–9`), `1.5x` (streak `10+`, capped).
- **Retry Decay:** If a user misses a question and retries on the same card before scrolling, XP on the eventual correct hit is capped at `0.5x` (minimum `5 XP` if correct) so farming retries is discouraged.

---

## E. How to Add a New Style (Registry Checklist)

To keep Hotfix's post-type architecture pluggable and level-independent, follow this checklist whenever introducing a new style:

1. **Assign a stable `id`:** Pick a lowercase kebab-case slug (never rename once questions exist in MongoDB).
2. **Assign a Complexity Tier:** Place the style in Tier 1–5 in Section D so XP calculation works automatically without hardcoding per-question XP.
3. **Document it here first:** Add a row to Section B and a full 10-field spec in Section C.
4. **Define payload validation:** Add a payload validator schema for the new `styleId` so admin/AI-generated questions are validated before saving.
5. **Implement the answer checker:** Add a pure, deterministic grading + normalization function keyed by `styleId` on the backend (and a matching local fast-check helper if instant client feedback is supported).
6. **Build the renderer component:** Create a mobile-first, one-handed UI component accepting standard props (`payload`, `selectedAnswer`, `wrongIds`, `result`, `onSubmit`, `submitting`).
7. **Register in the Post-Type Registry:** Map `styleId -> RendererComponent` in the frontend registry so the feed renders it automatically with zero changes to feed/scroll logic.
8. **Verify touch & accessibility:** Confirm `44px+` tap targets, zero conflict with vertical feed `snap-y` scrolling, keyboard/screen-reader parity, and safe mobile keyboard attributes (`autocorrect="off"`, `spellcheck={false}` where needed).
9. **Write unit tests:** Cover normal, edge, normalization, partial-credit, and XP-multiplier cases for the checker.

---

## F. Open Questions

1. **Instant-submit vs. explicit `Check` button:** Should tap-only styles (`mcq` single-select, `spot-line`) submit immediately on tap or require a `Check` tap to prevent accidental fat-finger submissions while scrolling?
2. **Partial-credit impact on level-up accuracy:** Should partial credit (`arrange-code`, `match-nodes`, `fill-blank`) award fractional XP while still counting as `isCorrect: false` toward the 80% level-up window, or count proportionally?
3. **`fix-bug` & `edge-case-hunt` execution sandbox:** Should `test-cases` validation run client-side in a locked Web Worker or server-side in an isolated runner (and how should non-JS categories be validated if `normalized-line` is used)?
4. **`match-nodes` Mode B default:** Should Mode B default to `mark-wrong-edges` (tap individual bad lines) or `pick-correct-wiring` (choose between pre-wired cards), or support both via `reviewGoal`?
5. **Custom `CodeKeyboard` scope:** Which typed styles (`predict-output`, `fill-blank`, `fix-bug`, `command-type`, `edge-case-hunt`) should open the custom in-app `CodeKeyboard` by default vs. the native mobile OS keyboard?
