# Animations

## GSAP ScrollTrigger (All Section Components)

### Canonical Pattern — Use This Everywhere

```tsx
"use client"
import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export function MySection() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".animate-item", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      })
    }, sectionRef)

    return () => ctx.revert() // cleanup on unmount
  }, [])

  return (
    <section ref={sectionRef}>
      <h2 className="animate-item">Title</h2>
      <p className="animate-item">Text</p>
    </section>
  )
}
```

### Parameters

| Parameter | Value | Notes |
|-----------|-------|-------|
| `y` | 40 | Slides up 40px |
| `opacity` | 0 → 1 | Fade in |
| `duration` | 0.8 | 800ms |
| `stagger` | 0.15 | 150ms delay between children |
| `ease` | `"power2.out"` | Smooth deceleration |
| `start` | `"top 80%"` | Trigger when top of section hits 80% of viewport |

### Rules

- Always wrap in `gsap.context()` with `ctx.revert()` cleanup
- Apply `.animate-item` class to each element that should animate individually
- For hero elements (above fold): skip `scrollTrigger`, animate on mount
- Register `ScrollTrigger` once at file level, not inside `useEffect`

---

## Framer Motion (Modals + Navbar)

Used only for UI-layer animations, not scroll-driven content.

### Modal Pattern (BookingConfirmationModal)

```tsx
import { motion, AnimatePresence } from "framer-motion"

<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {/* modal content */}
    </motion.div>
  )}
</AnimatePresence>
```

### Navbar Menu Transition

```tsx
<motion.div
  initial={{ height: 0, opacity: 0 }}
  animate={{ height: "auto", opacity: 1 }}
  exit={{ height: 0, opacity: 0 }}
  transition={{ duration: 0.25 }}
>
  {/* mobile menu */}
</motion.div>
```

---

## When to Use Which

| Situation | Use |
|-----------|-----|
| Section entering viewport | GSAP ScrollTrigger |
| Staggered list/card reveal | GSAP `stagger` |
| Modal open/close | Framer Motion + AnimatePresence |
| Mobile menu toggle | Framer Motion |
| Loading skeleton | Tailwind `animate-pulse` |
| Button hover | Tailwind `transition hover:` classes |
| Page transitions | None (Next.js default) |

## Performance Notes

- GSAP context cleanup (`ctx.revert()`) is critical to prevent memory leaks
- Components using GSAP must be `"use client"` (useEffect dependency)
- Framer Motion adds ~31KB to bundle — keep usage minimal
- Prefer CSS `transition` for simple hover states
