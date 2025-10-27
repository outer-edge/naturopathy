import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { patients, summaries, recommendations, recommendationItems, products } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { formatDate } from '@/lib/utils'
import { COMMON_TIMEZONES } from '@/lib/tz'
import UploadSummaryForm from './UploadSummaryForm'
import CreateRecommendationForm from './CreateRecommendationForm'

interface PatientPageProps {
  params: { id: string }
}

export default async function PatientPage({ params }: PatientPageProps) {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in')
  }

  // Get patient details
  const [patient] = await db
    .select()
    .from(patients)
    .where(eq(patients.id, params.id))

  if (!patient) {
    notFound()
  }

  // Get patient's summaries
  const patientSummaries = await db
    .select()
    .from(summaries)
    .where(eq(summaries.patientId, params.id))
    .orderBy(desc(summaries.createdAt))

  // Get patient's recommendations
  const patientRecommendations = await db
    .select({
      id: recommendations.id,
      notes: recommendations.notes,
      shareToken: recommendations.shareToken,
      createdAt: recommendations.createdAt,
      itemCount: recommendationItems.id,
    })
    .from(recommendations)
    .leftJoin(recommendationItems, eq(recommendations.id, recommendationItems.recommendationId))
    .where(eq(recommendations.patientId, params.id))
    .orderBy(desc(recommendations.createdAt))

  return (
    <div className="space-y-8">
      {/* Patient Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>
          <p className="text-gray-600">{patient.email}</p>
          <p className="text-sm text-gray-500">Timezone: {patient.tz}</p>
        </div>
        <Link href="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Upload Summary */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Appointment Summary</h2>
            <UploadSummaryForm patientId={patient.id} />
          </div>

          {/* Recent Summaries */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Summaries</h2>
            {patientSummaries.length === 0 ? (
              <p className="text-gray-600">No summaries uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {patientSummaries.slice(0, 5).map((summary) => (
                  <div key={summary.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <div className="font-medium">Summary</div>
                      <div className="text-sm text-gray-600">{formatDate(summary.createdAt)}</div>
                    </div>
                    <a 
                      href={summary.blobUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-secondary text-sm"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Create Recommendation */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Create Recommendation</h2>
            <CreateRecommendationForm patientId={patient.id} />
          </div>

          {/* Recent Recommendations */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Recommendations</h2>
            {patientRecommendations.length === 0 ? (
              <p className="text-gray-600">No recommendations created yet.</p>
            ) : (
              <div className="space-y-3">
                {patientRecommendations.slice(0, 5).map((rec) => (
                  <div key={rec.id} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium">Recommendation</div>
                      <div className="text-sm text-gray-600">{formatDate(rec.createdAt)}</div>
                    </div>
                    {rec.notes && (
                      <p className="text-sm text-gray-600 mb-2">{rec.notes}</p>
                    )}
                    <div className="flex space-x-2">
                      <Link 
                        href={`/r/${rec.shareToken}`}
                        target="_blank"
                        className="btn btn-secondary text-sm"
                      >
                        View
                      </Link>
                      <button 
                        className="btn btn-primary text-sm"
                        onClick={() => {
                          // TODO: Implement send functionality
                          alert('Send functionality to be implemented')
                        }}
                      >
                        Send to Patient
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}