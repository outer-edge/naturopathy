import sgMail from '@sendgrid/mail';
import { requireEnv } from '@/lib/env';

const apiKey = requireEnv('SENDGRID_API_KEY');
sgMail.setApiKey(apiKey);

export async function sendRecommendationEmail(to: string, url: string) {
  const from = requireEnv('EMAIL_FROM');
  const msg = {
    to,
    from,
    subject: 'Your personalized naturopathy recommendations',
    html: `
      <div style="font-family: Arial, sans-serif; font-size: 16px;">
        <p>Hello,</p>
        <p>Your practitioner has prepared personalized recommendations.</p>
        <p>
          <a href="${url}" style="background:#0ea5e9;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;">View Recommendations</a>
        </p>
        <p>If the button does not work, copy and paste this link: ${url}</p>
      </div>
    `,
  };
  await sgMail.send(msg as any);
}

