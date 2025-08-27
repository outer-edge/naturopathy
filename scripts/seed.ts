import { db } from '../lib/db';
import { patients, products } from '../db/schema';

async function main() {
  const [pat] = await db.insert(patients).values({
    email: 'demo.patient@example.com',
    name: 'Demo Patient',
    tz: 'Pacific/Auckland',
  }).onConflictDoNothing().returning();

  const catalog = [
    { name: 'Magnesium Glycinate', brand: 'Pure', form: 'Capsules', strength: '120 mg', notes: null },
    { name: 'Vitamin D3', brand: 'Daily', form: 'Softgels', strength: '1000 IU', notes: null },
    { name: 'Probiotic Blend', brand: 'GutWell', form: 'Capsules', strength: '50B CFU', notes: null },
    { name: 'Fish Oil', brand: 'OmegaPlus', form: 'Softgels', strength: '1000 mg', notes: null },
    { name: 'Ashwagandha', brand: 'Herbal', form: 'Capsules', strength: '500 mg', notes: null },
    { name: 'Milk Thistle', brand: 'LiverCare', form: 'Tablets', strength: 'Standardized', notes: null },
    { name: 'Zinc Picolinate', brand: 'MineralPro', form: 'Capsules', strength: '22 mg', notes: null },
    { name: 'B-Complex', brand: 'Vitality', form: 'Tablets', strength: 'Balanced', notes: null },
    { name: 'Curcumin', brand: 'TurmericMax', form: 'Capsules', strength: '500 mg', notes: null },
    { name: 'Electrolyte Powder', brand: 'HydraMix', form: 'Powder', strength: 'Multi', notes: null },
  ];

  for (const p of catalog) {
    await db.insert(products).values(p as any);
  }

  console.log('Seed complete', { patient: pat?.email || 'existing' });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

