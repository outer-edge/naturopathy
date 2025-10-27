import sgMail from '@sendgrid/mail'

// Initialize SendGrid with API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

/**
 * Send a recommendation email to a patient
 * @param to - Patient email address
 * @param patientName - Patient's name
 * @param url - Secure recommendation URL
 * @param practitionerName - Name of the practitioner
 */
export async function sendRecommendationEmail(
  to: string,
  patientName: string,
  url: string,
  practitionerName: string
): Promise<void> {
  const msg = {
    to,
    from: process.env.EMAIL_FROM!,
    subject: 'Your Naturopathy Recommendations',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c5530;">Your Personalized Recommendations</h2>
        
        <p>Dear ${patientName},</p>
        
        <p>Your naturopath, ${practitionerName}, has prepared personalized recommendations for you based on your recent consultation.</p>
        
        <p>Please click the link below to view your recommendations:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${url}" 
             style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
            View My Recommendations
          </a>
        </div>
        
        <p style="font-size: 14px; color: #666;">
          This link is secure and will only work once. If you have any questions, please contact your practitioner.
        </p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        
        <p style="font-size: 12px; color: #999;">
          This email was sent by your naturopathy clinic. Please do not reply to this email.
        </p>
      </div>
    `,
    text: `
Your Personalized Recommendations

Dear ${patientName},

Your naturopath, ${practitionerName}, has prepared personalized recommendations for you based on your recent consultation.

Please visit the following link to view your recommendations:
${url}

This link is secure and will only work once. If you have any questions, please contact your practitioner.

Best regards,
Your Naturopathy Clinic
    `,
  }

  try {
    await sgMail.send(msg)
  } catch (error) {
    console.error('SendGrid error:', error)
    throw new Error('Failed to send email')
  }
}

/**
 * Send a test email to verify SendGrid configuration
 */
export async function sendTestEmail(to: string): Promise<void> {
  const msg = {
    to,
    from: process.env.EMAIL_FROM!,
    subject: 'Test Email - Naturopathy Recommendations',
    text: 'This is a test email to verify SendGrid configuration.',
  }

  await sgMail.send(msg)
}