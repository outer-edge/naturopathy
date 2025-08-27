import { requireAuthRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { saveSummary } from '@/lib/blob';
import { summaries } from '@/db/schema';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { userId } = requireAuthRole('practitioner');
    const form = await req.formData();
    const file = form.get('file');
    const patientIdRaw = form.get('patientId');
    if (!(file instanceof File)) return new Response('file required', { status: 400 });
    const patientId = Number(patientIdRaw);
    if (!patientId) return new Response('invalid patientId', { status: 400 });

    const key = `summaries/patient-${patientId}/${Date.now()}`;
    const url = await saveSummary(file, key);

    await db.insert(summaries).values({
      patientId,
      blobUrl: url,
      uploadedBy: userId,
    });

    return Response.json({ ok: true, url });
  } catch (e: any) {
    const status = e?.status || 500;
    return new Response(e?.message || 'error', { status });
  }
}

