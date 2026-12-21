# Hotfix — `learner` Level Coverage Report

> **Status:** Complete (all 161 syllabus items in [`COVERAGE_MAP.md`](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/COVERAGE_MAP.md) covered and verified).
> **Total Questions:** **1,150** (`status: "draft"`, `level: "learner"`).
> **Verification Results:**
> - **161 / 161** coverage map items covered (`0` items below `CORE >= 10`, `STANDARD >= 5`, or `RECOGNITION >= 2` thresholds)
> - **0** duplicate question IDs
> - **0** schema or [`QUESTION_STYLES.md`](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/docs/QUESTION_STYLES.md) payload errors
> - **0** Node `vm` execution mismatches across all `js` and `dsa-lite` `predict-output` and `fix-bug` snippets

---

## 1. Totals by Category

| Category | Questions | Files |
|---|---:|---|
| `js` | 680 | [js-syntax-variables.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-syntax-variables.json) (108), [js-types-numbers-math.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-types-numbers-math.json) (109), [js-strings.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-strings.json) (85), [js-booleans-logic.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-booleans-logic.json) (60), [js-conditionals.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-conditionals.json) (45), [js-loops.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-loops.json) (67), [js-functions-callbacks.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-functions-callbacks.json) (77), [js-arrays.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-arrays.json) (50), [js-objects-json-errors.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/js-objects-json-errors.json) (79) |
| `html` | 105 | [html-structure-content.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/html-structure-content.json) (50), [html-forms-semantics.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/html-forms-semantics.json) (55) |
| `css` | 100 | [css-selectors-box.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/css-selectors-box.json) (55), [css-layout-responsive.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/css-layout-responsive.json) (45) |
| `browser-dom` | 60 | [browser-dom.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/browser-dom.json) (60) |
| `react` | 59 | [react.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/react.json) (59) |
| `dsa-lite` | 40 | [dsa-lite.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/dsa-lite.json) (40) |
| `express` | 35 | [express.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/express.json) (35) |
| `node` | 29 | [node.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/node.json) (29) |
| `mongo` | 27 | [mongodb.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/mongodb.json) (27) |
| `deploy-system-security` | 15 | [deploy-system-vocab.json](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/content/learner/deploy-system-vocab.json) (15) |
| **Total** | **1,150** | **20 JSON data files** |

---

## 2. Totals by Question Style (17 Styles Used)

| Style | Count |
|---|---:|
| `predict-output` | 309 |
| `mcq` | 239 |
| `fill-blank` | 127 |
| `true-or-myth` | 111 |
| `spot-line` | 107 |
| `fix-bug` | 99 |
| `match-nodes` | 68 |
| `arrange-code` | 21 |
| `short-answer` | 21 |
| `refactor-pick` | 17 |
| `read-error` | 16 |
| `command-type` | 6 |
| `edge-case-hunt` | 5 |
| `workflow-design` | 1 |
| `complexity-call` | 1 |
| `add-component` | 1 |
| `query-builder` | 1 |

*(Note: `speed-round` and `boss-post` are composite/session wrapper styles defined in [`QUESTION_STYLES.md`](file:///c:/Users/soumy/OneDrive/Desktop/PROJECTS/practice/docs/QUESTION_STYLES.md) rather than standalone atomic questions.)*

---

## 3. Totals by Difficulty

| Difficulty | Count |
|---|---:|
| `1` (Recognize / Recall) | 295 |
| `2` (Apply / Spot / Fix) | 615 |
| `3` (Trace / Combine / Edge Cases) | 240 |

---

## 4. Open Questions / Notes for Review

1. **Non-JS Snippets (`html`, `css`, `browser-dom`, `react`, `express`, `mongo`):** Pure JS/DSA `predict-output` and `fix-bug` snippets were executed directly in Node `vm` (`0` mismatches). HTML/CSS/DOM/React/Express/Mongo snippets were schema-validated and structurally reviewed; if desired, a browser/DOM test pass can be run later when seeding into MongoDB.
2. **Composite Styles (`speed-round`, `boss-post`):** Individual atomic questions are ready to be grouped into `speed-round` batches or `boss-post` level-up gates (e.g., "Trace a 10-line script") once the feed/gate seeder is wired.
