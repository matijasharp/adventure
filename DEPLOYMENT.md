# Deployment Guide — Adventure Landing Boilerplate

This guide explains how to deploy a new client instance of this boilerplate.

Each client gets a **completely separate deployment**: one Vercel project, one Supabase project, one domain. There is no multi-tenancy.

---

## Prerequisites

- Node.js 18+ / npm 9+
- A Vercel account (or any hosting provider supporting Next.js)
- A Supabase account (free tier works for small operators)
- A Bókun account with API credentials
- A Google Maps API key (for the embedded map)

---

## Step 1: Fork / Clone

```bash
git clone https://github.com/your-org/adventure-landing-boilerplate.git client-name
cd client-name
npm install
```

---

## Step 2: Client Configuration

Update `src/config/client.config.ts` with the client's data:

```typescript
export const clientConfig: ClientConfig = {
  name: "Client Name",
  phone: "+385 ...",
  // ... see client.config.example.ts for all fields
  tours: [
    {
      slug: "tour-slug",           // Must match tour-data.ts keys
      bokunProductId: "123456",    // From Bókun extranet
      pricePerPerson: 80,
      // ...
    },
  ],
}
```

See [`src/config/client.config.example.ts`](src/config/client.config.example.ts) for a fully commented template.

---

## Step 3: Tour Content

Update `src/lib/tour-data.ts` with the client's tour descriptions in all 5 languages (en, hr, de, it, nl).

Each tour needs:
- `title` — display name
- `summary` — 2–3 sentence description
- `included[]` — list of included items
- `whatToBring[]` — list of items to bring
- `cancellationPolicy` — cancellation terms
- `safetyInfo` — safety information paragraph
- `meetingInstructions` — how to find the meeting point

---

## Step 4: Images

Replace the placeholder images in `public/assets/` with the client's photos.

Recommended sizes:
- Hero background: 1920×1080 minimum
- Tour images: 1200×800 minimum
- Gallery: any aspect ratio, min 800px wide

Update image paths in `client.config.ts` → `tours[].images[]`.

---

## Step 5: Translations

Update `messages/en.json` (and hr/de/it/nl) if any text content needs to change. At minimum review:
- `hero.headline1/2/3` — the hero tagline
- `hero.location` — the location string
- `footer.tagline` — the footer description

---

## Step 6: Supabase Setup

### 6a. Create Project
1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a region close to your target audience
3. Note the **Project URL** and **API keys**

### 6b. Run Migration
In the Supabase SQL editor, run the contents of:
```
supabase/migrations/001_initial.sql
```

### 6c. Create Operator User
```sql
-- In Supabase SQL editor
SELECT auth.create_user(
  'operator@clientdomain.com',
  'secure-password-here'
);
```
Or use: Authentication → Users → Invite User in the Supabase dashboard.

---

## Step 7: Environment Variables

Create `.env.local` (copy from `.env.local.example`):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Bókun API — NEVER use NEXT_PUBLIC_ prefix
BOKUN_API_KEY=your_bokun_access_key
BOKUN_SECRET_KEY=your_bokun_secret_key
BOKUN_WEBHOOK_SECRET=generate_a_random_secret

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...

# App URL (used for SEO canonical/alternates)
NEXT_PUBLIC_APP_URL=https://clientdomain.com
```

### Getting Bókun Credentials
1. Log in to [bokun.io](https://bokun.io) extranet
2. Go to Settings → API Access
3. Generate an API key pair

### Getting Google Maps Key
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable Maps Embed API + Maps JavaScript API
3. Create credentials → API Key
4. Restrict to your domain + required APIs

---

## Step 8: Bókun Webhook Setup

1. In Bókun extranet: Settings → Webhooks → Add Webhook
2. URL: `https://clientdomain.com/api/bokun/webhook`
3. Events: `booking.confirmed`, `booking.cancelled`, `booking.updated`
4. Copy the generated signing secret to `BOKUN_WEBHOOK_SECRET`

---

## Step 9: Deploy to Vercel

```bash
# Install Vercel CLI if needed
npm i -g vercel

# Deploy
vercel --prod
```

Or push to GitHub and connect via the Vercel dashboard (recommended for CI/CD).

Add all environment variables in Vercel → Project Settings → Environment Variables.

---

## Step 10: Domain + DNS

1. In Vercel: Project → Settings → Domains → Add your domain
2. Update DNS records as instructed by Vercel
3. SSL is automatic via Vercel

---

## Step 11: Verify Checklist

- [ ] Landing page loads in all 5 locales (`/en`, `/hr`, `/de`, `/it`, `/nl`)
- [ ] Tour detail pages load (`/en/tours/[slug]`)
- [ ] Booking availability loads (requires Bókun credentials)
- [ ] Test booking flow end-to-end
- [ ] Operator login works (`/operator/login`)
- [ ] Dashboard shows bookings
- [ ] Google Maps embed shows meeting point
- [ ] Mobile sticky CTA appears on scroll
- [ ] Bókun webhook receives test event

---

## Updating Bókun Product IDs

When the client sets up their Bókun products:

1. In Bókun: Products → [Tour] → scroll to "API Information"
2. Copy the "Product ID"
3. Update `client.config.ts` → `tours[].bokunProductId`
4. Redeploy

---

## Going Multi-Language with New Content

To add or change translated strings:
1. Edit `messages/en.json` (source of truth)
2. Update `messages/hr.json`, `de.json`, `it.json`, `nl.json` with translations
3. Rebuild and redeploy

---

## Support

For issues with this boilerplate, open a GitHub issue.
For Bókun API questions: [bokun.io/developer](https://bokun.io/developer)
For Supabase questions: [supabase.com/docs](https://supabase.com/docs)
