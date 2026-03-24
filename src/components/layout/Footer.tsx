"use client";

import Link from "next/link";
import { Facebook, Instagram, MapPin, Phone } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const locale = useLocale();

  return (
    <footer className="bg-secondary text-foreground py-16 border-t border-border">
      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2 space-y-6">
          <Link href={`/${locale}`} className="inline-block">
            <span className="font-display font-bold text-2xl tracking-wider uppercase text-foreground">
              Terra <span className="text-primary">Quads</span>
            </span>
          </Link>
          <p className="text-muted-foreground max-w-sm leading-relaxed">
            {t("tagline")}
          </p>
          <div className="flex gap-4">
            <a href="#" className="p-2 border border-border rounded hover:bg-border/50 transition-colors text-foreground">
              <Instagram size={20} />
              <span className="sr-only">Instagram</span>
            </a>
            <a href="#" className="p-2 border border-border rounded hover:bg-border/50 transition-colors text-foreground">
              <Facebook size={20} />
              <span className="sr-only">Facebook</span>
            </a>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="font-display font-semibold tracking-wider uppercase text-sm text-foreground/90">{t("contact")}</h3>
          <ul className="space-y-4">
            <li>
              <a href="https://maps.google.com/?q=Turčinovići+69+E,+52404,+Sveti+Petar+u+Šumi" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 group">
                <MapPin size={20} className="text-primary shrink-0 mt-0.5" />
                <span className="text-muted-foreground group-hover:text-primary transition-colors">
                  Turčinovići 69 E,<br />
                  52404 Sveti Petar u Šumi,<br />
                  Croatia
                </span>
              </a>
            </li>
            <li>
              <a href="tel:+385917854231" className="flex items-center gap-3 group">
                <Phone size={20} className="text-primary shrink-0" />
                <span className="text-muted-foreground group-hover:text-primary transition-colors">091 785 4231</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-6">
          <h3 className="font-display font-semibold tracking-wider uppercase text-sm text-foreground/90">{t("quickLinks")}</h3>
          <ul className="space-y-3">
            {[
              { label: tNav("tours"), href: `/${locale}#tours` },
              { label: tNav("gallery"), href: `/${locale}#gallery` },
              { label: tNav("reviews"), href: `/${locale}#reviews` },
              { label: tNav("info"), href: `/${locale}#info` },
            ].map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="text-muted-foreground hover:text-primary transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} {t("copyright")}</p>
        <div className="flex gap-6">
          <Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
