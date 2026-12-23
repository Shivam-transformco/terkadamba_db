import { useOverview, useDonations, useChanting, useLocation, useOccupation, useConnection } from '@/hooks/useAnalytics';
import OverviewCards from '@/components/analytics/OverviewCards';
import DonationChart from '@/components/analytics/DonationChart';
import ChantingChart from '@/components/analytics/ChantingChart';
import LocationChart from '@/components/analytics/LocationChart';
import OccupationChart from '@/components/analytics/OccupationChart';
import ConnectionSourceChart from '@/components/analytics/ConnectionSourceChart';
import { motion } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

export default function DashboardPage() {
  const overview = useOverview();
  const donations = useDonations();
  const chanting = useChanting();
  const location = useLocation();
  const occupation = useOccupation();
  const connection = useConnection();

  return (
    <div className="space-y-5 sm:space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Analytics overview of Terkadamba BACE devotees</p>
      </div>

      <OverviewCards data={overview.data?.data} isLoading={overview.isLoading} />

      <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.3 }}>
        <DonationChart data={donations.data?.data} isLoading={donations.isLoading} />
      </motion.div>

      <motion.div
        className="grid gap-6 md:grid-cols-2"
        variants={fadeUp}
        initial="hidden"
        animate="show"
        transition={{ delay: 0.45 }}
      >
        <ChantingChart data={chanting.data?.data} isLoading={chanting.isLoading} />
        <LocationChart data={location.data?.data} isLoading={location.isLoading} />
      </motion.div>

      <motion.div
        className="grid gap-6 md:grid-cols-2"
        variants={fadeUp}
        initial="hidden"
        animate="show"
        transition={{ delay: 0.6 }}
      >
        <OccupationChart data={occupation.data?.data} isLoading={occupation.isLoading} />
        <ConnectionSourceChart data={connection.data?.data} isLoading={connection.isLoading} />
      </motion.div>
    </div>
  );
}
