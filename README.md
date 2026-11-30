# Digital Heroes — Customer Portal (Complete Static Project)

## Stack
Next.js 15 App Router, JavaScript/JSX, React 19, Tailwind CSS 4, lucide-react.

## Start
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Routes
- `/` customer portal welcome
- `/login`, `/register`, `/forgot-password`, `/reset-password`
- `/account` dashboard
- `/account/orders`, `/account/orders/[id]`
- `/account/designs`, `/account/designs/[id]`
- `/account/proofs`, `/account/proofs/[id]`
- `/account/payments`, `/account/payments/[id]`
- `/account/addresses`
- `/account/profile`
- `/account/support`

## Static-only notice
All pages use mock data. UI interactions are local previews only; Supabase authentication, API calls, payment gateway, file storage, notifications and ticket submission are intentionally not connected yet. Replace mock data and local handlers when integrating with your existing backend.
