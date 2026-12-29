import { useOverview, useDonations, useChanting, useLocation, useOccupation, useConnection, useConnectedSince } from '@/hooks/useAnalytics';
import OverviewCards from '@/components/analytics/OverviewCards';
import DonationChart from '@/components/analytics/DonationChart';
import ChantingChart from '@/components/analytics/ChantingChart';
import LocationChart from '@/components/analytics/LocationChart';
import OccupationChart from '@/components/analytics/OccupationChart';
import ConnectionSourceChart from '@/components/analytics/ConnectionSourceChart';
import ConnectedSinceChart from '@/components/analytics/ConnectedSinceChart';
import { motion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.06 * i, duration: 0.7, ease: EASE },
  }),
};

export default function DashboardPage() {
  const overview = useOverview();
  const donations = useDonations();
  const chanting = useChanting();
  const location = useLocation();
  const occupation = useOccupation();
  const connection = useConnection();
  const connectedSince = useConnectedSince();

  return (
    <div className="mx-auto flex max-w-[1500px] flex-col gap-7">
      {/* Page header */}
      <motion.div variants={rise} initial="hidden" animate="show" custom={0}>
        <p className="text-[14px] text-ink-3">Terkadamba BACE · ISKCON Jia Sarai</p>
        <h1 className="mt-1 text-[38px] font-semibold leading-[1.05] tracking-[-0.035em] md:text-[46px]">
          Dashboard
        </h1>
        <p className="mt-2 text-[14.5px] text-ink-2">Analytics overview of connected devotees</p>
      </motion.div>

      {/* Metric tiles */}
      <OverviewCards data={overview.data?.data} isLoading={overview.isLoading} />

      {/* Charts */}
      <motion.div variants={rise} initial="hidden" animate="show" custom={8}>
        <DonationChart data={donations.data?.data} isLoading={donations.isLoading} />
      </motion.div>

      <motion.div
        className="grid gap-6 md:grid-cols-2"
        variants={rise}
        initial="hidden"
        animate="show"
        custom={10}
      >
        <ChantingChart data={chanting.data?.data} isLoading={chanting.isLoading} />
        <LocationChart data={location.data?.data} isLoading={location.isLoading} />
      </motion.div>

      <motion.div
        className="grid gap-6 md:grid-cols-2"
        variants={rise}
        initial="hidden"
        animate="show"
        custom={12}
      >
        <OccupationChart data={occupation.data?.data} isLoading={occupation.isLoading} />
        <ConnectionSourceChart data={connection.data?.data} isLoading={connection.isLoading} />
      </motion.div>

      <motion.div variants={rise} initial="hidden" animate="show" custom={14}>
        <ConnectedSinceChart data={connectedSince.data?.data} isLoading={connectedSince.isLoading} />
      </motion.div>
    </div>
  );
}
