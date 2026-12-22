import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Category } from '../models/Category.js';
import { Level } from '../models/Level.js';
import { Question } from '../models/Question.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIRS = [
  path.resolve(__dirname, '../../../content/learner'),
  path.resolve(__dirname, '../../../content/intern'),
  path.resolve(__dirname, '../../../content/junior'),
  path.resolve(__dirname, '../../../content/sde1'),
  path.resolve(__dirname, '../../../content/sde2'),
  path.resolve(__dirname, '../../../content/senior'),
  path.resolve(__dirname, '../../../content/staff'),
];

const LEVELS = [
  {
    key: 'learner',
    name: 'Learner',
    order: 1,
    description: 'JS syntax, types, conditionals, loops, truthy/falsy, tracing output.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.8, windowSize: 8, requireBossPost: true },
  },
  {
    key: 'intern',
    name: 'Intern',
    order: 2,
    description: 'Functions, scope, array/object methods, JSON, fetch, HTTP codes, Git & .env.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.8, windowSize: 10, requireBossPost: true },
  },
  {
    key: 'junior',
    name: 'Junior Dev',
    order: 3,
    description: 'Async/await, React state/effects, Express, Mongo CRUD, CORS, hash maps & stacks.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.8, windowSize: 10, requireBossPost: true },
  },
  {
    key: 'sde1',
    name: 'SDE-1',
    order: 4,
    description: 'Closures, hooks, middleware, JWT/bcrypt, indexes, trees/BFS, Docker & CI.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.8, windowSize: 10, requireBossPost: true },
  },
  {
    key: 'sde2',
    name: 'SDE-2',
    order: 5,
    description: 'Race conditions, N+1, XSS/CSRF/injection, graphs/DP, CI/CD, scaling & CDNs.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.8, windowSize: 12, requireBossPost: true },
  },
  {
    key: 'senior',
    name: 'Senior',
    order: 6,
    description: 'Retries, idempotency, observability, LRU/consistent hashing, K8s, queues & CAP.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.8, windowSize: 12, requireBossPost: true },
  },
  {
    key: 'staff',
    name: 'Staff / Architect',
    order: 7,
    description: 'Zero-downtime migrations, strangler-fig, streaming/CRDTs, multi-region & strategy.',
    allowedPostTypes: [
      'mcq', 'predict-output', 'fill-blank', 'short-answer', 'fix-bug',
      'arrange-code', 'spot-line', 'match-nodes', 'true-or-myth', 'read-error',
      'refactor-pick', 'command-type', 'edge-case-hunt', 'workflow-design',
      'complexity-call', 'add-component', 'query-builder', 'boss-post',
    ],
    levelUpConfig: { targetAccuracy: 0.85, windowSize: 15, requireBossPost: true },
  },
];

const CATEGORIES = [
  { slug: 'js', name: 'JS', description: 'Syntax, async, closures, runtime', icon: 'braces', order: 1, isActive: true },
  { slug: 'react', name: 'React', description: 'JSX, hooks, state, rendering', icon: 'atom', order: 2, isActive: true },
  { slug: 'node', name: 'Node/Express', description: 'APIs, middleware, streams', icon: 'server', order: 3, isActive: true },
  { slug: 'mongo', name: 'MongoDB', description: 'Schemas, queries, indexes', icon: 'database', order: 4, isActive: true },
  { slug: 'dsa', name: 'DSA', description: 'Arrays, trees, graphs, systems DS', icon: 'cpu', order: 5, isActive: true },
  { slug: 'deploy', name: 'Deploy', description: 'Git, .env, Docker, CI/CD, K8s', icon: 'rocket', order: 6, isActive: true },
  { slug: 'system-design', name: 'System Design', description: 'Caching, queues, scaling, trade-offs', icon: 'network', order: 7, isActive: true },
  { slug: 'security', name: 'Security', description: 'Auth, XSS/CSRF, injection, zero-trust', icon: 'shield', order: 8, isActive: true },
];

