"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { useState } from "react";
import { clsx } from "clsx";

const locales = [
  { code: "en", label: "EN", name: "English" },
  { code: "hr", label: "HR", name: "Hrvatski" },
  { code: "de", label: "DE", name: "Deutsch" },
  { code: "it", label: "IT", name: "Italiano" },
  { code: "nl", label: "NL", name: "Nederlands" },
];

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const switchLocale = (newLocale: string) => {
    // Replace the current locale prefix in the pathname
    const segments = pathname.split("/");
    segments[1] = newLocale;
    router.push(segments.join("/") || "/");
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-primary transition-colors uppercase tracking-widest"
        aria-label="Switch language"
      >
        <Globe size={15} className="text-primary" />
        {locale.toUpperCase()}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 bg-secondary border border-border shadow-2xl min-w-[150px]">
            {locales.map((l) => (
              <button
                key={l.code}
                onClick={() => switchLocale(l.code)}
                className={clsx(
                  "w-full text-left px-4 py-3 text-sm flex items-center justify-between hover:bg-background transition-colors",
                  l.code === locale ? "text-primary font-semibold" : "text-foreground/80"
                )}
              >
                <span className="uppercase tracking-wider font-bold text-xs">{l.label}</span>
                <span className="text-muted-foreground text-xs">{l.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
