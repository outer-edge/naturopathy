import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import React from 'react';

export const metadata = {
  title: 'Naturopathy Care',
  description: 'Personalized naturopathy recommendations',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}