function resolveCategorySlug(rawCategory, tags = []) {
  if (rawCategory === 'js') return 'js';
  if (rawCategory === 'react' || rawCategory === 'html' || rawCategory === 'css' || rawCategory === 'browser-dom') {
    return 'react';
  }
  if (rawCategory === 'node' || rawCategory === 'express') return 'node';
  if (rawCategory === 'mongo' || rawCategory === 'mongodb') return 'mongo';
  if (rawCategory === 'dsa-lite' || rawCategory === 'dsa') return 'dsa';
  if (rawCategory === 'deploy') return 'deploy';
  if (rawCategory === 'system-design') return 'system-design';
  if (rawCategory === 'security') return 'security';
  if (rawCategory === 'deploy-system-security') {
    if (tags.includes('security') || tags.includes('https')) return 'security';
    if (tags.includes('system-design') || tags.includes('client-server') || tags.includes('request-response')) {
      return 'system-design';
    }
    return 'deploy';
  }
  return 'js';
}

async function seedContentBanks(catBySlug) {
  const ops = [];
  const idsByLevel = new Map();

  for (const dir of CONTENT_DIRS) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));

    for (const file of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      if (!Array.isArray(raw)) continue;

      for (const q of raw) {
        const slug = resolveCategorySlug(q.category, q.tags || []);
        const catDoc = catBySlug[slug] || catBySlug.js;
        if (!catDoc) continue;

        const levelKey = q.level || 'learner';
        if (!idsByLevel.has(levelKey)) idsByLevel.set(levelKey, new Set());
        idsByLevel.get(levelKey).add(q.id);

        const doc = {
          externalId: q.id,
          categoryId: catDoc._id,
          levelKey,
          postType: q.style,
          ticketTitle: `${q.topic || 'Practice'} · ${q.subtopic || q.category}`.slice(0, 90),
          prompt: q.prompt,
          code: q.code ?? null,
          payload: q.payload,
          correctAnswer: q.correctAnswer,
          acceptedVariants: q.acceptedVariants || [],
          explanation: q.explanation,
          trap: q.trap || '',
          difficulty: q.difficulty || 1,
          coverageMapItem: q.coverage_map_item || '',
          reactions: q.feedback
            ? [
                {
                  persona: 'hype_intern',
                  onCorrect: q.feedback.onCorrect || 'Clean fix!',
                  onWrong: q.feedback.onWrong || 'Check the clue and try again.',
                },
              ]
            : [],
          tags: [...new Set([...(q.tags || []), q.category].filter(Boolean))],
          isBoss: Boolean(q.isBoss || q.style === 'boss-post'),
          status: 'approved',
        };

        ops.push({
          updateOne: {
            filter: { externalId: q.id },
            update: { $set: doc },
            upsert: true,
          },
        });
      }
    }
  }

  if (ops.length > 0) {
    await Question.bulkWrite(ops, { ordered: false });
  }

  for (const [levelKey, idSet] of idsByLevel.entries()) {
    await Question.deleteMany({
      levelKey,
      externalId: { $exists: true, $nin: Array.from(idSet) },
    });
  }
}

