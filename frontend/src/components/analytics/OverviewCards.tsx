import { Users, UserCheck, Heart, IndianRupee } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { OverviewData } from '@/api/analytics.api';

interface OverviewCardsProps {
  data?: OverviewData;
  isLoading: boolean;
}

const cards = [
  { key: 'active' as const, title: 'Active Devotees', icon: Users, color: 'text-blue-600' },
  { key: 'ecsDonors' as const, title: 'ECS Donors', icon: Heart, color: 'text-rose-600' },
  { key: 'totalDonationAmount' as const, title: 'Total Donations/mo', icon: IndianRupee, color: 'text-emerald-600' },
  { key: 'married' as const, title: 'Married', icon: UserCheck, color: 'text-purple-600' },
];

export default function OverviewCards({ data, isLoading }: OverviewCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="text-2xl font-bold">
                  {card.key === 'totalDonationAmount'
                    ? `₹${(data?.[card.key] || 0).toLocaleString('en-IN')}`
                    : (data?.[card.key] || 0).toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
