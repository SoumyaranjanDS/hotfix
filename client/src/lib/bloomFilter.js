export function decodeBloomFilter({ bitsBase64, bitCount = 65536, hashCount = 5 }) {
  if (!bitsBase64) return null;
  const binary = atob(bitsBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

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

  return {
    mightContain(username) {
      const key = String(username || '').trim().toLowerCase();
      if (!key) return false;
      const [h1, h2] = hashPair(key);
      for (let i = 0; i < hashCount; i++) {
        const pos = ((h1 + Math.imul(i, h2)) >>> 0) % bitCount;
        if ((bytes[pos >> 3] & (1 << (pos & 7))) === 0) {
          return false;
        }
      }
      return true;
    },
  };
}