export async function seedIfEmpty() {
  for (const lvl of LEVELS) {
    await Level.updateOne({ key: lvl.key }, { $set: lvl }, { upsert: true });
  }

  const catBySlug = {};
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    catBySlug[cat.slug] = doc;
  }

  await seedContentBanks(catBySlug);

  const existingHigher = await Question.countDocuments({ levelKey: { $ne: 'learner' } });
  if (existingHigher > 0) return;

  const jsCat = catBySlug.js;
  const reactCat = catBySlug.react;
  const nodeCat = catBySlug.node;

  const placeholderQuestions = [
    {
      categoryId: jsCat._id,
      levelKey: 'learner',
      postType: 'mcq',
      ticketTitle: 'Quick Check · JS Fundamentals',
      prompt: 'You want a variable whose binding cannot be reassigned later. Which keyword should you use?',
      payload: {
        options: [
          { id: 'a', label: 'const' },
          { id: 'b', label: 'let' },
          { id: 'c', label: 'var' },
          { id: 'd', label: 'static' },
        ],
      },
      correctAnswer: 'a',
      explanation: 'const prevents variable reassignment (though properties inside an object can still be mutated).',
      followUpWhy: {
        prompt: 'Why can you still push to a const array?',
        answer: 'const locks the reference to the array, not the contents inside it.',
      },
      reactions: [
        {
          persona: 'hype_intern',
          onCorrect: 'Clean! Defaulting to const saves so many accidental reassignments.',
          onWrong: 'Careful — that one lets the reference get overwritten later.',
        },
      ],
      tags: ['variables', 'syntax'],
      status: 'approved',
    },
    {
      categoryId: jsCat._id,
      levelKey: 'learner',
      postType: 'what-prints',
      ticketTitle: 'Slack from Senior · Type Coercion',
      prompt: 'Before we merge this helper, what does this log?',
      payload: {
        language: 'javascript',
        code: `const qty = "3";\nconst bonus = 2;\nconsole.log(qty + bonus);`,
        options: [
          { id: 'a', label: '"32"' },
          { id: 'b', label: '5' },
          { id: 'c', label: 'NaN' },
          { id: 'd', label: 'TypeError' },
        ],
      },
      correctAnswer: 'a',
      explanation: 'With +, if either operand is a string, JS converts the other to a string and concatenates.',
      followUpWhy: {
        prompt: 'How do you make sure it adds numerically?',
        answer: 'Convert explicitly with Number(qty) + bonus.',
      },
      reactions: [
        {
          persona: 'sarcastic_qa',
          onCorrect: 'You survived JS coercion. Congrats, checkout total is safe.',
          onWrong: 'Congrats, the user just got billed "32" instead of 5.',
        },
      ],
      tags: ['types', 'coercion'],
      status: 'approved',
    },
    {
      categoryId: jsCat._id,
      levelKey: 'learner',
      postType: 'type-the-fix',
      ticketTitle: 'Ticket #102 · Strict Equality',
      prompt: 'Fix the comparison operator so "5" === 5 is false (strict equality).',
      payload: {
        language: 'javascript',
        before: 'if (userInput ',
        blankPlaceholder: '??',
        after: ' 5) {\n  grantAccess();\n}',
        quickTokens: ['===', '!==', '==', '=>', '&&', '||'],
      },
      correctAnswer: '===',
      explanation: '=== checks both value and type without implicit coercion.',
      reactions: [
        {
          persona: 'grumpy_lead',
          onCorrect: 'Finally. Never trust == with user input.',
          onWrong: 'Loose equality in an auth check? Come on.',
        },
      ],
      tags: ['operators', 'equality'],
      status: 'approved',
    },
    {
      categoryId: reactCat._id,
      levelKey: 'sde1',
      postType: 'what-prints',
      ticketTitle: 'Ticket #402 · Stale State',
      prompt: 'User clicks "+2" once. What does count become after this render?',
      payload: {
        language: 'jsx',
        code: `const [count, setCount] = useState(0);\n\nfunction handleAdd() {\n  setCount(count + 1);\n  setCount(count + 1);\n}`,
        options: [
          { id: 'a', label: '1' },
          { id: 'b', label: '2' },
          { id: 'c', label: '0' },
          { id: 'd', label: 'Throws Error' },
        ],
      },
      correctAnswer: 'a',
      explanation: 'Both calls read the same snapshot of count (0), so React batches them to 1.',
      followUpWhy: {
        prompt: 'How do you make both updates apply?',
        answer: 'Use the updater form: setCount((c) => c + 1).',
      },
      reactions: [
        {
          persona: 'grumpy_lead',
          onCorrect: 'Good catch. Always use functional updates when depending on previous state.',
          onWrong: 'Classic React trap — count is frozen for that render.',
        },
      ],
      tags: ['react', 'state'],
      status: 'approved',
    },
    {
      categoryId: nodeCat._id,
      levelKey: 'intern',
      postType: 'mcq',
      ticketTitle: 'API Bug · Express Response',
      prompt: 'Your Express middleware sends 401 Unauthorized, then crashes with "Cannot set headers after they are sent". Why?',
      payload: {
        options: [
          { id: 'a', label: 'Missing return after res.status(401).json(...)' },
          { id: 'b', label: 'Express requires res.end() before res.json()' },
          { id: 'c', label: '401 cannot have a JSON body' },
          { id: 'd', label: 'app.use(express.json()) was called twice' },
        ],
      },
      correctAnswer: 'a',
      explanation: 'res.status(401).json(...) sends the response but does not stop JS execution; without return, next() or later code still runs.',
      reactions: [
        {
          persona: 'sarcastic_qa',
          onCorrect: 'Early return FTW. Server logs are quiet again.',
          onWrong: 'Nope — execution kept marching right past res.json().',
        },
      ],
      tags: ['express', 'middleware'],
      status: 'approved',
    },
  ];

  await Question.insertMany(placeholderQuestions);
  console.log(`Seeded ${LEVELS.length} levels, ${CATEGORIES.length} categories, ${placeholderQuestions.length} placeholder questions.`);
}
