import { db } from '@/lib/db';
import { emailQueue, patients, recommendations } from '@/db/schema';
import { and, eq, lte } from 'drizzle-orm';
import { sendRecommendationEmail } from '@/lib/email';
import { requireEnv } from '@/lib/env';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua.includes('vercel-cron/1.0')) {
    // Still allow manual invocation but mark as unauthorized if needed
    // return new Response('forbidden', { status: 403 });
  }

  const due = await db.select().from(emailQueue)
    .where(and(eq(emailQueue.status, 'pending'), lte(emailQueue.deliverAfterUtc, new Date())))
    .limit(50);

  const base = requireEnv('APP_BASE_URL');
  const results: any[] = [];

  for (const q of due) {
    try {
      const [rec] = await db.select().from(recommendations).where(eq(recommendations.id, q.recommendationId)).limit(1);
      const [pat] = await db.select().from(patients).where(eq(patients.id, q.patientId)).limit(1);
      if (!rec || !pat) throw new Error('missing rec or patient');
      const url = `${base}/r/${rec.shareToken}`;
      await sendRecommendationEmail(pat.email, url);
      await db.update(emailQueue).set({ status: 'sent', lastError: null }).where(eq(emailQueue.id, q.id));
      results.push({ id: q.id, status: 'sent' });
    } catch (err: any) {
      await db.update(emailQueue).set({ status: 'failed', lastError: String(err?.message || err) }).where(eq(emailQueue.id, q.id));
      results.push({ id: q.id, status: 'failed' });
    }
  }

  return Response.json({ processed: results.length, results });
}

