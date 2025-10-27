import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'
import { recommendations, patients, emailQueue } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { sendRecommendationEmail } from '@/lib/email'
import { nextLocalMorningUtc } from '@/lib/tz'
import { z } from 'zod'

export const runtime = 'nodejs'

const sendSchema = z.object({
  recommendationId: z.string().uuid('Invalid recommendation ID'),
  sendImmediately: z.boolean().default(false),
})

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
    const validation = sendSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { recommendationId, sendImmediately } = validation.data

    // Get recommendation with patient details
    const [recommendation] = await db
      .select({
        id: recommendations.id,
        shareToken: recommendations.shareToken,
        notes: recommendations.notes,
        patientId: recommendations.patientId,
        patientName: patients.name,
        patientEmail: patients.email,
        patientTz: patients.tz,
      })
      .from(recommendations)
      .innerJoin(patients, eq(recommendations.patientId, patients.id))
      .where(eq(recommendations.id, recommendationId))

    if (!recommendation) {
      return NextResponse.json(
        { error: 'Recommendation not found' },
        { status: 404 }
      )
    }

    // Build the secure URL
    const secureUrl = `${process.env.APP_BASE_URL}/r/${recommendation.shareToken}`

    if (sendImmediately) {
      // Send email immediately
      try {
        await sendRecommendationEmail(
          recommendation.patientEmail,
          recommendation.patientName,
          secureUrl,
          'Your Naturopath' // TODO: Get practitioner name from auth
        )

        // Mark as sent in queue
        await db.insert(emailQueue).values({
          patientId: recommendation.patientId,
          recommendationId: recommendation.id,
          deliverAfterUtc: new Date().toISOString(),
          status: 'sent',
        })

        return NextResponse.json({
          success: true,
          message: 'Email sent successfully',
        })
      } catch (emailError) {
        console.error('Error sending email:', emailError)
        
        // Log failed attempt
        await db.insert(emailQueue).values({
          patientId: recommendation.patientId,
          recommendationId: recommendation.id,
          deliverAfterUtc: new Date().toISOString(),
          status: 'failed',
          lastError: emailError instanceof Error ? emailError.message : 'Unknown error',
        })

        return NextResponse.json(
          { error: 'Failed to send email' },
          { status: 500 }
        )
      }
    } else {
      // Schedule email for next morning in patient's timezone
      const deliverAfterUtc = nextLocalMorningUtc(recommendation.patientTz)

      await db.insert(emailQueue).values({
        patientId: recommendation.patientId,
        recommendationId: recommendation.id,
        deliverAfterUtc,
        status: 'pending',
      })

      return NextResponse.json({
        success: true,
        message: 'Email scheduled for delivery',
        scheduledFor: deliverAfterUtc,
      })
    }
  } catch (error) {
    console.error('Error sending recommendation:', error)
    return NextResponse.json(
      { error: 'Failed to send recommendation' },
      { status: 500 }
    )
  }
}