import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { OccupationData } from '@/api/analytics.api';

interface OccupationChartProps {
  data?: OccupationData;
  isLoading: boolean;
}

const COLORS = ['oklch(0.55 0.18 30)', 'oklch(0.65 0.15 155)', 'oklch(0.75 0.15 85)', 'oklch(0.6 0.2 330)', 'oklch(0.6 0.16 265)', 'oklch(0.7 0.14 50)'];

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid oklch(0.91 0.01 75)',
  borderRadius: '10px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  fontSize: '13px',
};

export default function OccupationChart({ data, isLoading }: OccupationChartProps) {
  if (isLoading) {
    return <Card className="border-0 shadow-sm"><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>;
  }

  const chartData = (data?.distribution || []).map((item) => ({
    name: item.type,
    value: item.count,
  }));

  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Occupation Type</CardTitle>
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
              innerRadius={60}
              outerRadius={100}
              strokeWidth={2}
              stroke="white"
              label={(props: PieLabelRenderProps) => `${props.name ?? ''} ${(((props.percent as number) ?? 0) * 100).toFixed(0)}%`}
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
