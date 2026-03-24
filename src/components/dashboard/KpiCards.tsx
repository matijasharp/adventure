"use client";

import { motion } from "framer-motion";
import { CalendarCheck, TrendingUp, Users, DollarSign, Globe } from "lucide-react";

interface ChannelStat {
  source: string;
  count: number;
}

interface KpiData {
  bookingsToday: number;
  bookingsWeek: number;
  revenueToday: number;
  revenueMonth: number;
  channelStats?: ChannelStat[];
}

interface KpiLabels {
  bookingsToday: string;
  bookingsWeek: string;
  revenueToday: string;
  revenueMonth: string;
}

interface KpiCardsProps {
  data: KpiData;
  labels: KpiLabels;
}

const CHANNEL_COLORS: Record<string, string> = {
  direct: "text-foreground",
  getyourguide: "text-orange-400",
  viator: "text-green-400",
  expedia: "text-yellow-400",
  airbnb: "text-rose-400",
  klook: "text-red-400",
  bokun: "text-blue-400",
};

const CHANNEL_LABELS: Record<string, string> = {
  direct: "Direct",
  getyourguide: "GYG",
  viator: "Viator",
  expedia: "Expedia",
  airbnb: "Airbnb",
  klook: "Klook",
  bokun: "Bókun",
};

export function KpiCards({ data, labels }: KpiCardsProps) {
  const cards = [
    {
      label: labels.bookingsToday,
      value: data.bookingsToday,
      format: "number",
      icon: CalendarCheck,
      color: "text-primary",
    },
    {
      label: labels.bookingsWeek,
      value: data.bookingsWeek,
      format: "number",
      icon: TrendingUp,
      color: "text-emerald-400",
    },
    {
      label: labels.revenueToday,
      value: data.revenueToday,
      format: "currency",
      icon: DollarSign,
      color: "text-primary",
    },
    {
      label: labels.revenueMonth,
      value: data.revenueMonth,
      format: "currency",
      icon: Users,
      color: "text-emerald-400",
    },
  ];

  function formatValue(value: number, format: string) {
    if (format === "currency") {
      return `€${value.toLocaleString("en-EU", { maximumFractionDigits: 0 })}`;
    }
    return value.toString();
  }

  const channelStats = data.channelStats ?? [];
  const totalChannelBookings = channelStats.reduce((s, c) => s + c.count, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="bg-secondary border border-border p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                  {card.label}
                </span>
                <Icon size={16} className={card.color} />
              </div>
              <div className={`font-display font-bold text-3xl ${card.color}`}>
                {formatValue(card.value, card.format)}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Channel breakdown */}
      {channelStats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="bg-secondary border border-border p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
              Bookings by Channel
            </span>
            <Globe size={16} className="text-muted-foreground" />
          </div>
          <div className="flex flex-wrap gap-4">
            {channelStats.map((ch) => {
              const pct = totalChannelBookings > 0
                ? Math.round((ch.count / totalChannelBookings) * 100)
                : 0;
              const color = CHANNEL_COLORS[ch.source] ?? "text-muted-foreground";
              const label = CHANNEL_LABELS[ch.source] ?? ch.source;
              return (
                <div key={ch.source} className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${color}`}>{label}</span>
                  <span className="text-foreground font-display font-bold">{ch.count}</span>
                  <span className="text-xs text-muted-foreground">{pct}%</span>
                </div>
              );
            })}
          </div>
          {/* Simple bar */}
          <div className="mt-3 flex h-1.5 bg-background overflow-hidden">
            {channelStats.map((ch) => {
              const pct = totalChannelBookings > 0
                ? (ch.count / totalChannelBookings) * 100
                : 0;
              const bgMap: Record<string, string> = {
                direct: "bg-foreground/30",
                getyourguide: "bg-orange-400",
                viator: "bg-green-400",
                expedia: "bg-yellow-400",
                airbnb: "bg-rose-400",
                klook: "bg-red-400",
                bokun: "bg-blue-400",
              };
              return (
                <div
                  key={ch.source}
                  className={bgMap[ch.source] ?? "bg-muted-foreground"}
                  style={{ width: `${pct}%` }}
                />
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
