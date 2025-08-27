import { put } from '@vercel/blob';
import { requireEnv } from '@/lib/env';

// Save a file buffer to Vercel Blob under a provided key (path-like)
export async function saveSummary(file: File | Blob, key: string) {
  const token = requireEnv('BLOB_READ_WRITE_TOKEN');
  const res = await put(key, file, {
    access: 'private',
    token,
  });
  return res.url;
}

