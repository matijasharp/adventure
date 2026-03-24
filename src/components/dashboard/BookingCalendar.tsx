"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

interface DayData {
  date: string; // YYYY-MM-DD
  departures: number;
  booked: number;
  capacity: number;
}

interface BookingCalendarProps {
  data: DayData[];
  locale: string;
}

function getDayStatus(
  booked: number,
  capacity: number
): "full" | "almost" | "open" | "empty" {
  if (capacity === 0) return "empty";
  const pct = booked / capacity;
  if (pct >= 1) return "full";
  if (pct >= 0.7) return "almost";
  return "open";
}

const dayStatusStyle = {
  full: "bg-red-900/40 border-red-700/50 text-red-300",
  almost: "bg-amber-900/40 border-amber-700/50 text-amber-300",
  open: "bg-emerald-900/40 border-emerald-700/50 text-emerald-300",
  empty: "bg-transparent border-border text-muted-foreground/40",
};

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function BookingCalendar({ data, locale }: BookingCalendarProps) {
  const t = useTranslations("operator.calendarPage");
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const dataMap = new Map(data.map((d) => [d.date, d]));

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = new Date(year, month).toLocaleString(locale, {
    month: "long",
    year: "numeric",
  });

  const startOffset = (firstDay + 6) % 7;
  const cells: (number | null)[] = [
    ...Array<null>(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedData = selectedDate ? dataMap.get(selectedDate) : null;

  return (
    <div className="bg-secondary border border-border p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-bold text-sm uppercase tracking-widest">
          {monthLabel}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="p-1.5 border border-border hover:bg-background transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={nextMonth}
            className="p-1.5 border border-border hover:bg-background transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-emerald-900/60 border border-emerald-700/50 inline-block" />
          {t("open")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-amber-900/60 border border-amber-700/50 inline-block" />
          {t("almostFull")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-red-900/60 border border-red-700/50 inline-block" />
          {t("full")}
        </span>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_NAMES.map((d) => (
          <div
            key={d}
            className="text-center text-xs text-muted-foreground py-1 uppercase tracking-widest"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;

          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayData = dataMap.get(dateStr);
          const status = dayData
            ? getDayStatus(dayData.booked, dayData.capacity)
            : "empty";
          const isToday = dateStr === today.toISOString().slice(0, 10);
          const isSelected = dateStr === selectedDate;

          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(isSelected ? null : dateStr)}
              className={`relative border p-1 min-h-[52px] text-left transition-all ${dayStatusStyle[status]} ${
                isSelected ? "ring-1 ring-primary ring-inset" : ""
              } ${isToday ? "ring-1 ring-foreground/30 ring-inset" : ""}`}
            >
              <span
                className={`text-xs font-medium ${isToday ? "text-primary font-bold" : ""}`}
              >
                {day}
              </span>
              {dayData && dayData.departures > 0 && (
                <div className="mt-1">
                  <div className="text-[10px] leading-tight opacity-80">
                    {dayData.departures} dep
                  </div>
                  <div className="text-[10px] leading-tight opacity-80">
                    {dayData.booked}/{dayData.capacity}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day detail */}
      {selectedDate && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
            {new Date(selectedDate + "T00:00:00").toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </div>
          {selectedData ? (
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-muted-foreground">{t("departures")} </span>
                <span className="text-foreground font-medium">
                  {selectedData.departures}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">{t("booked")} </span>
                <span className="text-foreground font-medium">
                  {selectedData.booked}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">{t("capacity")} </span>
                <span className="text-foreground font-medium">
                  {selectedData.capacity}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">{t("noDayDepartures")}</p>
          )}
        </div>
      )}
    </div>
  );
}
