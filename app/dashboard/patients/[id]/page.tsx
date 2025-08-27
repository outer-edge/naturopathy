import { db } from '@/lib/db';
import { patients, summaries } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { notFound } from 'next/navigation';

export const runtime = 'edge';

type Props = { params: { id: string } };

export default async function PatientPage({ params }: Props) {
  const id = Number(params.id);
  const row = (await db.select().from(patients).where(eq(patients.id, id)).limit(1))[0];
  if (!row) return notFound();
  const files = await db.select().from(summaries).where(eq(summaries.patientId, id)).orderBy(desc(summaries.createdAt)).limit(10);

  return (
    <div className="container stack">
      <div className="card">
        <h1>{row.name}</h1>
        <p>{row.email} • TZ: {row.tz}</p>
      </div>

      <div className="card stack">
        <h2>Upload appointment summary</h2>
        <form action="/api/upload/summary" method="post" encType="multipart/form-data">
          <input type="hidden" name="patientId" value={row.id} />
          <input type="file" name="file" required />
          <button className="btn" type="submit">Upload</button>
        </form>
      </div>

      <div className="card stack">
        <h2>Summaries</h2>
        <ul>
          {files.map((f) => (
            <li key={f.id}><a href={f.blobUrl} target="_blank">{new Date(f.createdAt).toLocaleString()}</a></li>
          ))}
        </ul>
      </div>

      <div className="card stack">
        <h2>Create recommendation</h2>
        <RecommendationForm patientId={row.id} />
      </div>
    </div>
  );
}

function RecommendationForm({ patientId }: { patientId: number }) {
  return (
    <form className="stack" method="post" action="/api/recommendations">
      <input type="hidden" name="patientId" value={patientId} />
      <label>Notes
        <textarea name="notes" rows={3} />
      </label>
      <fieldset className="card stack">
        <legend>Add item</legend>
        <ProductPicker />
      </fieldset>
      <button className="btn" type="submit">Save Recommendation</button>
    </form>
  );
}

function ProductPicker() {
  return (
    <div className="stack">
      <label>Product ID<input name="items[0][productId]" type="number" required /></label>
      <label>Dosage<input name="items[0][dosage]" type="text" required /></label>
      <label>Frequency<input name="items[0][frequency]" type="text" required /></label>
      <label>Instructions<textarea name="items[0][instructions]" rows={2} /></label>
    </div>
  );
}

