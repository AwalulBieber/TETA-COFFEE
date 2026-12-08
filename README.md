# TETA COFFEE

Digital cafe ordering experience for TETA COFFEE.

## Stack
- React + Vite
- Supabase client (environment configuration prepared)
- Neumorphism UI with coffee brown and cream palette

## Run locally
1. Install Node.js (LTS).
2. Copy `.env.example` to `.env.local`.
3. Fill in the Supabase URL and publishable key.
4. Run:

```bash
npm install
npm run dev
```

## Current stage
This repository currently contains the responsive UI foundation:
- Customer welcome screen, menu filters, search, cart and order confirmation preview.
- Owner dashboard layout.
- Barista dashboard layout.
- Cash-at-table checkout presentation.
- Responsive styling for mobile and desktop.

Dashboard data, staff authentication/role enforcement, QR table resolution, database writes, realtime order updates, stock deduction, receipts and reports still need to be integrated and tested against the Supabase project. Dashboard entry points are currently UI previews and are **not secured staff login** yet.

The menu list is provisional starter content based on the details currently available. Confirm the final product list and photos before production use.

## Environment variables
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Never put a Supabase secret or service-role key in frontend environment variables.
