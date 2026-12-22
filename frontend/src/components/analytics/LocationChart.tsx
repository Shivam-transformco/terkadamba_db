import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { LocationData } from '@/api/analytics.api';

interface LocationChartProps {
  data?: LocationData;
  isLoading: boolean;
}

export default function LocationChart({ data, isLoading }: LocationChartProps) {
  if (isLoading) {
    return <Card><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">City-wise Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data?.byCity || []} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis type="number" className="text-xs" />
            <YAxis type="category" dataKey="city" width={120} className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} name="Devotees" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
