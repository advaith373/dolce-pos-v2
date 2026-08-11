# 🍰 Dolce POS v2

A clean, scalable Point of Sale system for Dolce. Built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Backend | Supabase (PostgreSQL + Realtime) |
| Deployment | Vercel |

## Project Structure

```
src/
├── app/                  # Next.js pages (App Router)
│   ├── page.tsx          # Home / navigation hub
│   ├── orders/           # Create & view orders
│   ├── billing/          # Process payments (Phase 4)
│   ├── inventory/        # Manage products (Phase 5)
│   ├── kitchen/          # Kitchen display (Phase 6)
│   ├── dashboard/        # Analytics (Phase 8)
│   └── preorder/         # Redirects to orders
├── components/
│   ├── ui/               # Reusable primitives (Button, Badge, etc.)
│   ├── orders/           # Order-specific components
│   ├── kitchen/          # Kitchen-specific components
│   ├── inventory/        # Inventory-specific components
│   └── dashboard/        # Dashboard-specific components
├── lib/
│   ├── supabase.ts       # Single Supabase client instance
│   ├── orders.ts         # All order DB operations
│   ├── inventory.ts      # All inventory DB operations
│   └── analytics.ts      # Sales analytics queries
├── hooks/
│   ├── useOrders.ts      # Order state + realtime
│   └── useInventory.ts   # Inventory state + realtime
└── types/
    └── index.ts          # All TypeScript types
```

## Data Flow

```
Page → Hook → lib/* → Supabase
```

Pages never call Supabase directly. All realtime subscriptions live exclusively inside hooks.

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/dolce-pos-v2.git
cd dolce-pos-v2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set up the database

Run the SQL migrations in order inside the Supabase SQL Editor:
- See `/supabase/schema.sql` for the complete schema

### 5. Run the dev server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Database Schema

### Tables

| Table | Purpose |
|---|---|
| `products` | Product catalog and inventory |
| `orders` | Customer orders |
| `order_items` | Line items for each order |

### Order Status Flow

```
yet → preparing → ready → prepared
```

### Order ID Format

`YYMMDD-XXX` — e.g. `260604-001` (resets daily)

## Development Phases

| Phase | Feature | Status |
|---|---|---|
| 1 | Project Setup | ✅ Done |
| 2 | Database Schema | ✅ Done |
| 3 | Orders Page | ✅ Done |
| 4 | Billing Page | 🔜 Next |
| 5 | Inventory Page | ⬜ Pending |
| 6 | Kitchen Page | ⬜ Pending |
| 7 | Realtime Updates | ⬜ Pending |
| 8 | Dashboard | ⬜ Pending |
| 9 | Polish & Optimization | ⬜ Pending |

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

Never commit `.env.local` — it's in `.gitignore`.
