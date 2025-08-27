import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import React from 'react';
import { env } from '@/lib/env';

export const metadata = {
  title: 'Naturopathy Care',
  description: 'Personalized naturopathy recommendations',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const hasClerk = !!env.CLERK_PUBLISHABLE_KEY;
  const body = (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
  if (!hasClerk) return body;
  return <ClerkProvider>{body}</ClerkProvider>;
}

