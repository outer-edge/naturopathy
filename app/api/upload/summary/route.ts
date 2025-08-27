import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'
import { summaries } from '@/db/schema'
import { saveSummary, generateSummaryKey } from '@/lib/blob'
import { z } from 'zod'

export const runtime = 'nodejs'

const uploadSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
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

    // Parse form data
    const formData = await request.formData()
    const file = formData.get('file') as File
    const patientId = formData.get('patientId') as string

    // Validate input
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    const validation = uploadSchema.safeParse({ patientId })
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid patient ID' },
        { status: 400 }
      )
    }

    // Validate file type and size
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only PDF and images are allowed.' },
        { status: 400 }
      )
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Generate unique key for the file
    const key = generateSummaryKey(file.name)

    // Upload to Vercel Blob
    const { url } = await saveSummary(file, key)

    // Save to database
    const [summary] = await db.insert(summaries).values({
      patientId: validation.data.patientId,
      blobUrl: url,
      uploadedBy: userId,
    }).returning()

    return NextResponse.json({
      success: true,
      summary: {
        id: summary.id,
        url: summary.blobUrl,
        uploadedAt: summary.createdAt,
      },
    })
  } catch (error) {
    console.error('Error uploading summary:', error)
    return NextResponse.json(
      { error: 'Failed to upload summary' },
      { status: 500 }
    )
  }
}