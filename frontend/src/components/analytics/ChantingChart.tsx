import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { ChantingData } from '@/api/analytics.api';

interface ChantingChartProps {
  data?: ChantingData;
  isLoading: boolean;
}

export default function ChantingChart({ data, isLoading }: ChantingChartProps) {
  if (isLoading) {
    return <Card className="border-0 shadow-sm"><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>;
  }

  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Chanting Rounds Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data?.distribution || []} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 75)" />
            <XAxis dataKey="range" tick={{ fontSize: 12, fill: 'oklch(0.5 0.02 60)' }} />
            <YAxis tick={{ fontSize: 12, fill: 'oklch(0.5 0.02 60)' }} />
            <Tooltip
              cursor={{ fill: 'oklch(0.95 0.01 75)' }}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid oklch(0.91 0.01 75)',
                borderRadius: '10px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                fontSize: '13px',
              }}
            />
            <Bar dataKey="count" fill="oklch(0.6 0.16 265)" radius={[6, 6, 0, 0]} name="Devotees" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
