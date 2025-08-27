import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

/**
 * Get the current authenticated user from Clerk
 * @returns User object or null if not authenticated
 */
export async function getCurrentUser() {
  const { userId, user } = await auth()
  
  if (!userId || !user) {
    return null
  }
  
  return {
    id: userId,
    email: user.emailAddresses[0]?.emailAddress,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
  }
}

/**
 * Require authentication - redirects to sign-in if not authenticated
 * @returns User object
 */
export async function requireAuth() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/sign-in')
  }
  
  return user
}

/**
 * Check if user has practitioner role
 * @param user - User object from getCurrentUser
 * @returns True if user has practitioner role
 */
export function hasPractitionerRole(user: any): boolean {
  // Check JWT claims for practitioner role
  // This assumes you've configured Clerk JWT template with role claims
  const roles = user?.publicMetadata?.roles || []
  return roles.includes('practitioner')
}

/**
 * Require practitioner role - redirects to dashboard if not authorized
 * @returns User object with practitioner role
 */
export async function requirePractitioner() {
  const user = await requireAuth()
  
  if (!hasPractitionerRole(user)) {
    redirect('/dashboard')
  }
  
  return user
}

/**
 * Get user's display name
 * @param user - User object
 * @returns Formatted display name
 */
export function getUserDisplayName(user: any): string {
  if (user?.fullName) {
    return user.fullName
  }
  
  if (user?.firstName || user?.lastName) {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim()
  }
  
  return user?.email || 'Unknown User'
}