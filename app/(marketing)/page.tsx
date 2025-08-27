import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';

export default function Page() {
  return (
    <div className="container">
      <div className="stack">
        <h1>Naturopathy Care</h1>
        <p>Personalized product recommendations delivered securely to your patients.</p>
        <div>
          <SignedOut>
            <SignInButton>
              <button className="btn">Sign in</button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton />
            <Link href="/dashboard" className="btn" style={{ marginLeft: 12 }}>Go to Dashboard</Link>
          </SignedIn>
        </div>
      </div>
    </div>
  );
}

