# 🚀 Vercel Deployment Guide

This guide will walk you through deploying the Naturopathy Recommendations app to Vercel.

## Prerequisites

Before deploying, you'll need to set up these services:

### 1. Clerk Authentication
1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Get your API keys from the dashboard
4. Configure JWT template for role-based access

### 2. Vercel Postgres Database
1. In your Vercel dashboard, go to Storage
2. Create a new Postgres database
3. Note down the connection strings

### 3. Vercel Blob Storage
1. In your Vercel dashboard, go to Storage
2. Create a new Blob store
3. Copy the read/write token

### 4. SendGrid Email
1. Go to [sendgrid.com](https://sendgrid.com) and create an account
2. Get your API key
3. Verify your sender email address

## Deployment Steps

### Step 1: Deploy to Vercel

1. **Go to [vercel.com](https://vercel.com)** and sign in with GitHub
2. **Click "New Project"**
3. **Import your repository**:
   - Select `outer-edge/naturopathy`
   - Click "Import"
4. **Configure project settings**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `pnpm build`
   - **Output Directory**: `.next`
   - **Install Command**: `pnpm install`
5. **Click "Deploy"**

### Step 2: Set Environment Variables

After the initial deployment, go to your project settings and add these environment variables:

```bash
# Clerk Authentication
CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key_here
CLERK_JWT_TEMPLATE=api
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key_here

# Database (Vercel Postgres)
POSTGRES_URL=postgresql://username:password@host:port/database
POSTGRES_URL_NON_POOLING=postgresql://username:password@host:port/database?connect_timeout=300

# Vercel Blob Storage
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_your_token_here

# SendGrid Email
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
EMAIL_FROM="Naturopathy Care <noreply@yourdomain.com>"

# App Configuration
APP_BASE_URL="https://your-vercel-domain.vercel.app"
```

### Step 3: Set Up Database

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Link your project**:
   ```bash
   vercel link
   ```

4. **Push database schema**:
   ```bash
   vercel env pull .env.local
   pnpm db:push
   ```

5. **Seed the database**:
   ```bash
   pnpm deploy:setup
   ```

### Step 4: Configure Clerk

1. **Set up JWT template** in Clerk dashboard:
   ```json
   {
     "roles": "{{user.public_metadata.roles}}"
   }
   ```

2. **Add your Vercel domain** to allowed origins in Clerk

3. **Create a test user** with practitioner role:
   - Go to Clerk dashboard
   - Create a user
   - Add `["practitioner"]` to public metadata roles

### Step 5: Test the Application

1. **Visit your Vercel URL**
2. **Sign in** with your test user
3. **Test the features**:
   - Upload a summary
   - Create a recommendation
   - Send an email

## Post-Deployment

### Cron Jobs
The nightly email processing cron job is automatically configured via `vercel.json` and will run at 15:00 UTC (03:00 NZT).

### Monitoring
- Check Vercel dashboard for deployment status
- Monitor function logs for any errors
- Test email delivery with SendGrid dashboard

### Custom Domain (Optional)
1. Go to your Vercel project settings
2. Add your custom domain
3. Update `APP_BASE_URL` environment variable
4. Update Clerk allowed origins

## Troubleshooting

### Common Issues

1. **Database Connection Errors**:
   - Verify `POSTGRES_URL` is correct
   - Check if database is accessible from Vercel

2. **Authentication Issues**:
   - Verify Clerk keys are correct
   - Check JWT template configuration
   - Ensure domain is in allowed origins

3. **Email Not Sending**:
   - Verify SendGrid API key
   - Check sender email verification
   - Review SendGrid logs

4. **File Upload Issues**:
   - Verify Blob token is correct
   - Check file size limits
   - Ensure proper CORS configuration

### Getting Help

- Check Vercel function logs in the dashboard
- Review environment variable configuration
- Test locally with `pnpm dev` first
- Check the README.md for detailed setup instructions

## Security Checklist

- [ ] Environment variables are set correctly
- [ ] Clerk JWT template is configured
- [ ] Database connection is secure
- [ ] File upload limits are appropriate
- [ ] Email sender is verified
- [ ] Custom domain is configured (if applicable)
- [ ] HTTPS is enabled
- [ ] Cron job is running correctly

## Performance Optimization

- Edge runtime is used for read operations
- Node.js runtime for write operations
- Database indexes are optimized
- File uploads are streamed
- Email delivery is queued

Your app should now be live and ready to use! 🎉