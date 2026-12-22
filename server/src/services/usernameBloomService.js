import { User } from '../models/User.js';

// 65,536 bits = 8 KB compact Bloom filter (k = 5 hashes)
export const BLOOM_BIT_COUNT = 65536;
export const BLOOM_HASH_COUNT = 5;

const bitset = new Uint8Array(BLOOM_BIT_COUNT >> 3);
let initialized = false;
let initPromise = null;

function hashPair(str) {
  let h1 = 2166136261;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 16777619);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 2246822519);
  }
  return [h1 >>> 0, (h2 >>> 0) | 1];
}

function getPositions(username) {
  const key = String(username || '').trim().toLowerCase();
  const [h1, h2] = hashPair(key);
  const positions = new Array(BLOOM_HASH_COUNT);
  for (let i = 0; i < BLOOM_HASH_COUNT; i++) {
    positions[i] = ((h1 + Math.imul(i, h2)) >>> 0) % BLOOM_BIT_COUNT;
  }
  return positions;
}

export function addUsernameToBloom(username) {
  const key = String(username || '').trim().toLowerCase();
  if (!key) return;
  for (const pos of getPositions(key)) {
    bitset[pos >> 3] |= 1 << (pos & 7);
  }
}

export function bloomMightContainUsername(username) {
  const key = String(username || '').trim().toLowerCase();
  if (!key) return false;
  for (const pos of getPositions(key)) {
    if ((bitset[pos >> 3] & (1 << (pos & 7))) === 0) {
      return false;
    }
  }
  return true;
}

export async function ensureUsernameBloomInitialized() {
  if (initialized) return;
  if (!initPromise) {
    initPromise = User.find()
      .select('username')
      .lean()
      .then((users) => {
        for (const u of users) {
          if (u.username) addUsernameToBloom(u.username);
        }
        initialized = true;
      })
      .catch(() => {
        initPromise = null;
      });
  }
  await initPromise;
}

export function exportUsernameBloom() {
  return {
    bitsBase64: Buffer.from(bitset).toString('base64'),
    bitCount: BLOOM_BIT_COUNT,
    hashCount: BLOOM_HASH_COUNT,
  };
}

export function resetUsernameBloomForTests() {
  bitset.fill(0);
  initialized = true;
  initPromise = null;
}
