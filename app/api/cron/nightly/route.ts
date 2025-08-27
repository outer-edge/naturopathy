import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { emailQueue, recommendations, patients } from '@/db/schema'
import { eq, and, lte } from 'drizzle-orm'
import { sendRecommendationEmail } from '@/lib/email'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    // Validate that this is a Vercel cron request
    const userAgent = request.headers.get('user-agent')
    if (!userAgent?.includes('vercel-cron')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get all pending emails that are due for delivery
    const pendingEmails = await db
      .select({
        id: emailQueue.id,
        patientId: emailQueue.patientId,
        recommendationId: emailQueue.recommendationId,
        deliverAfterUtc: emailQueue.deliverAfterUtc,
        patientName: patients.name,
        patientEmail: patients.email,
        shareToken: recommendations.shareToken,
      })
      .from(emailQueue)
      .innerJoin(patients, eq(emailQueue.patientId, patients.id))
      .innerJoin(recommendations, eq(emailQueue.recommendationId, recommendations.id))
      .where(
        and(
          eq(emailQueue.status, 'pending'),
          lte(emailQueue.deliverAfterUtc, new Date().toISOString())
        )
      )

    console.log(`Found ${pendingEmails.length} emails to send`)

    const results = []

    for (const email of pendingEmails) {
      try {
        // Build the secure URL
        const secureUrl = `${process.env.APP_BASE_URL}/r/${email.shareToken}`

        // Send the email
        await sendRecommendationEmail(
          email.patientEmail,
          email.patientName,
          secureUrl,
          'Your Naturopath'
        )

        // Mark as sent
        await db
          .update(emailQueue)
          .set({ status: 'sent' })
          .where(eq(emailQueue.id, email.id))

        results.push({
          id: email.id,
          status: 'sent',
          patientEmail: email.patientEmail,
        })

        console.log(`Email sent successfully to ${email.patientEmail}`)
      } catch (error) {
        console.error(`Failed to send email ${email.id}:`, error)

        // Mark as failed
        await db
          .update(emailQueue)
          .set({
            status: 'failed',
            lastError: error instanceof Error ? error.message : 'Unknown error',
          })
          .where(eq(emailQueue.id, email.id))

        results.push({
          id: email.id,
          status: 'failed',
          patientEmail: email.patientEmail,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    return NextResponse.json({
      success: true,
      processed: pendingEmails.length,
      results,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Error in nightly cron job:', error)
    return NextResponse.json(
      { error: 'Cron job failed' },
      { status: 500 }
    )
  }
}