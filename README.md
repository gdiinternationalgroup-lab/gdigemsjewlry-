# GDI Gems & Jewellery Digital Ecosystem Monorepo

Unified **Next.js 15 + TypeScript + Tailwind CSS + Turborepo** monorepo connected to the live **Supabase** project **`GDI Gem and Jewelry Academy`** (`arrfwadhuzzpqveuqyvw`) and configured for **Cloudflare Pages** deployment (`account_id = "1063244ec1a28a62bb524257911cb65f"`).

---

## Official GDI UI & Design System

Implemented across `@gdi/ui`, `@gdi/feedback-wall`, `apps/academy`, `apps/master-os`, `apps/service-hub`, and `apps/shop`:

- **Brand Palette**:
  - **Sapphire Blue**: `#1A6FD4` · Deep Sapphire `#0D3E8A` · Ice Blue `#5BB8FF` · Crystal White `#E8F4FF`
  - **Cherry Red**: `#C8102E` · Deep Red `#8B0000` · Red Glow `#FF2A4A`
  - **Silver / Ash / Navy**: Metallic Silver `#A8B8CC` · Steel `#6E7E94` · Ash Light `#F0F4F8` · Ash Mid `#D0D8E4` · Dark Navy `#0A1428` · Near Black `#1A1E2A` · Crisp White `#FFFFFF`
- **Typography**: `Cinzel` (`600, 700, 900`) for luxury gemological display titles + `Inter` (`400, 500, 600, 700`) for body copy, navigation, and UI controls.
- **3D Gem / Glass Buttons & Facet Cards**: `.btn-gem-blue`, `.btn-gem-red`, `.btn-ghost`, and `.gem-card` with top sapphire-to-ice-blue facet border.
- **Studio Gem & Lab Photography**: Located in `apps/academy/public/images/` (`hero-gems.jpg`, `academy-lab.jpg`, and 6 Sri Lankan gemstone macro showcases).

---

## Monorepo Architecture

```text
gdigemsjewlry-/
├── wrangler.toml                 # Root Cloudflare Pages config (account 1063244ec1a28a62bb524257911cb65f)
├── apps/
│   ├── academy/                  # Platform 01: GDI Academy Website (:3000) + wrangler.toml
│   ├── master-os/                # Platform 04: GDI Master OS Admin (:3001) + wrangler.toml
│   ├── service-hub/              # Platform 02: GDI Service Hub (:3003) + wrangler.toml
│   └── shop/                     # Platform 03: GDI 360° VR Online Shop (:3002) + wrangler.toml
├── packages/
│   ├── supabase/                 # Shared @supabase/ssr clients + 17-table TypeScript Database types
│   ├── auth/                     # Shared auth hook + Master OS RBAC guard helpers
│   ├── ui/                       # GDI Design System preset (`tailwind.preset.ts`) + UI components
│   └── feedback-wall/            # Realtime <LiveFeedbackWall /> widget
└── supabase/
    ├── migrations/               # Complete SQL schema, Storage buckets, triggers & RLS policies
    ├── seed.sql                  # Courses, jobs, library publications, events, products, feedback
    └── functions/                # Edge Functions: generate-student-qr & send-registration-email
```

---

## Local Development

```bash
cp .env.example .env.local
npm install
npm run dev          # Starts Academy (:3000) + Master OS (:3001)
npm run typecheck    # Runs tsc across all workspaces
npm run build        # Production build across all 4 Next.js apps
```

---

## Cloudflare Pages Deployment (`wrangler.toml`)

All `wrangler.toml` files are pre-configured with Cloudflare Account ID **`1063244ec1a28a62bb524257911cb65f`** and `compatibility_flags = ["nodejs_compat"]`:

- `/` (`wrangler.toml`) → `gdi-academy` (`apps/academy/.vercel/output/static`)
- `apps/academy/wrangler.toml` → `gdi-academy`
- `apps/master-os/wrangler.toml` → `gdi-master-os` (protect custom domain with Cloudflare Zero Trust)
- `apps/service-hub/wrangler.toml` → `gdi-service-hub`
- `apps/shop/wrangler.toml` → `gdi-shop`

### Deploy via Wrangler CLI

```bash
# Build & deploy GDI Academy Website
npm run pages:build:academy
npm run pages:deploy:academy

# Build & deploy GDI Master OS
npm run pages:build:master-os
npm run pages:deploy:master-os

# Set sensitive server-only secrets (never commit service_role keys)
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name=gdi-academy
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name=gdi-master-os
```
