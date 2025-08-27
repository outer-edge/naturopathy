import { requireAuthRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { recommendations, recommendationItems } from '@/db/schema';
import { z } from 'zod';
import crypto from 'node:crypto';

export const runtime = 'nodejs';

const itemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  instructions: z.string().optional().default(''),
});

const bodySchema = z.object({
  patientId: z.coerce.number().int().positive(),
  notes: z.string().optional().default(''),
  items: z.array(itemSchema).min(1),
});

export async function POST(request: Request) {
  try {
    const { userId } = requireAuthRole('practitioner');
    const contentType = request.headers.get('content-type') || '';
    let data: unknown;
    if (contentType.includes('application/json')) {
      data = await request.json();
    } else {
      const form = await request.formData();
      data = {
        patientId: form.get('patientId'),
        notes: form.get('notes') || '',
        items: [
          {
            productId: form.get('items[0][productId]'),
            dosage: String(form.get('items[0][dosage]') || ''),
            frequency: String(form.get('items[0][frequency]') || ''),
            instructions: String(form.get('items[0][instructions]') || ''),
          },
        ],
      };
    }

    const parsed = bodySchema.parse(data);

    const token = crypto.randomBytes(32).toString('base64url');

    const [rec] = await db.insert(recommendations).values({
      patientId: parsed.patientId,
      createdBy: userId,
      notes: parsed.notes,
      shareToken: token,
    }).returning();

    if (parsed.items?.length) {
      await db.insert(recommendationItems).values(
        parsed.items.map((i) => ({
          recommendationId: rec.id,
          productId: i.productId,
          dosage: i.dosage,
          frequency: i.frequency,
          instructions: i.instructions,
        }))
      );
    }

    return Response.json({ id: rec.id, shareToken: rec.shareToken });
  } catch (e: any) {
    const status = e?.status || 400;
    return new Response(e?.message || 'invalid', { status });
  }
}

