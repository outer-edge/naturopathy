import { db, migrationClient } from '../db'
import { patients, products } from '../db/schema'

async function deploySetup() {
  console.log('🚀 Starting deployment setup...')

  try {
    // Check if we have any products (to avoid re-seeding)
    const existingProducts = await db.select().from(products).limit(1)
    
    if (existingProducts.length > 0) {
      console.log('✅ Database already has data, skipping seed...')
      return
    }

    console.log('📦 Seeding database with initial data...')

    // Insert sample patient
    const [samplePatient] = await db.insert(patients).values({
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      tz: 'Pacific/Auckland',
    }).returning()

    console.log(`✅ Added patient: ${samplePatient.name}`)

    // Insert naturopathy products
    const sampleProducts = [
      {
        name: 'Magnesium Glycinate',
        brand: 'Pure Encapsulations',
        form: 'capsules',
        strength: '120mg',
        notes: 'Gentle on stomach, supports muscle relaxation and sleep',
      },
      {
        name: 'Vitamin D3',
        brand: 'Thorne Research',
        form: 'softgels',
        strength: '1000 IU',
        notes: 'Supports bone health and immune function',
      },
      {
        name: 'Probiotic',
        brand: 'Garden of Life',
        form: 'capsules',
        strength: '50B CFU',
        notes: 'Supports digestive health and immune system',
      },
      {
        name: 'Fish Oil',
        brand: 'Nordic Naturals',
        form: 'softgels',
        strength: '1000mg',
        notes: 'High EPA/DHA ratio, supports heart and brain health',
      },
      {
        name: 'Ashwagandha',
        brand: 'Gaia Herbs',
        form: 'capsules',
        strength: '500mg',
        notes: 'Adaptogenic herb for stress support and energy',
      },
      {
        name: 'Milk Thistle',
        brand: 'Jarrow Formulas',
        form: 'capsules',
        strength: '150mg',
        notes: 'Supports liver health and detoxification',
      },
      {
        name: 'Zinc Picolinate',
        brand: 'Solgar',
        form: 'tablets',
        strength: '22mg',
        notes: 'Highly bioavailable zinc for immune support',
      },
      {
        name: 'B-Complex',
        brand: 'Pure Encapsulations',
        form: 'capsules',
        strength: 'B-50 Complex',
        notes: 'Complete B-vitamin complex for energy and nervous system',
      },
      {
        name: 'Curcumin',
        brand: 'Thorne Research',
        form: 'capsules',
        strength: '500mg',
        notes: 'Meriva curcumin for anti-inflammatory support',
      },
      {
        name: 'Electrolyte Powder',
        brand: 'Trace Minerals',
        form: 'powder',
        strength: '40 servings',
        notes: 'Complete electrolyte blend with trace minerals',
      },
    ]

    const insertedProducts = await db.insert(products).values(sampleProducts).returning()

    console.log(`✅ Added ${insertedProducts.length} products`)
    console.log('🎉 Deployment setup completed successfully!')

  } catch (error) {
    console.error('❌ Error during deployment setup:', error)
    throw error
  } finally {
    await migrationClient.end()
  }
}

// Only run if this script is called directly
if (require.main === module) {
  deploySetup()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}