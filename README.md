# TireTrack Pro

A mobile-first web application for tire sales with promoter commission tracking.

## Features

- **Mobile Authentication**: Phone number-based login with OTP verification
- **Product Catalog**: Browse tires by brand, size, and specifications
- **Service Selection**: Choose between showroom visit or mobile van service
- **Promoter Dashboard**: Real-time commission tracking (read-only)
- **Admin Dashboard**: Full order management and fulfillment control

## Tech Stack

- **Frontend**: Next.js 16 (React) + TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **State Management**: React State

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy `.env.local.example` to `.env.local`
3. Add your Supabase URL and anon key to `.env.local`

### 3. Run Database Setup

Execute the SQL schema in your Supabase SQL Editor (see `database/schema.sql`)

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/app
  /auth
    /login      # Phone number entry
    /verify     # OTP verification
  /checkout     # Cart & Payment Logic
  /dashboard
    /promoter   # Commission Tracking (Read Only)
    /admin      # Order Dispatching (Write Access)
/components
  TireCard.js
  ServiceSelector.js
/lib
  supabase.js   # Database connection
```

## Database Schema

See `database/schema.sql` for the complete database setup including:
- Profiles table (users with roles)
- Products table (tire inventory)
- Orders table (transactions with promoter attribution)
- Row Level Security policies

## Security

- Row Level Security (RLS) enabled on all tables
- Promoters can only see their own attributed orders
- Admins have full access to all orders
- Payments go directly to company account (not promoter)

## License

ISC

