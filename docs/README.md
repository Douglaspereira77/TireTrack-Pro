# TireTrack Pro Documentation

Welcome to the TireTrack Pro documentation. This guide covers all aspects of the application.

## Table of Contents

| Document | Description |
|----------|-------------|
| [Features](./FEATURES.md) | Complete list of implemented features |
| [Pages & Routes](./PAGES.md) | All pages and their functionality |
| [Data Structures](./DATA.md) | Data models and types |
| [Deployment](./DEPLOYMENT.md) | Vercel & Supabase deployment guide |
| [Development](./DEVELOPMENT.md) | Local development setup |

## Quick Overview

TireTrack Pro is a mobile-first tire sales platform built for the Kuwait market. Key highlights:

- **Product Catalog** - Search, filter, sort tires by brand, size, price
- **Mobile Van Service** - Free tire installation at customer location
- **Promoter System** - Referral links with 10% commission tracking
- **Admin Panel** - Order management, inventory, promoter management

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 16 | React framework with App Router |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| Supabase | Database, Auth, Real-time |

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

The app runs in DEV_MODE by default with demo data. See [Development](./DEVELOPMENT.md) for details.

## Project Structure

```
TireTrack-Pro/
├── app/
│   ├── page.tsx              # Home page
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Global styles
│   ├── auth/
│   │   ├── login/page.tsx    # Phone login
│   │   └── verify/page.tsx   # OTP verification
│   ├── products/page.tsx     # Product catalog
│   ├── checkout/page.tsx     # Shopping cart
│   └── dashboard/
│       ├── customer/page.tsx # Customer orders
│       ├── promoter/page.tsx # Promoter dashboard
│       └── admin/page.tsx    # Admin panel
├── lib/
│   └── supabase.ts           # Supabase client
├── database/
│   └── schema.sql            # Database schema
└── docs/                     # Documentation
```

## Support

For issues or questions, please open an issue on GitHub.
