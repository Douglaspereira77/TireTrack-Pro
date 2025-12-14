# Pages & Routes

All pages and routes in TireTrack Pro.

## Public Pages

### `/` - Home Page
Landing page with hero section, featured brands, value propositions, and CTAs.

**Key Sections:**
- Header with navigation
- Hero with "Find Your Tires" CTA
- Popular tire sizes (quick links)
- Featured brands grid (6 brands)
- "Why Choose TireTrack?" value props
- Mobile Van service highlight
- "How It Works" 3-step guide
- Showroom locations
- Final CTA section
- Footer with links

### `/products` - Product Catalog
Browse and search tire inventory.

**Query Parameters:**
- `?brand=Michelin` - Filter by brand
- `?size=245/40R19` - Filter by size

**Features:**
- Search bar (brand/model)
- Brand dropdown filter
- Rim size filter (16-22 inches)
- Price range slider
- Sort options (brand, price)
- Product cards with quantity selector
- Add to cart button

### `/checkout` - Shopping Cart
Review cart and place order.

**Features:**
- Cart items list
- Quantity adjustment
- Remove items
- Service type selection
- Location/showroom input
- Order summary
- Place order button

## Auth Pages

### `/auth/login` - Login
Phone number entry for authentication.

**DEV_MODE:** Pre-fills +96567067633, skips Supabase

### `/auth/verify` - Verify OTP
6-digit OTP code entry.

**DEV_MODE:** Accepts code "123456"

## Dashboard Pages

### `/dashboard/customer` - Customer Dashboard
Customer order history and tracking.

**Features:**
- Order history list
- Order status badges
- Order details

### `/dashboard/promoter` - Promoter Dashboard
Promoter sales and commission tracking.

**Tabs:**
1. **Overview** - KPIs, weekly chart, recent sales
2. **Clients** - List of referred clients
3. **Referral** - Referral link, promo code, WhatsApp share

**KPIs:**
- Total Sales
- Commission (10%)
- Total Clients
- Total Orders

### `/dashboard/admin` - Admin Panel
Full admin control panel.

**Tabs:**
1. **Overview** - KPIs, recent orders, today's activity, top promoters
2. **Orders** - Order management with filters and status updates
3. **Products** - Inventory table with stock levels
4. **Promoters** - Promoter cards with commission tracking

**KPIs:**
- Total Revenue
- Total Orders
- Pending Orders
- Mobile Van Orders

## Navigation Flow

```
Home (/)
├── Products (/products)
│   └── Checkout (/checkout)
│       └── Order Confirmation
├── Login (/auth/login)
│   └── Verify (/auth/verify)
│       └── Home (/)
└── Dashboards
    ├── Customer (/dashboard/customer)
    ├── Promoter (/dashboard/promoter)
    └── Admin (/dashboard/admin)
```

## Access Control (Production)

| Route | Access |
|-------|--------|
| `/` | Public |
| `/products` | Public |
| `/checkout` | Public (auth recommended) |
| `/auth/*` | Public |
| `/dashboard/customer` | Authenticated users |
| `/dashboard/promoter` | Promoter role |
| `/dashboard/admin` | Admin role |

**Note:** In DEV_MODE, all routes are accessible without authentication.
