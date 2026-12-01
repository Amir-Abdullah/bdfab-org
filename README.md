# BDFAB Frontend — Next.js 15 Storefront, Portals & BFF Proxy

User-facing web application and Backend-for-Frontend (`/api/v1/*`) proxy for **BDFAB (Bangladesh Fabrication)**, built with **Next.js 15.4 (App Router)**, **React 19**, **Tailwind CSS v4**, **Zustand**, **TanStack Query v5**, and **Three.js**.

## Route Groups (7)
- `(marketing)` — Landing page (`/`), `/about`, `/services`, `/services/portfolio`, `/contact`, `/faq`, `/privacy`, `/terms`, `/refund-policy`
- `(shop)` — Multi-tier catalog (`/products`, `/products/[slug]`), Custom Print Studio (`/custom-print` supporting `.stl`, `.obj`, `.3mf` with role-gated slicing tools), `/cart`, `/checkout` (COD + manual bKash/Nagad TrxID), `/order-confirmation/[id]`
- `(auth)` — `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`
- `(dashboard)` — Customer Studio (`/dashboard`, `/dashboard/orders`, `/dashboard/uploads`, `/dashboard/addresses`, `/dashboard/wishlist`, `/dashboard/profile`, `/dashboard/apply`)
- `(b2b)` — B2B Wholesale Portal (`/b2b`, `/b2b/rfq`) protected for `B2B_CLIENT`, `ADMIN`, `SUPER_ADMIN`
- `(community)` — Community Maker Hub (`/community`) protected for `COMMUNITY_MEMBER`, `ADMIN`, `SUPER_ADMIN`
- `(admin)` — Operations Console (`/admin`, `/admin/products`, `/admin/categories`, `/admin/brands`, `/admin/orders`, `/admin/quotations`, `/admin/pricing-config`, `/admin/print-tracking`, `/admin/pipeline`, `/admin/role-applications`, `/admin/transactions`, `/admin/users`, `/admin/contact`)

## Quick Start
```bash
npm install
cp .env.example .env.local # Configure NEXT_PUBLIC_SUPABASE_*, SUPABASE_SERVICE_ROLE_KEY, BACKEND_INTERNAL_URL, SLICER_SECRET
npm run dev
```

## Verification
```bash
npx tsc --noEmit           # TypeScript strict check
npm run build              # Production Next.js build
```

See [`../documentation/05-Frontend-and-Design-System.md`](../documentation/05-Frontend-and-Design-System.md) and [`../documentation/11-Feature-Catalog-and-Dummy-Audit.md`](../documentation/11-Feature-Catalog-and-Dummy-Audit.md) for complete component and simulated-feature details.
