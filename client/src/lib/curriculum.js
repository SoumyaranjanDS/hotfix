export const TRACK_METADATA = [
  {
    slug: 'js',
    name: 'JavaScript',
    short: 'JS',
    description: 'Syntax, closures, event loop, async/await, and runtime quirks.',
  },
  {
    slug: 'react',
    name: 'React',
    short: 'React',
    description: 'JSX, hooks, state batching, effects, and rendering.',
  },
  {
    slug: 'node',
    name: 'Node / Express',
    short: 'Node',
    description: 'HTTP semantics, middleware order, error handling, and APIs.',
  },
  {
    slug: 'mongo',
    name: 'MongoDB',
    short: 'Mongo',
    description: 'CRUD, Mongoose schemas, atomic operators, and indexes.',
  },
  {
    slug: 'dsa',
    name: 'DSA',
    short: 'DSA',
    description: 'Big-O, hash maps, binary search, stacks, and recursion.',
  },
  {
    slug: 'deploy',
    name: 'Deploy',
    short: 'Deploy',
    description: 'Git workflows, .env, Vite builds, SPA routing, and CI.',
  },
  {
    slug: 'system-design',
    name: 'System Design',
    short: 'System',
    description: 'REST design, idempotency, stateless scaling, and caching.',
  },
  {
    slug: 'security',
    name: 'Security',
    short: 'Security',
    description: 'Secret hygiene, httpOnly cookies, XSS, and IDOR checks.',
  },
];

export const LEVEL_METADATA = [
  {
    key: 'learner',
    name: 'Learner',
    description: 'Syntax, types, conditionals, loops, truthy/falsy, tracing output.',
  },
  {
    key: 'intern',
    name: 'Intern',
    description: 'Scope, map/filter/reduce, fetch, HTTP codes, Git & .env.',
  },
  {
    key: 'junior',
    name: 'Junior Dev',
    description: 'Async/await, React state/effects, Express, Mongo CRUD, CORS & maps.',
  },
  {
    key: 'sde1',
    name: 'SDE-1',
    description: 'Closures, custom hooks, middleware order, JWT, indexes & trees.',
  },
  {
    key: 'sde2',
    name: 'SDE-2',
    description: 'Race conditions, N+1 queries, XSS/CSRF, graphs/DP & scaling.',
  },
  {
    key: 'senior',
    name: 'Senior',
    description: 'Retries, idempotency, observability, K8s, queues & CAP.',
  },
  {
    key: 'staff',
    name: 'Staff / Architect',
    description: 'Zero-downtime migrations, strangler-fig & multi-region trade-offs.',
  },
];

export const QUESTION_FORMATS = [
  { code: '01', name: 'Trace Output', detail: 'Predict exact console output without guessing.' },
  { code: '02', name: 'Spot the Bug', detail: 'Tap the single faulty line inside real code.' },
  { code: '03', name: 'Patch Code', detail: 'Rewrite the broken expression to pass tests.' },
  { code: '04', name: 'Multi-Select', detail: 'Pick all valid statements with zero throwaway options.' },
  { code: '05', name: 'Match Nodes', detail: 'Wire errors, HTTP codes, and concepts together.' },
  { code: '06', name: 'Boss Gate', detail: '3-step production triage to clear a career tier.' },
];
