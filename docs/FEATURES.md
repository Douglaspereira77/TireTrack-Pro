# Features

Complete list of implemented features in TireTrack Pro.

## Home Page

| Feature | Description |
|---------|-------------|
| Hero Section | Bold headline with CTA buttons |
| Popular Sizes | Quick links to common tire sizes |
| Featured Brands | 6 brand cards linking to filtered products |
| Value Propositions | Best Prices, Mobile Van, Quality Guarantee |
| Mobile Van Section | Highlighted service feature |
| How It Works | 3-step process guide |
| Showroom Locations | 3 Kuwait locations (Shuwaikh, Ahmadi, Jahra) |
| Footer | Navigation links, contact info |

## Product Catalog (`/products`)

| Feature | Description |
|---------|-------------|
| Search | Search by brand or model name |
| Brand Filter | Dropdown to filter by brand |
| Size Filter | Dropdown to filter by rim size |
| Price Range | Min/max price slider |
| Sorting | Brand A-Z/Z-A, Price Low-High/High-Low |
| Quantity Selector | Select quantity per product (1-10) |
| Add to Cart | Adds product with quantity to localStorage |
| Stock Display | Shows available stock per product |
| 12 Demo Products | Michelin, Bridgestone, Continental, Pirelli, Goodyear, Hankook |

## Shopping Cart (`/checkout`)

| Feature | Description |
|---------|-------------|
| Cart Items | List of items with brand, model, size, price |
| Quantity Adjustment | +/- buttons to change quantity |
| Remove Item | Delete items from cart |
| Service Selection | Showroom Visit or Mobile Van |
| Location Input | Address for mobile van service |
| Showroom Selection | Dropdown for showroom visit |
| Order Summary | Subtotal, service fee, total |
| Place Order | Creates order (demo mode) |

## Customer Dashboard (`/dashboard/customer`)

| Feature | Description |
|---------|-------------|
| Order History | List of past orders |
| Order Status | Pending, Paid, Completed badges |
| Order Details | Items, quantities, total amount |
| Service Type | Showroom or Mobile Van indicator |

## Promoter Dashboard (`/dashboard/promoter`)

| Feature | Description |
|---------|-------------|
| Period Selector | Week / Month / All Time |
| KPI Cards | Total Sales, Commission (10%), Clients, Orders |
| Weekly Chart | Bar chart of daily performance |
| Recent Sales | List of recent attributed orders |
| Clients Tab | List of referred clients |
| Referral Tab | Unique referral link generator |
| Promo Code | Display promoter's code (e.g., AHMED2024) |
| Copy Link | One-click copy referral URL |
| WhatsApp Share | Share referral link via WhatsApp |

## Admin Panel (`/dashboard/admin`)

### Overview Tab
| Feature | Description |
|---------|-------------|
| Revenue KPI | Total revenue from paid/completed orders |
| Orders KPI | Total order count |
| Pending KPI | Pending orders count (with alert) |
| Mobile Van KPI | Mobile van orders count |
| Recent Orders | Last 5 orders with status |
| Today's Activity | Today's orders and revenue |
| Top Promoters | Leaderboard of top 3 promoters |
| Low Stock Alert | Products with stock < 10 |

### Orders Tab
| Feature | Description |
|---------|-------------|
| Status Filter | All / Pending / Paid / Completed |
| Fulfillment Filter | All / Showroom / Mobile Van |
| Order Cards | Customer info, amount, status, location |
| Promoter Badge | Shows promoter code if attributed |
| Confirm Button | Mark pending orders as paid |
| Complete Button | Mark paid orders as completed |
| Order Modal | Detailed view with items, status actions |

### Products Tab
| Feature | Description |
|---------|-------------|
| Inventory Table | Brand, model, size, price, stock, sold |
| Stock Indicators | Green (>10), Orange (>5), Red (<=5) |
| Edit/Delete | Action buttons per product |
| Add Product | Button (UI placeholder) |

### Promoters Tab
| Feature | Description |
|---------|-------------|
| Promoter Cards | Name, promo code, avatar |
| Stats | Total sales, commission, orders, clients |
| View Details | Button (UI placeholder) |
| Pay Commission | Button (UI placeholder) |
| Add Promoter | Button (UI placeholder) |

## Authentication

| Feature | Description |
|---------|-------------|
| Phone Login | Enter phone number |
| OTP Verification | 6-digit code entry |
| DEV_MODE | Bypass auth with code "123456" |
| Auto-redirect | Redirect to home after login |

## General

| Feature | Description |
|---------|-------------|
| Mobile-First | Responsive design for all screen sizes |
| localStorage | Cart persistence |
| Demo Data | Full demo data in DEV_MODE |
| TypeScript | Full type safety |
| Tailwind CSS v4 | Modern styling |
