import { db, migrationClient } from '../db'
import { patients, products } from '../db/schema'

async function seed() {
  console.log('🌱 Starting database seed...')

  try {
    // Clear existing data
    console.log('Clearing existing data...')
    await migrationClient.query('TRUNCATE TABLE email_queue CASCADE')
    await migrationClient.query('TRUNCATE TABLE recommendation_items CASCADE')
    await migrationClient.query('TRUNCATE TABLE recommendations CASCADE')
    await migrationClient.query('TRUNCATE TABLE summaries CASCADE')
    await migrationClient.query('TRUNCATE TABLE products CASCADE')
    await migrationClient.query('TRUNCATE TABLE patients CASCADE')

    // Insert sample patient
    console.log('Adding sample patient...')
    const [samplePatient] = await db.insert(patients).values({
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      tz: 'Pacific/Auckland',
    }).returning()

    console.log(`✅ Added patient: ${samplePatient.name}`)

    // Insert naturopathy products
    console.log('Adding naturopathy products...')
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
      {
        name: 'Vitamin C',
        brand: 'Pure Encapsulations',
        form: 'capsules',
        strength: '1000mg',
        notes: 'Ascorbic acid for immune support and collagen synthesis',
      },
      {
        name: 'Omega-3',
        brand: 'Nordic Naturals',
        form: 'liquid',
        strength: '1000mg',
        notes: 'Lemon-flavored liquid for easy absorption',
      },
    ]

    const insertedProducts = await db.insert(products).values(sampleProducts).returning()

    console.log(`✅ Added ${insertedProducts.length} products:`)
    insertedProducts.forEach(product => {
      console.log(`  - ${product.name} (${product.brand})`)
    })

    console.log('\n🎉 Database seeding completed successfully!')
    console.log('\nSample data:')
    console.log(`- 1 patient: ${samplePatient.name} (${samplePatient.email})`)
    console.log(`- ${insertedProducts.length} products`)
    console.log('\nYou can now:')
    console.log('1. Run the development server: pnpm dev')
    console.log('2. Sign in with Clerk')
    console.log('3. Start creating recommendations!')

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  } finally {
    await migrationClient.end()
  }
}

seed()