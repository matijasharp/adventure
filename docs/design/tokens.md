# Design Tokens

All tokens are defined as CSS custom properties in `src/app/globals.css`.

## Colors

| Token | Value | Use |
|-------|-------|-----|
| `--background` | `#0E1116` | Page background |
| `--secondary` | `#151A20` | Card backgrounds, secondary surfaces |
| `--primary` | `#C97A2B` | CTA buttons, key highlights, amber accent |
| `--accent` | `#B88A5A` | Muted amber, secondary highlights |
| `--foreground` | `#EAE2D6` | Primary text (warm off-white) |
| `--muted-foreground` | `#6F7863` | Placeholder, secondary text, captions |
| `--border` | `rgba(234,226,214,0.12)` | Borders, dividers |
| `--sidebar` | `#101419` | Dashboard sidebar background |
| `--sidebar-primary` | `#C97A2B` | Sidebar active state |
| `--sidebar-accent` | `#1A2030` | Sidebar hover |
| `--sidebar-border` | `rgba(234,226,214,0.08)` | Sidebar dividers |

### Color Usage Rules

- **CTA / Primary action**: `bg-primary text-primary-foreground` — amber `#C97A2B`
- **Card surface**: `bg-secondary border border-border`
- **Destructive**: `#E74C3C` (Supabase error states)
- **Success**: `#2ECC71` (booking confirmed)
- **Never**: Use any brand color not listed above

## Typography

| Role | Font | Variable | Weights |
|------|------|----------|---------|
| Display / Headings | Outfit | `font-display` | 400, 600, 700 |
| Body / UI | Inter | `font-sans` | 400, 500, 600 |

Both fonts loaded via `next/font/google` in `src/app/layout.tsx`.

### Type Scale (Tailwind)

| Size | Class | Use |
|------|-------|-----|
| Hero headline | `text-5xl md:text-7xl lg:text-8xl` | HeroSection h1 |
| Section title | `text-3xl md:text-4xl` | Section headings |
| Card title | `text-xl md:text-2xl` | Tour card, KPI card |
| Body | `text-base` | Paragraphs |
| Caption | `text-sm text-muted-foreground` | Labels, captions |
| Micro | `text-xs` | Badges, timestamps |

## Spacing

Standard Tailwind spacing scale. Key patterns:
- Section padding: `py-16 md:py-24`
- Container: `max-w-7xl mx-auto px-4 md:px-8`
- Card padding: `p-6 md:p-8`
- Component gap: `gap-6 md:gap-8`

## Borders & Radius

| Token | Value | Notes |
|-------|-------|-------|
| `--radius` | `0.25rem` | **Sharp corners** — architectural aesthetic |
| Border color | `border-border` | `rgba(234,226,214,0.12)` |
| Border width | `border` (1px) | Standard |

**No rounded buttons.** Use `rounded-none` or at most `rounded-sm` (matches `--radius`).

## Shadows

Minimal shadow use — borders define depth instead:
- `shadow-sm` — subtle lift for dropdowns
- `shadow-lg` — modals, overlays

## Dark Mode

The entire site uses dark mode. `<html class="dark">` is set in `src/app/[locale]/layout.tsx`. No light mode toggle exists.
