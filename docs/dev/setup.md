# Local Development Setup

## Prerequisites

- Node.js 20+ (LTS)
- npm 10+ (comes with Node)
- Git
- Supabase CLI (optional — for local DB)
- A Bókun account with API credentials

## 1. Clone & Install

```bash
git clone <repo-url> my-client-name
cd my-client-name
npm install
```

## 2. Environment Variables

Copy the template and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` — see `docs/architecture/env.md` for where to get each value.

Minimum required to start dev server:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
BOKUN_API_KEY=your-key
BOKUN_SECRET_KEY=your-secret
BOKUN_WEBHOOK_SECRET=any-secret-string
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> See [Useful Links](../useful-links.md) for Supabase key docs and Bókun API references.

## 3. Database Setup

### Option A: Supabase Cloud (recommended)

1. Create a project at [supabase.com](https://supabase.com)
2. Copy the Project URL and keys into `.env.local`
3. Run the migration in the Supabase SQL Editor:

```bash
# Paste contents of supabase/migrations/001_initial.sql
# into Supabase Dashboard → SQL Editor → Run
```

### Option B: Local Supabase

```bash
npx supabase init
npx supabase start
npx supabase db reset  # applies migrations automatically
```

## 4. Create Operator Account

In the Supabase Dashboard → Authentication → Users → "Add User":
- Email: your operator email
- Password: secure password

Or via SQL:
```sql
SELECT supabase.auth.admin.create_user('{"email":"admin@example.com","password":"pass123","email_confirm":true}');
```

## 5. Start Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

Operator login: [http://localhost:3000/en/operator/login](http://localhost:3000/en/operator/login)

## 6. Configure Tour Content

Edit `src/config/client.config.ts`:
- Company name, contact info, social links
- Tours array: slugs, Bókun product IDs, prices, `maxGuests`, images

Edit `src/lib/tour-data.ts`:
- Tour descriptions, inclusions, safety info (all 5 locales)

## 7. Add Images

Place tour/gallery images in `public/assets/`. Reference them in `client.config.ts` as `/assets/filename.jpg`.

## Useful Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm run start    # Run production build locally
npm run lint     # ESLint check
npx tsc --noEmit # TypeScript check (no build output)
```
