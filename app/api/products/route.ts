import { db } from '@/lib/db';
import { products } from '@/db/schema';
import { ilike } from 'drizzle-orm/pg-core/expressions';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const limit = Math.min(Number(searchParams.get('limit') || 20), 50);
  let rows;
  if (q) {
    const pattern = `%${q}%`;
    // Use ilike for case-insensitive match
    rows = await db.select().from(products)
      .where(ilike(products.name, pattern));
  } else {
    rows = await db.select().from(products).limit(limit);
  }
  return Response.json(rows);
}

