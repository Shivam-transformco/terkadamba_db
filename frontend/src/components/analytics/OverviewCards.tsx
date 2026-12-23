import { useEffect, useRef, useState } from 'react';
import { Users, UserCheck, Heart, IndianRupee } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import type { OverviewData } from '@/api/analytics.api';

interface OverviewCardsProps {
  data?: OverviewData;
  isLoading: boolean;
}

function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    const duration = 1200;
    const start = performance.now();
    const from = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [value]);

  return <>{prefix}{display.toLocaleString('en-IN')}{suffix}</>;
}

const cards = [
  {
    key: 'active' as const,
    title: 'Active Devotees',
    icon: Users,
    gradient: 'from-blue-500 to-blue-600',
    bgGlow: 'bg-blue-500/10',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-600',
  },
  {
    key: 'ecsDonors' as const,
    title: 'ECS Donors',
    icon: Heart,
    gradient: 'from-rose-500 to-pink-600',
    bgGlow: 'bg-rose-500/10',
    iconBg: 'bg-rose-500/20',
    iconColor: 'text-rose-600',
  },
  {
    key: 'totalDonationAmount' as const,
    title: 'Total Donations/mo',
    icon: IndianRupee,
    gradient: 'from-emerald-500 to-teal-600',
    bgGlow: 'bg-emerald-500/10',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-600',
  },
  {
    key: 'married' as const,
    title: 'Married',
    icon: UserCheck,
    gradient: 'from-violet-500 to-purple-600',
    bgGlow: 'bg-violet-500/10',
    iconBg: 'bg-violet-500/20',
    iconColor: 'text-violet-600',
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } },
};

export default function OverviewCards({ data, isLoading }: OverviewCardsProps) {
  return (
    <motion.div
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const value = data?.[card.key] || 0;
        return (
          <motion.div key={card.key} variants={item}>
            <Card className="group relative overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className={`absolute top-0 right-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full ${card.bgGlow} blur-2xl transition-all duration-500 group-hover:scale-150`} />
              <CardContent className="relative p-3 sm:p-5">
                {isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-9 w-32" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-2 sm:mb-3">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground">{card.title}</p>
                      <div className={`flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg ${card.iconBg}`}>
                        <Icon className={`h-3.5 w-3.5 sm:h-4.5 sm:w-4.5 ${card.iconColor}`} />
                      </div>
                    </div>
                    <div className="text-xl sm:text-3xl font-bold tracking-tight">
                      {card.key === 'totalDonationAmount'
                        ? <AnimatedNumber value={value} prefix="₹" />
                        : <AnimatedNumber value={value} />
                      }
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
