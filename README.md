# TETA COFFEE

Digital cafe ordering system for TETA COFFEE.

## Stack
- React + Vite
- Supabase Auth, Postgres and Realtime
- QR code generation with `qrcode.react`
- Neumorphism UI, coffee brown and cream

## Run locally
1. Install Node.js LTS.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Run `npm install`, then `npm run dev`.

Never place a Supabase service-role or secret key in frontend environment variables.

## Connected features
- Customer menu reads active categories and available products from Supabase.
- Customer checkout calls the `teta_place_order` database function. The database validates the table QR token, checks product availability and stock, calculates totals from database prices, and creates an order.
- Customer tracking calls `teta_track_order` with the order code and private tracking token.
- Best sellers are calculated from recorded order items.
- Staff sign-in uses Supabase Auth and checks the staff role in `teta_staff`.
- Owner and Barista dashboards read live orders; Realtime order changes refresh the queue.
- Staff can advance order status and print browser receipts.
- Owner can edit product prices, mark products unavailable, add tables and print table QR codes.
- Completing an order records a cash transaction.

## Current setup notes
- Supabase project is connected through environment variables (the publishable key is safe for browser use; RLS and database functions enforce access).
- Owner account role is assigned to the existing owner account.
- 3 categories and 17 starter products have been seeded. Product list and prices are provisional until confirmed against the final menu photo.
- No tables exist yet. Sign in as Owner and add table numbers in **Meja & QR**; print each QR and place it on its table.
- A Barista account must be created in Supabase Auth and then assigned the `barista` role in `teta_staff` before it can sign in.
- QRIS is not enabled; checkout is cash after delivery.
- Receipts use the browser print dialog; thermal printer sizing can be refined when a printer is available.
- Set the two Vite environment variables in the hosting provider before deployment. This repository has not been deployed by this setup step.
