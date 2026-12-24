import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { spotlight } from '@/components/marlow/spotlight';
import type { OccupationData } from '@/api/analytics.api';

interface OccupationChartProps {
  data?: OccupationData;
  isLoading: boolean;
}

const COLORS = ['#2c3a8c', '#34d058', '#f7c948', '#e2553c', '#f29a38', '#8e9be0'];

const tooltipStyle = {
  backgroundColor: '#fbf8f3',
  border: '1px solid #e3ddd2',
  borderRadius: '14px',
  boxShadow: '0 8px 24px rgba(18,19,22,0.12)',
  fontSize: '13px',
};

export default function OccupationChart({ data, isLoading }: OccupationChartProps) {
  if (isLoading) {
    return <Card className="border-0 rounded-[26px] bg-white/85 backdrop-blur"><CardContent className="p-6"><Skeleton className="h-72 w-full bg-line" /></CardContent></Card>;
  }

  const chartData = (data?.distribution || []).map((item) => ({
    name: item.type,
    value: item.count,
  }));

  return (
    <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur" onPointerMove={spotlight}>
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
              stroke="#fbf8f3"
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
