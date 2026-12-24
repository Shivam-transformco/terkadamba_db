import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { DotMatrix } from '@/components/marlow/DotMatrix';
import { useTilt } from '@/components/marlow/useTilt';
import { PeopleThread, HeartStitch, CoinWeave, RingsGlyph } from '@/components/marlow/Glyphs';
import type { OverviewData } from '@/api/analytics.api';
import { ArrowUpRight } from 'lucide-react';

interface OverviewCardsProps {
  data?: OverviewData;
  isLoading: boolean;
}

const EASE = [0.16, 1, 0.3, 1] as const;

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.06 * i, duration: 0.7, ease: EASE },
  }),
};

const cards = [
  {
    key: 'active' as const,
    title: 'Active\nDevotees',
    note: 'Currently active in the database',
    gradient: 'linear-gradient(160deg,#23307a 0%,#34479f 40%,#5b6fc4 75%,#8e9be0 100%)',
    Glyph: PeopleThread,
  },
  {
    key: 'ecsDonors' as const,
    title: 'ECS\nDonors',
    note: 'Monthly recurring donors',
    gradient: 'linear-gradient(160deg,#9b2f22 0%,#bf4733 40%,#d96a52 75%,#eb9b84 100%)',
    Glyph: HeartStitch,
  },
  {
    key: 'totalDonationAmount' as const,
    title: 'Total\nDonations/mo',
    note: 'Monthly ECS collection',
    gradient: 'linear-gradient(160deg,#3e5a40 0%,#557556 40%,#7a9877 75%,#a9c0a2 100%)',
    Glyph: CoinWeave,
    prefix: '₹',
  },
  {
    key: 'married' as const,
    title: 'Married\nDevotees',
    note: 'Grihastha devotees in the community',
    gradient: 'linear-gradient(160deg,#5a2a4d 0%,#7c3e6a 40%,#a2628e 75%,#c897b5 100%)',
    Glyph: RingsGlyph,
  },
];

function MetricTile({
  card,
  value,
  index,
}: {
  card: (typeof cards)[number];
  value: number;
  index: number;
}) {
  const { bind, glare } = useTilt();
  const Glyph = card.Glyph;
  const displayText = card.prefix
    ? `${card.prefix}${value.toLocaleString('en-IN')}`
    : value.toLocaleString('en-IN');

  return (
    <motion.div
      {...bind}
      variants={rise}
      initial="hidden"
      animate="show"
      custom={index + 1}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group relative block h-[228px] overflow-hidden rounded-[20px] shadow-[0_18px_40px_-24px_rgba(60,40,20,.45)] cursor-pointer"
    >
      <div
        className="tile-bg grain absolute inset-0 rounded-[20px]"
        style={{ backgroundImage: card.gradient }}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[20px] opacity-0 mix-blend-overlay transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glare }}
      />
      <div className="relative flex h-full flex-col p-5">
        <div className="flex items-start justify-between">
          <span className="whitespace-pre-line text-[16px] font-medium leading-[1.15] text-white">
            {card.title}
          </span>
          <span className="grid size-8 place-items-center rounded-[10px] border border-white/25 text-white transition duration-500 group-hover:bg-white group-hover:text-ink">
            <ArrowUpRight className="size-4" strokeWidth={1.8} />
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center text-white/90 transition-transform duration-700 group-hover:scale-110">
          <Glyph />
        </div>
        <div className="flex items-end gap-3">
          <DotMatrix
            text={displayText}
            className="shrink-0 text-white"
            dot={displayText.length > 5 ? 1.6 : 2.3}
            pitch={displayText.length > 5 ? 3.6 : 5.2}
          />
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[12px] leading-[1.3] text-white/70">
          {card.note}
        </p>
      </div>
    </motion.div>
  );
}

export default function OverviewCards({ data, isLoading }: OverviewCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.key} className="h-[228px] rounded-[20px] bg-white/50">
            <div className="flex h-full flex-col justify-end p-5 space-y-3">
              <Skeleton className="h-4 w-24 bg-line" />
              <Skeleton className="h-9 w-32 bg-line" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card, i) => (
        <MetricTile
          key={card.key}
          card={card}
          value={data?.[card.key] || 0}
          index={i}
        />
      ))}
    </div>
  );
}
