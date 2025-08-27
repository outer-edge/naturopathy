# Naturopathy Recommendations

A secure, Vercel-first Next.js application for naturopathy practitioners to create and send personalized product recommendations to patients.

## Features

- 🔐 **Secure Authentication** - Clerk-powered authentication with role-based access
- 📋 **Appointment Summaries** - Upload and store patient appointment summaries using Vercel Blob
- 💊 **Product Catalog** - Manage naturopathy products with dosage and frequency
- 📝 **Recommendations** - Create personalized recommendations with multiple products
- 📧 **Email Delivery** - Send secure, one-time links to patients via SendGrid
- ⏰ **Scheduled Emails** - Automatic email delivery based on patient timezone
- 📱 **Mobile-Friendly** - Patient-facing views optimized for mobile devices
- 🚀 **Vercel Native** - Built for Vercel deployment with Edge/Node.js runtime optimization

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Authentication**: Clerk
- **Database**: Vercel Postgres with Drizzle ORM
- **Storage**: Vercel Blob
- **Email**: SendGrid
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Timezone**: Luxon

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd naturopathy-recommendations
pnpm install
```

### 2. Environment Setup

Copy the example environment file and configure your variables:

```bash
cp .env.example .env.local
```

Fill in the required environment variables:

- **Clerk**: Get your API keys from [clerk.com](https://clerk.com)
- **Vercel Postgres**: Create a database in your Vercel dashboard
- **Vercel Blob**: Get your blob token from Vercel dashboard
- **SendGrid**: Get your API key from [sendgrid.com](https://sendgrid.com)

### 3. Database Setup

Push the database schema:

```bash
pnpm db:push
```

### 4. Seed Data

Populate the database with sample data:

```bash
pnpm seed
```

### 5. Run Development Server

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## Database Schema

The application uses the following main tables:

- **patients** - Patient information and timezone
- **products** - Naturopathy product catalog
- **summaries** - Uploaded appointment summaries
- **recommendations** - Patient recommendations with share tokens
- **recommendation_items** - Individual products in recommendations
- **email_queue** - Scheduled email delivery queue

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/products` - List/search products (Edge runtime)
- `POST /api/upload/summary` - Upload appointment summary (Node runtime)
- `POST /api/recommendations` - Create recommendation (Node runtime)
- `POST /api/recommendations/send` - Send recommendation email (Node runtime)
- `GET /api/cron/nightly` - Process scheduled emails (Node runtime)

## Deployment

### Vercel Deployment

1. Connect your repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy - the app will automatically use the correct runtimes

### Environment Variables for Production

Ensure these are set in your Vercel dashboard:

```bash
CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
CLERK_JWT_TEMPLATE=api
POSTGRES_URL=postgresql://...
POSTGRES_URL_NON_POOLING=postgresql://...
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
SENDGRID_API_KEY=SG...
EMAIL_FROM="Naturopathy Care <noreply@yourdomain.com>"
APP_BASE_URL="https://your-domain.vercel.app"
```

### Cron Jobs

The application includes a nightly cron job that runs at 15:00 UTC (03:00 NZT) to process scheduled emails. This is configured in `vercel.json`.

## Usage

### For Practitioners

1. **Sign In** - Use Clerk authentication to access the dashboard
2. **Add Patients** - Create patient records with timezone information
3. **Upload Summaries** - Upload appointment summaries (PDF, images)
4. **Create Recommendations** - Build personalized product recommendations
5. **Send to Patients** - Email secure links to patients

### For Patients

1. **Receive Email** - Get a secure link to view recommendations
2. **View Recommendations** - See personalized product recommendations
3. **Access Summaries** - View uploaded appointment summaries
4. **Mobile Optimized** - View on any device

## Security Features

- **One-time Tokens** - Secure, single-use links for patient access
- **Role-based Access** - Practitioner-only access to sensitive data
- **File Validation** - Secure file upload with type and size validation
- **JWT Authentication** - Secure API access with Clerk JWT tokens

## Development

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm db:push` - Push database schema changes
- `pnpm db:studio` - Open Drizzle Studio
- `pnpm seed` - Seed database with sample data

### Project Structure

```
├── app/                    # Next.js App Router
│   ├── (marketing)/       # Public landing pages
│   ├── dashboard/         # Protected practitioner pages
│   ├── r/[token]/         # Patient recommendation view
│   └── api/               # API route handlers
├── db/                    # Database schema and connection
├── lib/                   # Utility functions and helpers
├── scripts/               # Database seeding
└── components/            # Reusable UI components
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.