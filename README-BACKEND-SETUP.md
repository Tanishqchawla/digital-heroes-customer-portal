# Digital Heroes Customer Portal — backend setup

This build keeps the existing customer UI and adds Supabase-backed customer data APIs.

## 1) Environment

Keep your existing `.env.local` in the project root with:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Never put a Supabase service-role key in a `NEXT_PUBLIC_` variable or browser code.

## 2) Install dependencies

```bash
npm install
```

The project uses `@supabase/ssr` for cookie-aware authentication.

## 3) Apply database schema

Supabase Dashboard → SQL Editor → New query → paste and run the complete file:

`supabase/customer-portal-schema.sql`

It creates customer-owned tables prefixed `customer_`. It does not overwrite the existing admin tables or the existing `profiles` table. RLS is enabled and customers can only read their own records. Customers cannot create or change orders or payment records from this portal; those records must be created by trusted admin/server workflows.

The `profiles` table must continue to contain `id`, `full_name`, `phone`, and `role`, with the signup trigger assigning `customer` as already configured.

## 4) Start the app

```bash
npm run dev
```

## API routes

All routes require a signed-in user whose `profiles.role` is `customer`:

- `GET /api/customer/profile`, `PATCH /api/customer/profile`
- `GET /api/customer/dashboard`
- `GET /api/customer/orders`, `GET /api/customer/orders?id=<uuid>`
- `GET|POST /api/customer/designs`, `PATCH|DELETE /api/customer/designs`
- `GET|PATCH /api/customer/proofs`
- `GET /api/customer/payments`
- `GET|POST|PATCH|DELETE /api/customer/addresses`
- `GET|POST /api/customer/support`

Orders and payments are read-only from the customer portal. Proof decisions are limited to `Approved` or `Changes Requested`.

## Important integration note

The customer tables are intentionally separate from any existing admin schema because the admin database schema has not yet been inspected. To show real admin-created orders, proofs, and payments, map the admin's trusted order/payment workflow to these customer tables (or update the API mapping after inspecting the admin schema). Do not allow customer clients to insert their own orders or mark payments paid.
