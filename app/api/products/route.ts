import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { products } from '@/db/schema'
import { eq, ilike, or } from 'drizzle-orm'

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let productsQuery = db.select().from(products)

    // Add search filter if query provided
    if (query) {
      productsQuery = productsQuery.where(
        or(
          ilike(products.name, `%${query}%`),
          ilike(products.brand, `%${query}%`),
          ilike(products.notes, `%${query}%`)
        )
      )
    }

    // Add pagination
    productsQuery = productsQuery.limit(limit).offset(offset)

    const results = await productsQuery

    return NextResponse.json({
      products: results,
      pagination: {
        limit,
        offset,
        total: results.length,
      },
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}