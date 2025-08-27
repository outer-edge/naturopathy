import { requireAuthRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { emailQueue, patients, recommendations } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { nextLocalMorningUtc } from '@/lib/tz';
import { requireEnv } from '@/lib/env';
import { sendRecommendationEmail } from '@/lib/email';

export const runtime = 'nodejs';

const schema = z.object({
  recommendationId: z.coerce.number().int().positive(),
  sendNow: z.union([z.boolean(), z.string()]).optional().transform((v) => {
    if (typeof v === 'string') return v === 'true';
    return !!v;
  }).pipe(z.boolean()).optional().default(false),
});

export async function POST(request: Request) {
  try {
    requireAuthRole('practitioner');
    const data = schema.parse(await request.json());

    const rec = (await db.select().from(recommendations).where(eq(recommendations.id, data.recommendationId)).limit(1))[0];
    if (!rec) return new Response('not found', { status: 404 });
    const pat = (await db.select().from(patients).where(eq(patients.id, rec.patientId)).limit(1))[0];
    if (!pat) return new Response('patient not found', { status: 404 });

    const url = `${requireEnv('APP_BASE_URL')}/r/${rec.shareToken}`;

    const deliverAfterUtc = nextLocalMorningUtc(pat.tz || 'Pacific/Auckland', 9);
    const [row] = await db.insert(emailQueue).values({
      patientId: rec.patientId,
      recommendationId: rec.id,
      deliverAfterUtc: new Date(deliverAfterUtc),
      status: 'pending',
    }).returning();

    if (data.sendNow) {
      await sendRecommendationEmail(pat.email, url);
      return Response.json({ ok: true, queuedId: row.id, sent: true });
    }

    return Response.json({ ok: true, queuedId: row.id });
  } catch (e: any) {
    const status = e?.status || 400;
    return new Response(e?.message || 'invalid', { status });
  }
}

