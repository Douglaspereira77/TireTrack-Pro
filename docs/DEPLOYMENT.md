# Deployment Guide

Deploy TireTrack Pro to Vercel with Supabase backend.

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- Supabase account (free tier works)

## Step 1: Deploy to Vercel

### Option A: From GitHub (Recommended)

1. Push code to GitHub repository
2. Go to [vercel.com/new](https://vercel.com/new)
3. Click "Import" next to your repository
4. Vercel auto-detects Next.js settings
5. Click "Deploy"

Your app will be live at `https://your-project.vercel.app`

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

## Step 2: Set Up Supabase

### Create Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose organization and region (closest to Kuwait: EU West)
4. Set a strong database password
5. Wait for project to initialize (~2 minutes)

### Run Database Schema

1. Go to **SQL Editor** in Supabase dashboard
2. Click "New Query"
3. Copy contents of `database/schema.sql`
4. Click "Run"

This creates:
- `profiles` table
- `products` table
- `orders` table
- Row Level Security policies
- Auto-profile trigger

### Configure Authentication

1. Go to **Authentication** > **Providers**
2. Enable **Phone** provider
3. For production, configure SMS provider:
   - Twilio (recommended)
   - MessageBird
   - Vonage

**For testing:** Supabase provides test phone numbers

### Get API Keys

1. Go to **Settings** > **API**
2. Copy:
   - **Project URL** (e.g., `https://xxxx.supabase.co`)
   - **anon public** key

## Step 3: Add Environment Variables

### In Vercel Dashboard

1. Go to your project settings
2. Click **Environment Variables**
3. Add:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |

4. Click "Save"
5. **Redeploy** for changes to take effect

### Local Development

Create `.env.local` in project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Step 4: Disable DEV_MODE

For production, disable DEV_MODE in these files:

### `app/auth/login/page.tsx`
```typescript
const DEV_MODE = false  // Change from true to false
```

### `app/auth/verify/page.tsx`
```typescript
const DEV_MODE = false  // Change from true to false
```

### `app/dashboard/customer/page.tsx`
```typescript
const DEV_MODE = false  // Change from true to false
```

### `app/dashboard/promoter/page.tsx`
```typescript
const DEV_MODE = false  // Change from true to false
```

### `app/dashboard/admin/page.tsx`
```typescript
const DEV_MODE = false  // Change from true to false
```

Commit and push changes to trigger redeploy.

## Step 5: Add Initial Data

### Add Products

In Supabase SQL Editor:

```sql
INSERT INTO products (brand, model, size, price, stock) VALUES
('Michelin', 'Pilot Sport 4S', '245/40R19', 150, 10),
('Bridgestone', 'Potenza Sport', '225/45R18', 120, 15),
('Continental', 'ContiSportContact 5', '235/40R19', 140, 8),
('Pirelli', 'P Zero', '255/35R20', 180, 6),
('Goodyear', 'Eagle F1', '225/40R18', 110, 20),
('Michelin', 'Primacy 4', '205/55R16', 85, 25);
```

### Create Admin User

1. Register via the app with your phone number
2. In Supabase SQL Editor:

```sql
UPDATE profiles
SET role = 'admin'
WHERE mobile_number = '+965XXXXXXXX';
```

### Create Promoter Users

```sql
UPDATE profiles
SET role = 'promoter'
WHERE mobile_number = '+965XXXXXXXX';
```

## Production Checklist

- [ ] Supabase project created
- [ ] Database schema applied
- [ ] Phone auth provider configured
- [ ] Environment variables set in Vercel
- [ ] DEV_MODE disabled in all files
- [ ] Products added to database
- [ ] Admin user created
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active (automatic with Vercel)

## Custom Domain (Optional)

### In Vercel

1. Go to project **Settings** > **Domains**
2. Add your domain (e.g., `tiretrack.kw`)
3. Follow DNS configuration instructions

### DNS Settings

Add these records at your domain registrar:

| Type | Name | Value |
|------|------|-------|
| A | @ | 76.76.21.21 |
| CNAME | www | cname.vercel-dns.com |

## Monitoring

### Vercel Analytics

1. Go to project **Analytics** tab
2. Enable Web Analytics (free tier available)

### Supabase Dashboard

- Monitor database usage
- View auth logs
- Check API requests

## Troubleshooting

### Build Fails

Check Vercel build logs for errors. Common issues:
- Missing environment variables
- TypeScript errors
- Import path issues

### Auth Not Working

1. Verify Supabase URL and key are correct
2. Check phone provider is configured
3. Verify DEV_MODE is disabled

### Database Connection Fails

1. Check Supabase project is running
2. Verify RLS policies are correct
3. Check network/CORS settings
