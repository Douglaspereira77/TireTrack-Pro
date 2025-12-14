# Development Guide

Local development setup and workflow for TireTrack Pro.

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- Git
- Code editor (VS Code recommended)

## Quick Start

```bash
# Clone repository
git clone https://github.com/Douglaspereira77/TireTrack-Pro.git
cd TireTrack-Pro

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## DEV_MODE

The app runs in **DEV_MODE** by default, which:

- Bypasses Supabase authentication
- Uses demo data for all dashboards
- Accepts OTP code "123456"
- Pre-fills login phone number

**No Supabase setup required for development!**

### DEV_MODE Locations

| File | Line |
|------|------|
| `app/auth/login/page.tsx` | `const DEV_MODE = true` |
| `app/auth/verify/page.tsx` | `const DEV_MODE = true` |
| `app/dashboard/customer/page.tsx` | `const DEV_MODE = true` |
| `app/dashboard/promoter/page.tsx` | `const DEV_MODE = true` |
| `app/dashboard/admin/page.tsx` | `const DEV_MODE = true` |

## Scripts

```bash
# Development server with hot reload
npm run dev

# Production build
npm run build

# Start production server
npm start

# Type checking
npx tsc --noEmit

# Lint (if configured)
npm run lint
```

## Project Structure

```
TireTrack-Pro/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout (html, body)
│   ├── page.tsx            # Home page
│   ├── globals.css         # Global styles (Tailwind)
│   ├── auth/
│   │   ├── login/page.tsx  # Phone number entry
│   │   └── verify/page.tsx # OTP verification
│   ├── products/page.tsx   # Product catalog
│   ├── checkout/page.tsx   # Shopping cart
│   └── dashboard/
│       ├── customer/page.tsx
│       ├── promoter/page.tsx
│       └── admin/page.tsx
├── lib/
│   └── supabase.ts         # Supabase client
├── database/
│   └── schema.sql          # Database schema
├── docs/                   # Documentation
├── public/                 # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
└── next.config.js
```

## Key Files

### `app/layout.tsx`
Root layout with HTML structure. Includes `suppressHydrationWarning` to prevent hydration errors from browser extensions.

### `app/globals.css`
Tailwind CSS v4 import:
```css
@import "tailwindcss";
```

### `postcss.config.js`
Tailwind CSS v4 PostCSS configuration:
```javascript
module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

### `lib/supabase.ts`
Supabase client initialization. Used only when DEV_MODE is false.

## Adding New Pages

1. Create folder in `app/` directory
2. Add `page.tsx` file
3. Export default React component

Example:
```typescript
// app/about/page.tsx
export default function AboutPage() {
  return (
    <div>
      <h1>About TireTrack Pro</h1>
    </div>
  )
}
```

## Adding Components

For reusable components, create a `components/` directory:

```
components/
├── Header.tsx
├── Footer.tsx
├── ProductCard.tsx
└── CartButton.tsx
```

Import in pages:
```typescript
import Header from '@/components/Header'
```

## Styling

Using Tailwind CSS v4. Key utilities:

```tsx
// Responsive
<div className="grid md:grid-cols-2 lg:grid-cols-3">

// Colors
<button className="bg-blue-600 hover:bg-blue-700">

// Spacing
<div className="p-4 mb-8 gap-4">

// Flexbox
<div className="flex items-center justify-between">
```

## State Management

Using React useState and useEffect. No external state library needed.

### localStorage for Cart

```typescript
// Save cart
localStorage.setItem('tiretrack_cart', JSON.stringify(cart))

// Load cart
const saved = localStorage.getItem('tiretrack_cart')
if (saved) setCart(JSON.parse(saved))
```

## Demo Data

Demo data is defined at the top of each page file:

- `DEMO_PRODUCTS` - Product catalog
- `DEMO_ORDERS` - Order history
- `DEMO_PROMOTERS` - Promoter list

Modify these arrays to test different scenarios.

## Testing Login Flow

1. Go to `/auth/login`
2. Phone is pre-filled in DEV_MODE
3. Click "Send Code"
4. Enter code `123456`
5. Redirected to home page

## Testing Product Flow

1. Go to `/products`
2. Search or filter products
3. Select quantity and click "Add to Cart"
4. Go to `/checkout`
5. Review cart and place order

## Testing Dashboards

Access directly:
- Customer: `/dashboard/customer`
- Promoter: `/dashboard/promoter`
- Admin: `/dashboard/admin`

All use demo data in DEV_MODE.

## Common Issues

### Tailwind Not Working

Ensure `postcss.config.js` uses `@tailwindcss/postcss`:
```javascript
module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

### Hydration Errors

Browser extensions can cause hydration mismatches. The app includes `suppressHydrationWarning` on html/body tags to handle this.

### Port Already in Use

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

### Cache Issues

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install
```

## VS Code Extensions

Recommended:
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Vue Plugin (Volar)

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push and create PR
git push -u origin feature/new-feature
```
