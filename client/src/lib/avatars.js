import { apiFetch } from '../api/client';

const ANIME_SEEDS = [
  'akira',
  'sakura',
  'ren',
  'yuki',
  'kaito',
  'hana',
  'sora',
  'mei',
  'ryu',
  'kuro',
];

export function getAnimeAvatarUrl(seed) {
  return `https://api.dicebear.com/9.x/lorelei/png?seed=${encodeURIComponent(seed)}&backgroundColor=18181b`;
}

export function getRandomAnimeAvatar(fallbackSeed) {
  const seed =
    fallbackSeed || ANIME_SEEDS[Math.floor(Math.random() * ANIME_SEEDS.length)];
  return getAnimeAvatarUrl(seed);
}

export const PRESET_ANIME_AVATARS = ANIME_SEEDS.slice(0, 6).map((seed) => ({
  seed,
  url: getAnimeAvatarUrl(seed),
}));

export function compressImage(file, maxSize = 480, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ blob: null, dataUrl: canvas.toDataURL('image/jpeg', quality) });
              return;
            }
            const r2 = new FileReader();
            r2.onload = () => resolve({ blob, dataUrl: r2.result });
            r2.readAsDataURL(blob);
          },
          'image/webp',
          quality
        );
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadAvatarImage(file) {
  const { blob, dataUrl } = await compressImage(file, 480, 0.82);

  try {
    const sig = await apiFetch('/api/auth/cloudinary-signature');
    if (sig.enabled && blob) {
      const formData = new FormData();
      formData.append('file', blob, 'avatar.webp');
      formData.append('api_key', sig.apiKey);
      formData.append('timestamp', String(sig.timestamp));
      formData.append('signature', sig.signature);
      formData.append('folder', sig.folder);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
      if (res.ok) {
        const uploaded = await res.json();
        if (uploaded.secure_url) {
          return uploaded.secure_url.replace(
            '/upload/',
            '/upload/f_auto,q_auto,w_480,c_fill/'
          );
        }
      }
    }
  } catch {
    // Fallback to client-compressed dataURL if Cloudinary is not configured yet
  }

  return dataUrl;
}
