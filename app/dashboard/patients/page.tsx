import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { patients, recommendations, summaries } from '@/db/schema'
import { desc, eq } from 'drizzle-orm'
import { formatDate } from '@/lib/utils'

export default async function PatientsPage() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in')
  }

  // Get all patients with their latest activity
  const allPatients = await db
    .select({
      id: patients.id,
      name: patients.name,
      email: patients.email,
      tz: patients.tz,
      createdAt: patients.createdAt,
      latestRecommendation: recommendations.createdAt,
      recommendationCount: recommendations.id,
      summaryCount: summaries.id,
    })
    .from(patients)
    .leftJoin(recommendations, eq(patients.id, recommendations.patientId))
    .leftJoin(summaries, eq(patients.id, summaries.patientId))
    .orderBy(desc(patients.createdAt))

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        <Link href="/dashboard/patients/new" className="btn btn-primary">
          Add Patient
        </Link>
      </div>

      {allPatients.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-4">👥</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Patients Yet</h2>
          <p className="text-gray-600 mb-6">
            Get started by adding your first patient to create recommendations.
          </p>
          <Link href="/dashboard/patients/new" className="btn btn-primary">
            Add Your First Patient
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Timezone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Added</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Activity</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allPatients.map((patient) => (
                  <tr key={patient.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{patient.name}</td>
                    <td className="py-3 px-4 text-gray-600">{patient.email}</td>
                    <td className="py-3 px-4 text-gray-600">{patient.tz}</td>
                    <td className="py-3 px-4 text-gray-600">{formatDate(patient.createdAt)}</td>
                    <td className="py-3 px-4 text-gray-600">
                      <div className="text-sm">
                        <div>Recommendations: {patient.recommendationCount || 0}</div>
                        <div>Summaries: {patient.summaryCount || 0}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Link 
                        href={`/dashboard/patients/${patient.id}`}
                        className="text-green-600 hover:text-green-700 text-sm"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}