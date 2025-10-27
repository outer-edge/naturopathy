import { put } from '@vercel/blob'
import { randomUUID } from 'crypto'

/**
 * Upload a file to Vercel Blob storage
 * @param file - The file to upload
 * @param key - Optional custom key, will generate UUID if not provided
 * @returns The blob URL and metadata
 */
export async function saveSummary(file: File, key?: string): Promise<{ url: string; pathname: string }> {
  const filename = key || `${randomUUID()}-${file.name}`
  
  const { url, pathname } = await put(filename, file, {
    access: 'public',
    addRandomSuffix: false,
  })

  return { url, pathname }
}

/**
 * Generate a unique filename for summary uploads
 */
export function generateSummaryKey(originalName: string): string {
  const timestamp = Date.now()
  const extension = originalName.split('.').pop() || 'pdf'
  return `summaries/${timestamp}-${randomUUID()}.${extension}`
}