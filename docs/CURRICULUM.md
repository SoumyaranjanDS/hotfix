# Hotfix Level Curriculum (MERN + DSA + Deploy + System Design + Security)

## 1. Overview & Core Rules

Hotfix tracks **8 independent categories** across **7 career levels**. Every user has a separate level per category (e.g., `SDE-2` in `React`, `Learner` in `DSA`).

- **Categories (8):** `JS`, `React`, `Node/Express`, `MongoDB`, `DSA`, `Deploy`, `System Design`, `Security`
- **Levels (7):** `Learner` → `Intern` → `Junior Dev` → `SDE-1` → `SDE-2` → `Senior` → `Staff / Architect`
- **Cross-cutting skills:**
  - **Git & CI/CD** live under `Deploy`.
  - **Testing** is embedded within `JS`, `React`, and `Node/Express` at each level.
- **Style independence:** All 19 styles in [QUESTION_STYLES.md](./QUESTION_STYLES.md) work at every level; levels change only **topic depth, framing, and traps**.
- **Beginner guardrails:** At `Learner` and `Intern`, `Deploy`, `System Design`, and `Security` stay conceptual and bite-sized.

---

## 2. Table 1: Persona & MERN Core (`JS`, `React`, `Node/Express`, `MongoDB`)

| Level | Persona | MERN Core Focus (including Testing) |
| :--- | :--- | :--- |
| **Learner** | First week coding | JS syntax, types, conditionals, loops, truthy/falsy, tracing output, `console.log` |
| **Intern** | First codebase, starter tickets | Functions, scope, `map`/`filter`/`reduce`, object/array methods, JSON, basic `fetch`, JSX basics, HTTP codes, reading errors & DevTools |
| **Junior Dev** | Shipping small features | `async/await` vs Promises, React state/props/keys/effects, Express routes, Mongo CRUD, `null`/`undefined` guards, `try/catch`, basic unit assertions |
| **SDE-1** | Owning end-to-end tickets and PRs | Closures, stale `useEffect` deps, custom hooks, middleware order, validation, Mongo indexes & schema, unit/integration tests, off-by-one & daily edge cases |
| **SDE-2** | Production hardening & code review | Race conditions, N+1 queries, Mongo transactions, schema design & aggregation trade-offs, test coverage gaps, reviewing PRs |
| **Senior** | Incident response & technical lead | Retries and backoff, idempotency, observability (logs, traces), React/Node performance profiling, mentoring & review judgment |
| **Staff / Architect** | Org-wide trade-offs | Zero-downtime migrations, legacy strangler-fig, API & platform standards, cost and risk trade-offs |

---

## 3. Table 2: `DSA`, `Deploy` (incl. Git), `System Design`, `Security`

| Level | `DSA` | `Deploy` (incl. Git & DevOps) | `System Design` | `Security` |
| :--- | :--- | :--- | :--- | :--- |
| **Learner** | Loops over arrays, counting, simple string ops | What a server, browser, URL, and `localhost` are | Client vs server, request/response | HTTPS vs HTTP, never hardcoding passwords in client code |
| **Intern** | Array & string patterns, frequency count, intro to Big-O | Git basics (`add`/`commit`/`reset`), `.env` & secrets, `npm` scripts, dev vs build | What an API is, REST basics | `.env` hygiene, not committing secrets to Git, basic input trust |
| **Junior Dev** | Hash maps & sets, sorting, binary search, stack/queue, recursion | Deploying MERN (static host, Node host, Atlas), merge conflicts, CORS config, reading logs | Route → controller → service layers, stateless vs stateful, DB vs cache basics | CORS basics, checking `req.user` ownership, safe error messages (no stack leaks) |
| **SDE-1** | Complexity analysis, linked lists, trees/BST, BFS/DFS, sliding window, two pointers | Docker basics (image vs container), CI basics (lint, test, build), Nginx reverse proxy, HTTPS, PM2, health checks | Cache-aside, pagination, rate limiting, load balancer basics, sessions vs JWT | JWT vs `httpOnly` cookies, password hashing (`bcrypt`/salt), request schema validation |
| **SDE-2** | Graphs, heaps, tries, DP intro, choosing a structure under constraints, optimizing slow code | CI/CD pipelines, Docker Compose, secrets management, blue-green deploys, rollbacks, monitoring & alerts | Horizontal scaling, indexing vs sharding intro, CDN, background jobs, WebSockets vs polling, API versioning | XSS, CSRF, NoSQL injection, rate limiting, dependency/supply-chain hygiene |
| **Senior** | Systems-flavored DSA: LRU cache, token bucket, consistent hashing, Bloom filter | Kubernetes concepts, autoscaling, canary releases, infra as code, SLOs | Monolith vs microservices, CAP, message queues, outbox/saga, replication, design problems (URL shortener, chat, notifications) | RBAC/ABAC, token rotation & revocation, SSRF, audit logging |
| **Staff / Architect** | Algorithm choice at scale, stream processing, external sorting, probabilistic/distributed structures (HyperLogLog, Count-Min Sketch, Merkle trees, CRDTs) | Multi-region, disaster recovery, feature flags, cost & platform strategy | Multi-service consistency, capacity planning, build vs buy, tech strategy | Threat modeling, zero-trust service boundaries, compliance & org-wide risk |

---

## 4. Table 3: Example Question Angles, Traps & Level-Up Gate (`boss-post`)

| Level | Example Question Angles | Typical Traps | Level-Up Gate (`boss-post`) |
| :--- | :--- | :--- | :--- |
| **Learner** | *"Why did this `if` run?"*, *"Fill the loop condition"*, *"Predict what logs"* | `=` vs `==`, off-by-one in loops | Trace a 10-line script |
| **Intern** | *"Match HTTP codes to API bugs"*, *"Type the Git command to undo the last commit but keep changes"* | Mutating arrays, forgetting `return`, committing `.env` | Fix 3 bugs in one small script |
| **Junior Dev** | *"Why didn't the list re-render after `push()`?"*, *"Arrange the `try/catch` async flow"*, *"Why does this CORS error appear after deploy?"* | Mutating state, missing `await`, wrong env on deploy | Fix a broken feature end-to-end |
| **SDE-1** | *"Order the auth + rate-limit middleware"*, *"Find the input that breaks this validator"*, *"Which DS makes this lookup O(1)?"* | Stale closures, middleware order, unhashed passwords | Build a feature from a mini ticket |
| **SDE-2** | *"Users double-charged on double-tap: pick the safer refactor"*, *"Audit pre-wired auth links in `match-nodes`"*, *"Spot the N+1"* | Race conditions, injection, missing indexes | Review a PR with hidden bugs |
| **Senior** | *"Triage this production stack trace"*, *"Design webhook retry + dead-letter flow"*, *"Pick the right canary rollout"* | Retry storms, non-idempotent endpoints, no observability | Mini system-design scenario |
| **Staff / Architect** | *"Order the 5-step zero-downtime column migration"*, *"Spot the cascading failure in this service graph"* | Big-bang rewrites, ignoring blast radius | Multi-service trade-off scenario supporting multiple valid answers (`short-answer` rubric, `workflow-design` equivalent branches, or `refactor-pick` trade-offs) |
