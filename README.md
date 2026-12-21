<div align="center">

<img src="./client/public/hotfix-logo.jpg" alt="hotfix logo" width="420" style="border-radius: 18px;" />

<br /><br />

<a href="https://hotfix.soumya.site">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=22&duration=2600&pause=900&color=34D399&center=true&vCenter=true&multiline=false&width=640&lines=Reels-style+developer+practice%2C+one+fix+at+a+time.;1%2C150%2B+interactive+challenges+across+19+styles.;Ship+your+brain+from+Learner+%E2%86%92+Staff+Architect." alt="Typing SVG" />
</a>

<br />

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0B0F17)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Cloudflare](https://img.shields.io/badge/PWA-Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Render](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=0B0F17)

<br />

**Scroll. Tap. Patch. Level up.**
A mobile-first, liquid-glass **Progressive Web App (PWA)** for practicing **MERN, DSA, Deployment, System Design, and Security** in bite-sized, swipeable cards.

[**Live PWA (`hotfix.soumya.site`)**](https://hotfix.soumya.site) · [**Question Styles Spec**](./docs/QUESTION_STYLES.md) · [**Learner Coverage Report**](./content/learner/COVERAGE_REPORT.md)

</div>

---

## Why Hotfix?

Most coding practice apps feel like spreadsheets. **Hotfix** turns developer upskilling into a fast, tactile vertical feed:

- **Zero Fluff, Instant Signal** — Short snippets (`<= 8` lines) built for one-handed mobile play.
- **Wrong Answers Shake & Refuse** — No spoilers on the first miss; retry until you nail it, then auto-scroll on success.
- **Boss Gates Between Levels** — Multi-step tickets (`spot-line` → `fix-bug` → `predict-output`) unlock the next rank.
- **Installable Full PWA** — Offline app-shell caching, Web Push reminders, and haptic-style micro-interactions.

---

## 7 Ranks · 8 Tracks

| Rank | Persona | Core Focus |
| :--- | :--- | :--- |
| **1. Learner** | First week coding | JS syntax, types, conditionals, loops, arrays, objects, JSON, DOM, HTML/CSS, React & Node basics |
| **2. Intern** | First codebase | Scope, `map`/`filter`/`reduce`, fetch, HTTP codes, Git, `.env`, reading stack traces |
| **3. Junior Dev** | Shipping features | `async`/`await`, React state/effects, Express, Mongo CRUD, CORS, hash maps & stacks |
| **4. SDE-1** | Owning tickets | Closures, custom hooks, middleware order, JWT/auth, indexes, trees/BFS, Docker & CI |
| **5. SDE-2** | Production hardening | Race conditions, N+1 queries, XSS/CSRF/injection, graphs/DP, scaling & CDNs |
| **6. Senior** | Incident & tech lead | Retries, idempotency, observability, LRU/consistent hashing, K8s, queues & CAP |
| **7. Staff / Architect** | Org-wide trade-offs | Zero-downtime migrations, strangler-fig, multi-region, cost & platform strategy |

**Tracks:** `JS` · `React` · `Node/Express` · `MongoDB` · `DSA` · `Deploy` · `System Design` · `Security`

---

## 19 Universal Question Styles

Styles are **level-independent** — any style can test any rank, with XP scaling by both **Level** and **Style Complexity**:

| Tier | Multiplier | Styles |
| :--- | :---: | :--- |
| **Tier 1 · Recognition** | `1.0x` | `mcq` · `spot-line` · `true-or-myth` · `complexity-call` · `refactor-pick` |
| **Tier 2 · Guided Analysis** | `1.25x` | `arrange-code` · `add-component` · `read-error` · `query-builder` · `fill-blank` (word bank) |
| **Tier 3 · Active Recall** | `1.5x` | `predict-output` · `short-answer` · `command-type` · `fill-blank` (typed) · `match-nodes` |
| **Tier 4 · Deep Repair** | `1.75x` | `fix-bug` · `edge-case-hunt` · `workflow-design` |
| **Tier 5 · Gates & Sprints** | `2.0x`–`2.5x` | `speed-round` · `boss-post` |

> Currently seeded with **1,150+ verified `learner` questions** across **161 syllabus items** + the **`learner` Boss Gate**!

---

## Stack & Deployment

```text
  [ Cloudflare PWA ]  hotfix.soumya.site  (React 19 + Vite + Tailwind v4 + Motion + Three.js + SW)
          │
          ▼  HTTPS (withCredentials + CORS)
  [ Render Web Service ]  *.onrender.com  (Node.js + Express + Mongoose + JWT + Web Push VAPID)
          │
          ├──▶  MongoDB Atlas (Questions, Progress, Attempts, Saved Posts)
          ├──▶  Google OAuth 2.0 (Sign-in)
          └──▶  Cloudinary (Optimized Avatar Uploads)
```

---

## Local Development

### 1. Clone & Install
```bash
git clone https://github.com/SoumyaranjanDS/hotfix.git
cd hotfix
npm install
npm --prefix client install
npm --prefix server install
```

### 2. Configure Environment
Copy `.env.example` to `.env` at the repo root and fill in your credentials:
- `MONGODB_URI`, `JWT_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### 3. Run Both Servers
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000` (auto-seeds levels, categories, and the `learner` question bank on startup)

### 4. Production Deploy
- **Cloudflare (Frontend PWA):** Set `VITE_API_URL=https://<your-render-service>.onrender.com`, run `npm --prefix client run build`, and deploy `client/dist` (`wrangler deploy` or Cloudflare Pages) on `hotfix.soumya.site`.
- **Render (Backend API):** Set `NODE_ENV=production`, `CLIENT_URL=https://hotfix.soumya.site`, and `OAUTH_CALLBACK_BASE_URL=https://<your-render-service>.onrender.com/api/auth/oauth`.

---

<div align="center">
  <img src="./client/public/logo.svg" alt="hotfix icon" width="42" />
  <br />
  <sub>Built with care by <a href="https://github.com/SoumyaranjanDS">SoumyaranjanDS</a></sub>
</div>
