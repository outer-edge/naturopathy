import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export default clerkMiddleware({
  publicRoutes: ['/', '/api/health', '/r(.*)'],
  afterAuth: (auth, req) => {
    const url = new URL(req.url);
    const path = url.pathname;
    const isPost = req.method === 'POST';

    // Protect dashboard
    if (path.startsWith('/dashboard') && !auth.userId) {
      return auth.redirectToSignIn({ returnBackUrl: req.url });
    }

    // Protect mutating API routes (POST) except public ones
    const isApi = path.startsWith('/api');
    const isPublicApi = path.startsWith('/api/health') || path.startsWith('/r/');
    if (isApi && isPost && !isPublicApi && !auth.userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    return NextResponse.next();
  },
});

export const config = {
  matcher: ['/((?!.+\.[\w]+$|_next).*)', '/', '/(api)(.*)'],
};

