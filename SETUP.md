# TireTrack Pro Setup Guide

## Quick Start (Development)

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**That's it!** The app runs in DEV_MODE with demo data - no backend required.

### DEV_MODE Features

- Pre-filled phone number on login
- OTP code: `123456`
- Demo products, orders, promoters
- All dashboards fully functional

## Production Setup

For production deployment, follow these steps:

### 1. Set Up Supabase

1. Create project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `database/schema.sql`
3. Go to **Authentication** > **Providers** > Enable **Phone**
4. Configure SMS provider (Twilio recommended)
5. Copy **Project URL** and **anon key** from **Settings** > **API**

### 2. Create Environment File

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Disable DEV_MODE

Set `DEV_MODE = false` in these files:

- `app/auth/login/page.tsx`
- `app/auth/verify/page.tsx`
- `app/dashboard/customer/page.tsx`
- `app/dashboard/promoter/page.tsx`
- `app/dashboard/admin/page.tsx`

### 4. Deploy to Vercel

```bash
# Push to GitHub
git add .
git commit -m "Ready for production"
git push

# Then import in Vercel and add environment variables
```

Or use Vercel CLI:

```bash
npm i -g vercel
vercel --prod
```

### 5. Add Initial Data

In Supabase SQL Editor:

```sql
-- Add products
INSERT INTO products (brand, model, size, price, stock) VALUES
('Michelin', 'Pilot Sport 4S', '245/40R19', 150, 10),
('Bridgestone', 'Potenza Sport', '225/45R18', 120, 15),
('Continental', 'ContiSportContact 5', '235/40R19', 140, 8);

-- Create admin user (after registering via app)
UPDATE profiles SET role = 'admin' WHERE mobile_number = '+965XXXXXXXX';

-- Create promoter user
UPDATE profiles SET role = 'promoter' WHERE mobile_number = '+965XXXXXXXX';
```

## Implemented Features

| Feature | Status |
|---------|--------|
| Home page with hero & CTAs | Done |
| Product catalog with search/filter/sort | Done |
| Shopping cart with quantities | Done |
| Checkout with service selection | Done |
| Customer dashboard | Done |
| Promoter dashboard with referrals | Done |
| Admin panel with order management | Done |
| Phone authentication (DEV_MODE) | Done |
| Supabase integration | Ready |

## Next Steps (Optional)

- [ ] Payment gateway integration (KNET)
- [ ] Real product images
- [ ] Email/SMS notifications
- [ ] Order tracking
- [ ] Analytics dashboard

## Documentation

See [docs/](./docs) folder for detailed guides:

- [Features](./docs/FEATURES.md)
- [Pages](./docs/PAGES.md)
- [Data Structures](./docs/DATA.md)
- [Deployment](./docs/DEPLOYMENT.md)
- [Development](./docs/DEVELOPMENT.md)
