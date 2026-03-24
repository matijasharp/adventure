"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Clock, Users, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

export function FloatingBookingWidget() {
  const [guests, setGuests] = useState(2);
  const pricePerPerson = 120;
  const t = useTranslations("booking");

  return (
    <div className="bg-secondary/95 backdrop-blur-xl border border-border p-6 md:p-8 shadow-2xl w-full max-w-md mx-auto relative z-20">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
      
      <div className="mb-6">
        <h3 className="font-display font-bold text-2xl uppercase tracking-wider mb-2">{t("title")}</h3>
        <div className="flex items-center gap-2 text-primary text-sm font-medium">
          <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
          {t("liveAvailability")}
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <div className="bg-background border border-border p-4 cursor-pointer hover:border-primary/50 transition-colors">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1 block">{t("tourLabel")}</label>
          <div className="text-foreground font-medium">{t("tourDefault")}</div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-background border border-border p-4 cursor-pointer hover:border-primary/50 transition-colors flex items-center justify-between">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1 block">{t("dateLabel")}</label>
              <div className="text-foreground font-medium flex items-center gap-2">
                <CalendarIcon size={16} className="text-primary" /> {t("dateDefault")}
              </div>
            </div>
          </div>
          <div className="bg-background border border-border p-4 cursor-pointer hover:border-primary/50 transition-colors flex items-center justify-between">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1 block">{t("timeLabel")}</label>
              <div className="text-foreground font-medium flex items-center gap-2">
                <Clock size={16} className="text-primary" /> 17:30
              </div>
            </div>
          </div>
        </div>

        <div className="bg-background border border-border p-4 flex items-center justify-between">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1 block">{t("guestsLabel")}</label>
            <div className="text-foreground font-medium flex items-center gap-2">
              <Users size={16} className="text-primary" /> {guests} {t("guestsSuffix")}
            </div>
          </div>
          <div className="flex border border-border">
            <button className="px-3 py-1 hover:bg-secondary transition-colors" onClick={() => setGuests(Math.max(1, guests - 1))}>-</button>
            <div className="px-3 py-1 border-x border-border">{guests}</div>
            <button className="px-3 py-1 hover:bg-secondary transition-colors" onClick={() => setGuests(Math.min(10, guests + 1))}>+</button>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="text-sm text-muted-foreground mb-1">{t("totalPrice")}</div>
          <div className="font-display font-bold text-3xl">€{guests * pricePerPerson}</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-emerald-500 flex items-center gap-1 justify-end">
            <CheckCircle2 size={14} /> {t("instantConfirmation")}
          </div>
          <div className="text-xs text-muted-foreground mt-1">{t("noHiddenFees")}</div>
        </div>
      </div>

      <Button size="lg" className="w-full font-bold tracking-widest uppercase text-sm h-14">
        {t("reserveNow")}
      </Button>

      <div className="mt-6 pt-6 border-t border-border flex flex-col gap-3">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <ShieldCheck size={18} className="text-primary shrink-0" />
          <span>{t("secureBooking")}</span>
        </div>
      </div>
    </div>
  );
}
