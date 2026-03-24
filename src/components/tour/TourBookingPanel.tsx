"use client";

import { useState, useCallback } from "react";
import { Calendar } from "@/components/ui/calendar";
import { ShieldCheck, Users, ChevronDown, ChevronUp, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import type { TourConfig } from "@/config/client.config";
import type { TimeSlot, BookingConfirmation } from "@/types/tour";
import { BookingConfirmationModal } from "./BookingConfirmationModal";
import type { DayPickerSingleProps } from "react-day-picker";

interface TourBookingPanelProps {
  tour: TourConfig
  tourTitle: string
}

type BookingStep = "date" | "details" | "confirming"

export function TourBookingPanel({ tour, tourTitle }: TourBookingPanelProps) {
  const t = useTranslations("tourDetail");
  const tBooking = useTranslations("booking");

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [guests, setGuests] = useState(2);
  const [step, setStep] = useState<BookingStep>("date");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  // Customer info fields
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const totalPrice = guests * tour.pricePerPerson;

  const handleDateSelect = useCallback(async (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setAvailableSlots([]);
    setError(null);

    if (!date) return;

    const dateStr = date.toISOString().split("T")[0];
    setLoadingSlots(true);

    try {
      const res = await fetch(
        `/api/bokun/availability?tourId=${encodeURIComponent(tour.slug)}&date=${dateStr}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? t("availabilityError"));
        return;
      }

      setAvailableSlots(data.slots ?? []);
      if ((data.slots ?? []).length === 0) {
        setError(t("noSlotsAvailable"));
      }
    } catch {
      setError(t("networkError"));
    } finally {
      setLoadingSlots(false);
    }
  }, [tour.slug, t]);

  const handleReserve = async () => {
    if (!selectedDate || !selectedSlot) return;
    if (!customerName || !customerEmail) {
      setError(t("fillRequired"));
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/bokun/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourSlug: tour.slug,
          bokunProductId: tour.bokunProductId,
          date: selectedDate.toISOString().split("T")[0],
          timeSlot: selectedSlot.time,
          bokunSessionId: selectedSlot.bokunSessionId,
          guests,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? t("bookingError"));
        return;
      }

      setConfirmation(data);
    } catch {
      setError(t("networkError"));
    } finally {
      setSubmitting(false);
    }
  };

  const disabledDays = { before: new Date() };

  return (
    <>
      <div className="bg-secondary/95 backdrop-blur-xl border border-border relative">
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary/30 via-primary to-primary/30" />

        <div className="p-6 md:p-8">
          {/* Title + live indicator */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-bold text-xl uppercase tracking-wide text-foreground">
              {tBooking("title")}
            </h3>
            <div className="flex items-center gap-2 text-xs text-emerald-500 font-medium uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {tBooking("liveAvailability")}
            </div>
          </div>

          {/* Tour name */}
          <div className="mb-5 p-3 border border-border bg-background/50">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{tBooking("tourLabel")}</p>
            <p className="text-sm font-medium text-foreground">{tourTitle}</p>
          </div>

          {/* Date picker */}
          <div className="mb-5">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold">
              {tBooking("dateLabel")}
            </p>
            <div className="border border-border bg-background/30">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect as DayPickerSingleProps["onSelect"]}
                disabled={disabledDays}
                className="w-full"
              />
            </div>
          </div>

          {/* Time slots */}
          {selectedDate && (
            <div className="mb-5">
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold">
                {tBooking("timeLabel")}
              </p>
              {loadingSlots ? (
                <div className="flex items-center justify-center py-6 border border-border bg-background/30">
                  <Loader2 size={20} className="text-primary animate-spin" />
                </div>
              ) : availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.bokunSessionId}
                      onClick={() => { setSelectedSlot(slot); setError(null); }}
                      disabled={slot.remainingCapacity === 0}
                      className={`
                        p-2.5 border text-xs font-semibold uppercase tracking-widest transition-colors
                        ${selectedSlot?.bokunSessionId === slot.bokunSessionId
                          ? "border-primary bg-primary/10 text-primary"
                          : slot.remainingCapacity === 0
                          ? "border-border/30 text-muted-foreground/40 cursor-not-allowed"
                          : "border-border hover:border-primary/50 text-foreground"
                        }
                      `}
                    >
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Clock size={10} />
                        {slot.time}
                      </div>
                      <div className={`text-[10px] ${slot.remainingCapacity <= 2 ? "text-amber-500" : "text-muted-foreground"}`}>
                        {slot.remainingCapacity === 0 ? t("full") : `${slot.remainingCapacity} ${t("left")}`}
                      </div>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          )}

          {/* Guest counter */}
          <div className="mb-5">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold">
              {tBooking("guestsLabel")}
            </p>
            <div className="flex items-center border border-border bg-background/30">
              <button
                onClick={() => setGuests(Math.max(1, guests - 1))}
                className="h-12 w-12 flex items-center justify-center text-foreground hover:bg-secondary/50 transition-colors border-r border-border"
              >
                <ChevronDown size={18} />
              </button>
              <div className="flex-1 text-center">
                <span className="font-display font-bold text-lg text-foreground">{guests}</span>
                <span className="text-xs text-muted-foreground ml-2 uppercase tracking-widest">
                  {tBooking("guestsSuffix")}
                </span>
              </div>
              <button
                onClick={() => setGuests(Math.min(tour.maxGuests, guests + 1))}
                className="h-12 w-12 flex items-center justify-center text-foreground hover:bg-secondary/50 transition-colors border-l border-border"
              >
                <ChevronUp size={18} />
              </button>
            </div>
          </div>

          {/* Customer details (shown when slot is selected) */}
          {selectedSlot && step === "date" && (
            <button
              onClick={() => setStep("details")}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-background font-bold text-sm uppercase tracking-widest transition-colors mb-4"
            >
              {t("continueToDetails")}
            </button>
          )}

          {step === "details" && selectedSlot && (
            <div className="space-y-3 mb-5">
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">
                {t("yourDetails")}
              </p>
              {[
                { label: t("fullName"), value: customerName, setter: setCustomerName, type: "text", required: true },
                { label: t("email"), value: customerEmail, setter: setCustomerEmail, type: "email", required: true },
                { label: t("phone"), value: customerPhone, setter: setCustomerPhone, type: "tel", required: false },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-xs text-muted-foreground uppercase tracking-widest mb-1.5">
                    {field.label}{field.required && <span className="text-primary ml-1">*</span>}
                  </label>
                  <input
                    type={field.type}
                    value={field.value}
                    onChange={(e) => field.setter(e.target.value)}
                    className="w-full h-10 bg-background/50 border border-border px-3 text-sm text-foreground placeholder-muted-foreground/50 focus:border-primary/60 focus:outline-none transition-colors"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <p className="text-xs text-red-400 mb-4 p-3 border border-red-500/20 bg-red-500/5">
              {error}
            </p>
          )}

          {/* Price + Reserve */}
          <div className="border-t border-border pt-5 mb-5">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{tBooking("totalPrice")}</p>
                <p className="font-display font-bold text-3xl text-foreground">€{totalPrice}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-emerald-500 font-medium uppercase tracking-widest flex items-center gap-1 justify-end">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {tBooking("instantConfirmation")}
                </p>
                <p className="text-xs text-muted-foreground">{tBooking("noHiddenFees")}</p>
              </div>
            </div>

            <Button
              onClick={handleReserve}
              disabled={!selectedDate || !selectedSlot || submitting || (step === "details" && (!customerName || !customerEmail))}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-background font-bold text-sm uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  {t("processing")}
                </span>
              ) : (
                tBooking("reserveNow")
              )}
            </Button>
          </div>

          {/* Security badge */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={14} className="text-primary/60" />
            <span className="uppercase tracking-widest">{tBooking("secureBooking")}</span>
          </div>
        </div>
      </div>

      <BookingConfirmationModal
        confirmation={confirmation}
        onClose={() => setConfirmation(null)}
      />
    </>
  );
}
