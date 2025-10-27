import { SignInButton } from '@clerk/nextjs'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Naturopathy Recommendations
          </h1>
          
          <p className="text-xl text-gray-600 mb-8">
            Secure, personalized product recommendations for your patients. 
            Upload appointment summaries, create tailored recommendations, and 
            send secure links to your patients.
          </p>
          
          <div className="space-y-4">
            <SignInButton mode="modal">
              <button className="btn btn-primary text-lg px-8 py-3">
                Sign In
              </button>
            </SignInButton>
          </div>
          
          <div className="mt-16 grid md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-xl font-semibold mb-2">Upload Summaries</h3>
              <p className="text-gray-600">
                Securely upload appointment summaries and store them in the cloud.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="text-4xl mb-4">💊</div>
              <h3 className="text-xl font-semibold mb-2">Create Recommendations</h3>
              <p className="text-gray-600">
                Build personalized product recommendations with dosage and frequency.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="text-4xl mb-4">📧</div>
              <h3 className="text-xl font-semibold mb-2">Send Securely</h3>
              <p className="text-gray-600">
                Email secure, one-time links to patients for easy access.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}