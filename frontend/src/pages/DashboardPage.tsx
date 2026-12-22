import { useOverview, useDonations, useChanting, useLocation, useOccupation, useConnection } from '@/hooks/useAnalytics';
import OverviewCards from '@/components/analytics/OverviewCards';
import DonationChart from '@/components/analytics/DonationChart';
import ChantingChart from '@/components/analytics/ChantingChart';
import LocationChart from '@/components/analytics/LocationChart';
import OccupationChart from '@/components/analytics/OccupationChart';
import ConnectionSourceChart from '@/components/analytics/ConnectionSourceChart';

export default function DashboardPage() {
  const overview = useOverview();
  const donations = useDonations();
  const chanting = useChanting();
  const location = useLocation();
  const occupation = useOccupation();
  const connection = useConnection();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Analytics overview of Terkadamba BACE devotees</p>
      </div>

      <OverviewCards data={overview.data?.data} isLoading={overview.isLoading} />

      <DonationChart data={donations.data?.data} isLoading={donations.isLoading} />

      <div className="grid gap-4 md:grid-cols-2">
        <ChantingChart data={chanting.data?.data} isLoading={chanting.isLoading} />
        <LocationChart data={location.data?.data} isLoading={location.isLoading} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <OccupationChart data={occupation.data?.data} isLoading={occupation.isLoading} />
        <ConnectionSourceChart data={connection.data?.data} isLoading={connection.isLoading} />
      </div>
    </div>
  );
}
