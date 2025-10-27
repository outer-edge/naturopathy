import { randomBytes } from 'crypto'
import { z } from 'zod'

/**
 * Generate a secure random token for recommendation sharing
 * @returns Base64URL encoded token
 */
export function generateShareToken(): string {
  return randomBytes(32).toString('base64url')
}

/**
 * Validate email format
 */
export const emailSchema = z.string().email('Invalid email address')

/**
 * Validate patient data
 */
export const patientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: emailSchema,
  tz: z.string().min(1, 'Timezone is required'),
})

/**
 * Validate product data
 */
export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  brand: z.string().min(1, 'Brand is required'),
  form: z.string().min(1, 'Form is required'),
  strength: z.string().min(1, 'Strength is required'),
  notes: z.string().optional(),
})

/**
 * Validate recommendation item data
 */
export const recommendationItemSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  dosage: z.string().min(1, 'Dosage is required'),
  frequency: z.string().min(1, 'Frequency is required'),
  instructions: z.string().optional(),
})

/**
 * Validate recommendation data
 */
export const recommendationSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  notes: z.string().optional(),
  items: z.array(recommendationItemSchema).min(1, 'At least one item is required'),
})

/**
 * Format date for display
 */
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-NZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Format datetime for display
 */
export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-NZ', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Capitalize first letter of each word
 */
export function capitalizeWords(str: string): string {
  return str.replace(/\b\w/g, (char) => char.toUpperCase())
}

/**
 * Truncate text to specified length
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}