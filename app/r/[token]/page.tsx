import { db } from '@/lib/db';
import { recommendations, recommendationItems, products, patients, summaries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';

export const runtime = 'edge';

type Props = { params: { token: string } };

export default async function RecommendationPublicPage({ params }: Props) {
  const token = params.token;
  const rec = (await db.select().from(recommendations).where(eq(recommendations.shareToken, token)).limit(1))[0];
  if (!rec) return notFound();
  const patient = (await db.select().from(patients).where(eq(patients.id, rec.patientId)).limit(1))[0];
  const items = await db.select({
    id: recommendationItems.id,
    dosage: recommendationItems.dosage,
    frequency: recommendationItems.frequency,
    instructions: recommendationItems.instructions,
    productName: products.name,
    productBrand: products.brand,
    productForm: products.form,
    productStrength: products.strength,
  }).from(recommendationItems)
    .leftJoin(products, eq(recommendationItems.productId, products.id))
    .where(eq(recommendationItems.recommendationId, rec.id));

  const summary = (await db.select().from(summaries)
    .where(eq(summaries.patientId, rec.patientId)).limit(1))[0];

  return (
    <div className="container stack">
      <div className="card">
        <h1>Recommendations</h1>
        <p>for {patient?.name}</p>
      </div>
      {rec.notes && (
        <div className="card">
          <h2>Notes</h2>
          <p>{rec.notes}</p>
        </div>
      )}
      <div className="stack">
        {items.map((it) => (
          <div className="card" key={it.id}>
            <strong>{it.productName}</strong> · {it.productBrand} · {it.productForm} · {it.productStrength}
            <div>Dosage: {it.dosage}</div>
            <div>Frequency: {it.frequency}</div>
            {it.instructions && <div>Instructions: {it.instructions}</div>}
          </div>
        ))}
      </div>
      {summary && (
        <div className="card">
          <a className="btn" href={summary.blobUrl} target="_blank">View appointment summary</a>
        </div>
      )}
    </div>
  );
}

