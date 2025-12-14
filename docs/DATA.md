# Data Structures

Data models and types used in TireTrack Pro.

## Product

```typescript
interface Product {
  id: string
  brand: string          // e.g., "Michelin"
  model: string          // e.g., "Pilot Sport 4S"
  size: string           // e.g., "245/40R19"
  price: number          // Price in KWD
  stock: number          // Available quantity
  sold?: number          // Total sold (admin only)
}
```

**Demo Products:**
| Brand | Model | Sizes Available |
|-------|-------|-----------------|
| Michelin | Pilot Sport 4S, Primacy 4 | 245/40R19, 205/55R16 |
| Bridgestone | Potenza Sport | 225/45R18, 255/35R20 |
| Continental | ContiSportContact 5 | 235/40R19 |
| Pirelli | P Zero | 255/35R20, 275/35R21 |
| Goodyear | Eagle F1 | 225/40R18 |
| Hankook | Ventus S1 Evo3 | 245/40R19 |

## Cart Item

```typescript
interface CartItem {
  id: string
  brand: string
  model: string
  size: string
  price: number
  quantity: number
}
```

**Storage:** localStorage key `tiretrack_cart`

## Order

```typescript
interface Order {
  id: string                    // e.g., "ORD-001"
  total_amount: number          // Total in KWD
  payment_status: 'pending' | 'paid' | 'completed'
  fulfillment_type: 'showroom_visit' | 'mobile_van'
  fulfillment_location: string  // Address or branch name
  promoter_attributed_id: string | null  // Promo code if used
  created_at: string            // ISO date string
  profiles: {
    full_name: string | null
    mobile_number: string
  } | null
  items?: OrderItem[]           // Order line items
}

interface OrderItem {
  name: string      // Product name
  qty: number       // Quantity
  price: number     // Unit price
}
```

**Order Statuses:**
| Status | Description |
|--------|-------------|
| `pending` | Order placed, awaiting payment |
| `paid` | Payment received, ready for fulfillment |
| `completed` | Order fulfilled and delivered |

## Promoter

```typescript
interface Promoter {
  id: string
  name: string           // Full name
  code: string           // Promo code (e.g., "AHMED2024")
  sales: number          // Total sales in KWD
  orders: number         // Total orders count
  clients: number        // Unique clients count
  commission: number     // Earned commission (10% of sales)
}
```

**Commission Rate:** 10% of attributed sales

## User Profile (Supabase)

```typescript
interface Profile {
  id: string              // UUID
  mobile_number: string   // Phone with country code
  full_name: string | null
  role: 'customer' | 'promoter' | 'admin'
  created_at: string
}
```

## Demo Data

### Products (12 items)
Located in `/app/products/page.tsx` as `DEMO_PRODUCTS`

### Orders (5-7 items)
- Admin: `/app/dashboard/admin/page.tsx` as `DEMO_ORDERS`
- Promoter: `/app/dashboard/promoter/page.tsx` as `DEMO_ORDERS`
- Customer: `/app/dashboard/customer/page.tsx` as `DEMO_ORDERS`

### Promoters (3 items)
Located in `/app/dashboard/admin/page.tsx` as `DEMO_PROMOTERS`

## Database Schema (Supabase)

See `database/schema.sql` for full schema. Key tables:

### profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  mobile_number TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'customer',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### products
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  size TEXT NOT NULL,
  price DECIMAL NOT NULL,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### orders
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  total_amount DECIMAL NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  fulfillment_type TEXT NOT NULL,
  fulfillment_location TEXT,
  promoter_attributed_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

## localStorage Keys

| Key | Type | Description |
|-----|------|-------------|
| `tiretrack_cart` | `CartItem[]` | Shopping cart items |
| `tiretrack_user` | `Profile` | Current user (DEV_MODE) |
