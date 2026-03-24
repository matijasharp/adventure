"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, X, Calendar, Users, Clock } from "lucide-react";
import type { BookingConfirmation } from "@/types/tour";
import { useTranslations } from "next-intl";

interface BookingConfirmationModalProps {
  confirmation: BookingConfirmation | null
  onClose: () => void
}

export function BookingConfirmationModal({ confirmation, onClose }: BookingConfirmationModalProps) {
  const t = useTranslations("tourDetail");

  return (
    <AnimatePresence>
      {confirmation && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ ease: "easeOut", duration: 0.35 }}
            className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 z-50 md:max-w-lg md:w-full"
          >
            <div className="bg-secondary border border-border md:border-t border-t-primary/50 relative">
              {/* Top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />

              {/* Close */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <div className="p-8">
                {/* Success icon */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                    <CheckCircle2 size={24} className="text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-wide text-foreground">
                      {t("bookingConfirmed")}
                    </h3>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">
                      {t("confirmationCode")}: <span className="text-primary font-bold">{confirmation.confirmationCode}</span>
                    </p>
                  </div>
                </div>

                {/* Booking summary */}
                <div className="bg-background/50 border border-border p-5 space-y-4 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar size={16} className="text-primary shrink-0" />
                    <span className="text-muted-foreground uppercase tracking-widest text-xs">{t("date")}</span>
                    <span className="ml-auto font-medium text-foreground">{confirmation.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock size={16} className="text-primary shrink-0" />
                    <span className="text-muted-foreground uppercase tracking-widest text-xs">{t("time")}</span>
                    <span className="ml-auto font-medium text-foreground">{confirmation.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Users size={16} className="text-primary shrink-0" />
                    <span className="text-muted-foreground uppercase tracking-widest text-xs">{t("guests")}</span>
                    <span className="ml-auto font-medium text-foreground">{confirmation.guests}</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                  {t("confirmationEmailSent", { email: confirmation.customerName })}
                </p>

                <button
                  onClick={onClose}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-background font-bold text-sm uppercase tracking-widest transition-colors"
                >
                  {t("done")}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
