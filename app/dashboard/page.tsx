import { auth } from '@clerk/nextjs';
import Link from 'next/link';
import { db } from '@/lib/db';
import { patients } from '@/db/schema';
import { desc } from 'drizzle-orm';

export const runtime = 'edge';

export default async function DashboardPage() {
  const { userId } = auth();
  if (!userId) return null;
  const rows = await db.select().from(patients).orderBy(desc(patients.createdAt)).limit(20);
  return (
    <div className="container">
      <h1>Dashboard</h1>
      <div className="card">
        <h2>Patients</h2>
        <ul>
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/dashboard/patients/${p.id}`}>{p.name} ({p.email})</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

