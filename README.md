# TireTrack Pro

A mobile-first tire sales platform for Kuwait with promoter commission tracking.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ecf8e)

## Features

- **Product Catalog** - Search, filter, sort tires by brand, size, price
- **Shopping Cart** - Add items, adjust quantities, checkout
- **Mobile Van Service** - Free tire installation at customer location
- **Promoter System** - Referral links with 10% commission tracking
- **Admin Panel** - Order management, inventory, promoter management
- **Phone Auth** - OTP-based authentication via Supabase

## Demo

The app runs in DEV_MODE with full demo data - no backend setup required.

- Login code: `123456`
- All dashboards accessible with demo data

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home page with hero, brands, value props |
| `/products` | Product catalog with search/filter/sort |
| `/checkout` | Shopping cart and checkout |
| `/auth/login` | Phone number login |
| `/auth/verify` | OTP verification |
| `/dashboard/customer` | Customer order history |
| `/dashboard/promoter` | Promoter sales & referrals |
| `/dashboard/admin` | Admin panel |

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 16 | React framework (App Router) |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| Supabase | Database, Auth |

## Documentation

See the [docs](./docs) folder for detailed documentation:

- [Features](./docs/FEATURES.md) - Complete feature list
- [Pages & Routes](./docs/PAGES.md) - All pages explained
- [Data Structures](./docs/DATA.md) - Types and models
- [Deployment](./docs/DEPLOYMENT.md) - Vercel & Supabase setup
- [Development](./docs/DEVELOPMENT.md) - Local dev guide

## Project Structure

```
app/
├── page.tsx              # Home
├── products/page.tsx     # Catalog
├── checkout/page.tsx     # Cart
├── auth/
│   ├── login/page.tsx
│   └── verify/page.tsx
└── dashboard/
    ├── customer/page.tsx
    ├── promoter/page.tsx
    └── admin/page.tsx
```

## Production Deployment

1. Push to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add Supabase environment variables
4. Set `DEV_MODE = false` in auth pages
5. Deploy

See [Deployment Guide](./docs/DEPLOYMENT.md) for details.

## License

ISC
