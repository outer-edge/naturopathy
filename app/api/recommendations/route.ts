import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'
import { recommendations, recommendationItems } from '@/db/schema'
import { recommendationSchema } from '@/lib/utils'
import { generateShareToken } from '@/lib/utils'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validation = recommendationSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { patientId, notes, items } = validation.data

    // Generate share token for the recommendation
    const shareToken = generateShareToken()

    // Create recommendation and items in a transaction
    const result = await db.transaction(async (tx) => {
      // Insert recommendation
      const [recommendation] = await tx.insert(recommendations).values({
        patientId,
        createdBy: userId,
        notes,
        shareToken,
      }).returning()

      // Insert recommendation items
      const recommendationItemsData = items.map(item => ({
        recommendationId: recommendation.id,
        productId: item.productId,
        dosage: item.dosage,
        frequency: item.frequency,
        instructions: item.instructions,
      }))

      await tx.insert(recommendationItems).values(recommendationItemsData)

      return recommendation
    })

    return NextResponse.json({
      success: true,
      recommendation: {
        id: result.id,
        shareToken: result.shareToken,
        createdAt: result.createdAt,
      },
    })
  } catch (error) {
    console.error('Error creating recommendation:', error)
    return NextResponse.json(
      { error: 'Failed to create recommendation' },
      { status: 500 }
    )
  }
}