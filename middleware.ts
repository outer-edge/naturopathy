import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Define public routes that don't require authentication
const publicRoutes = createRouteMatcher([
  '/', // Landing page
  '/api/health', // Health check endpoint
  '/r(.*)', // Patient recommendation view (token-based)
  '/sign-in(.*)', // Clerk sign-in pages
  '/sign-up(.*)', // Clerk sign-up pages
])

// Define routes that require authentication
const protectedRoutes = createRouteMatcher([
  '/dashboard(.*)', // All dashboard routes
  '/api/upload(.*)', // File upload endpoints
  '/api/recommendations(.*)', // Recommendation management
  '/api/products(.*)', // Product management (POST/PUT/DELETE)
])

export default clerkMiddleware((auth, req) => {
  // Allow public routes
  if (publicRoutes(req)) {
    return
  }

  // Require authentication for protected routes
  if (protectedRoutes(req)) {
    auth().protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}