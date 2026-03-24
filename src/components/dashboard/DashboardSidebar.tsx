"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BookOpen,
  LogOut,
  Zap,
  Map,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("operator.sidebar");

  const navItems = [
    { href: `/${locale}/operator/dashboard`, label: t("overview"), icon: LayoutDashboard },
    { href: `/${locale}/operator/bookings`, label: t("bookings"), icon: BookOpen },
    { href: `/${locale}/operator/calendar`, label: t("calendar"), icon: CalendarDays },
    { href: `/${locale}/operator/customers`, label: t("customers"), icon: Users },
    { href: `/${locale}/operator/tours`, label: t("tours"), icon: Map },
  ];

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push(`/${locale}/operator/login`);
  }

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col border-r border-border bg-[#0E1116] min-h-screen">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-border">
        <Link href={`/${locale}/operator/dashboard`} className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary flex items-center justify-center">
            <Zap size={14} className="text-background" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-sm uppercase tracking-widest text-foreground">
            Terra Quads
          </span>
        </Link>
        <p className="text-[11px] text-muted-foreground mt-0.5 pl-9">
          {t("dashboard")}
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary/10 text-primary border-l-2 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary border-l-2 border-transparent"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-border space-y-2">
        <div className="px-3">
          <LanguageSwitcher />
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <LogOut size={16} />
          {t("signOut")}
        </button>
      </div>
    </aside>
  );
}
