import { notFound } from 'next/navigation'
import { db } from '@/db'
import { recommendations, recommendationItems, products, patients, summaries } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { formatDate } from '@/lib/utils'

interface RecommendationPageProps {
  params: { token: string }
}

export default async function RecommendationPage({ params }: RecommendationPageProps) {
  // Get recommendation by share token
  const [recommendation] = await db
    .select({
      id: recommendations.id,
      notes: recommendations.notes,
      shareToken: recommendations.shareToken,
      shareTokenUsedAt: recommendations.shareTokenUsedAt,
      createdAt: recommendations.createdAt,
      patientName: patients.name,
      patientEmail: patients.email,
    })
    .from(recommendations)
    .innerJoin(patients, eq(recommendations.patientId, patients.id))
    .where(eq(recommendations.shareToken, params.token))

  if (!recommendation) {
    notFound()
  }

  // Mark token as used if not already marked
  if (!recommendation.shareTokenUsedAt) {
    await db
      .update(recommendations)
      .set({ shareTokenUsedAt: new Date().toISOString() })
      .where(eq(recommendations.id, recommendation.id))
  }

  // Get recommendation items with product details
  const items = await db
    .select({
      id: recommendationItems.id,
      dosage: recommendationItems.dosage,
      frequency: recommendationItems.frequency,
      instructions: recommendationItems.instructions,
      productName: products.name,
      productBrand: products.brand,
      productForm: products.form,
      productStrength: products.strength,
      productNotes: products.notes,
    })
    .from(recommendationItems)
    .innerJoin(products, eq(recommendationItems.productId, products.id))
    .where(eq(recommendationItems.recommendationId, recommendation.id))

  // Get patient's summaries
  const summaries = await db
    .select({
      id: summaries.id,
      blobUrl: summaries.blobUrl,
      createdAt: summaries.createdAt,
    })
    .from(summaries)
    .innerJoin(recommendations, eq(summaries.patientId, recommendations.patientId))
    .where(eq(recommendations.id, recommendation.id))
    .orderBy(summaries.createdAt)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Personalized Recommendations
          </h1>
          <p className="text-gray-600">
            Prepared for {recommendation.patientName} on {formatDate(recommendation.createdAt)}
          </p>
        </div>

        {/* General Notes */}
        {recommendation.notes && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">General Notes</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{recommendation.notes}</p>
          </div>
        )}

        {/* Products */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recommended Products</h2>
          
          {items.length === 0 ? (
            <p className="text-gray-600">No products recommended.</p>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">
                      {item.productName}
                    </h3>
                    <span className="text-sm text-gray-500">#{index + 1}</span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Brand:</span> {item.productBrand}
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Form:</span> {item.productForm} ({item.productStrength})
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-2">
                    <div>
                      <span className="font-medium text-gray-700">Dosage:</span>
                      <div className="text-gray-900">{item.dosage}</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Frequency:</span>
                      <div className="text-gray-900">{item.frequency}</div>
                    </div>
                  </div>
                  
                  {item.instructions && (
                    <div className="mt-2">
                      <span className="font-medium text-gray-700">Instructions:</span>
                      <div className="text-gray-900">{item.instructions}</div>
                    </div>
                  )}
                  
                  {item.productNotes && (
                    <div className="mt-2 p-2 bg-gray-50 rounded">
                      <span className="font-medium text-gray-700">Product Notes:</span>
                      <div className="text-gray-900 text-sm">{item.productNotes}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Appointment Summaries */}
        {summaries.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Appointment Summaries</h2>
            <div className="space-y-3">
              {summaries.map((summary) => (
                <div key={summary.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <div className="font-medium">Appointment Summary</div>
                    <div className="text-sm text-gray-600">{formatDate(summary.createdAt)}</div>
                  </div>
                  <a 
                    href={summary.blobUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn btn-primary text-sm"
                  >
                    View Summary
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm">
          <p>This recommendation was prepared by your naturopath.</p>
          <p className="mt-1">If you have any questions, please contact your practitioner.</p>
        </div>
      </div>
    </div>
  )
}