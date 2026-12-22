import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { ConnectionData } from '@/api/analytics.api';

interface ConnectionSourceChartProps {
  data?: ConnectionData;
  isLoading: boolean;
}

const COLORS = ['#6366f1', '#06b6d4', '#f97316', '#84cc16', '#a855f7', '#14b8a6'];

export default function ConnectionSourceChart({ data, isLoading }: ConnectionSourceChartProps) {
  if (isLoading) {
    return <Card><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>;
  }

  const chartData = (data?.distribution || []).map((item) => ({
    name: item.source,
    value: item.count,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Connection Source</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(props: PieLabelRenderProps) => `${props.name ?? ''} ${(((props.percent as number) ?? 0) * 100).toFixed(0)}%`}
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
