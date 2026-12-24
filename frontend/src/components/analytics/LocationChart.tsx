import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { spotlight } from '@/components/marlow/spotlight';
import type { LocationData } from '@/api/analytics.api';

interface LocationChartProps {
  data?: LocationData;
  isLoading: boolean;
}

const tooltipStyle = {
  backgroundColor: '#fbf8f3',
  border: '1px solid #e3ddd2',
  borderRadius: '14px',
  boxShadow: '0 8px 24px rgba(18,19,22,0.12)',
  fontSize: '13px',
};

export default function LocationChart({ data, isLoading }: LocationChartProps) {
  if (isLoading) {
    return <Card className="border-0 rounded-[26px] bg-white/85 backdrop-blur"><CardContent className="p-6"><Skeleton className="h-72 w-full bg-line" /></CardContent></Card>;
  }

  return (
    <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur" onPointerMove={spotlight}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">City-wise Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data?.byCity || []} layout="vertical" barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#e3ddd2" />
            <XAxis type="number" tick={{ fontSize: 12, fill: '#55575e' }} />
            <YAxis type="category" dataKey="city" width={120} tick={{ fontSize: 12, fill: '#55575e' }} />
            <Tooltip cursor={{ fill: '#ede7dd' }} contentStyle={tooltipStyle} />
            <Bar dataKey="count" fill="#34d058" radius={[0, 6, 6, 0]} name="Devotees" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
