# TireTrack Pro Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Copy your project URL and anon key from Settings > API
3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Set Up Database

1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `database/schema.sql`
4. Run the SQL script

This will create:
- `profiles` table (users with roles)
- `products` table (tire inventory)
- `orders` table (transactions)
- Row Level Security policies
- Auto-profile creation trigger

### 4. Configure Authentication

In Supabase Dashboard:
1. Go to Authentication > Providers
2. Enable Phone provider
3. Configure your SMS provider (Twilio, etc.) or use Supabase's test mode

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing the Application

### Create Test Users

1. **Customer**: Register via `/auth/login` with a phone number
2. **Promoter**: In Supabase SQL Editor, update a user's role:
   ```sql
   UPDATE profiles SET role = 'promoter' WHERE mobile_number = '+965XXXXXXXX';
   ```
3. **Admin**: In Supabase SQL Editor, update a user's role:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE mobile_number = '+965XXXXXXXX';
   ```

### Test Flow

1. Browse products at `/products`
2. Add items to cart
3. Go to checkout at `/checkout`
4. Select service type (Showroom or Mobile Van)
5. Complete order (payment gateway integration needed for production)

### Dashboard Access

- **Promoter Dashboard**: `/dashboard/promoter` - View commission and attributed sales
- **Admin Dashboard**: `/dashboard/admin` - Manage all orders and fulfillment
- **Customer Dashboard**: `/dashboard/customer` - View order history

## Production Deployment

### Vercel Deployment

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### Payment Gateway Integration

The checkout page currently simulates payment. For production:

1. Integrate with your payment gateway (K-Net, Stripe, etc.)
2. Update `/app/checkout/page.tsx` to redirect to payment gateway
3. Set up webhook to update order status after payment

## Features

✅ Mobile-first responsive design
✅ Phone number authentication (OTP)
✅ Product catalog
✅ Shopping cart
✅ Service selection (Showroom/Mobile Van)
✅ Promoter commission tracking
✅ Admin order management
✅ Row Level Security (RLS) for data protection

## Next Steps

- [ ] Add product images
- [ ] Implement search and filters
- [ ] Add payment gateway integration
- [ ] Set up email notifications
- [ ] Add order tracking
- [ ] Implement inventory management
- [ ] Add analytics dashboard

