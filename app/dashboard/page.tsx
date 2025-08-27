import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { patients, recommendations, summaries } from '@/db/schema'
import { desc, eq } from 'drizzle-orm'
import { formatDate } from '@/lib/utils'

export default async function DashboardPage() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in')
  }

  // Get recent patients with their latest recommendations and summaries
  const recentPatients = await db
    .select({
      id: patients.id,
      name: patients.name,
      email: patients.email,
      tz: patients.tz,
      createdAt: patients.createdAt,
      latestRecommendation: recommendations.createdAt,
      summaryCount: summaries.id,
    })
    .from(patients)
    .leftJoin(recommendations, eq(patients.id, recommendations.patientId))
    .leftJoin(summaries, eq(patients.id, summaries.patientId))
    .orderBy(desc(patients.createdAt))
    .limit(10)

  // Get counts
  const patientCount = await db.select().from(patients).then(rows => rows.length)
  const recommendationCount = await db.select().from(recommendations).then(rows => rows.length)
  const summaryCount = await db.select().from(summaries).then(rows => rows.length)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link href="/dashboard/patients/new" className="btn btn-primary">
          Add Patient
        </Link>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card">
          <div className="text-2xl font-bold text-gray-900">{patientCount}</div>
          <div className="text-gray-600">Total Patients</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-gray-900">{recommendationCount}</div>
          <div className="text-gray-600">Recommendations Created</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-gray-900">{summaryCount}</div>
          <div className="text-gray-600">Summaries Uploaded</div>
        </div>
      </div>

      {/* Recent Patients */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Patients</h2>
          <Link href="/dashboard/patients" className="text-green-600 hover:text-green-700">
            View All
          </Link>
        </div>

        {recentPatients.length === 0 ? (
          <p className="text-gray-600 text-center py-8">
            No patients yet. <Link href="/dashboard/patients/new" className="text-green-600 hover:text-green-700">Add your first patient</Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Added</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentPatients.map((patient) => (
                  <tr key={patient.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{patient.name}</td>
                    <td className="py-3 px-4 text-gray-600">{patient.email}</td>
                    <td className="py-3 px-4 text-gray-600">{formatDate(patient.createdAt)}</td>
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
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/dashboard/patients/new" className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
            <div className="font-medium text-gray-900">Add New Patient</div>
            <div className="text-sm text-gray-600">Create a new patient record</div>
          </Link>
          <Link href="/dashboard/patients" className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
            <div className="font-medium text-gray-900">View All Patients</div>
            <div className="text-sm text-gray-600">Browse and manage patients</div>
          </Link>
        </div>
      </div>
    </div>
  )
}