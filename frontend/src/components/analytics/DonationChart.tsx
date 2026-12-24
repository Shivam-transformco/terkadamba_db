import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { DonationData } from '@/api/analytics.api';

interface DonationChartProps {
  data?: DonationData;
  isLoading: boolean;
}

import { spotlight } from '@/components/marlow/spotlight';

const COLORS = ['#2c3a8c', '#34d058', '#f7c948', '#e2553c', '#f29a38'];

const tooltipStyle = {
  backgroundColor: '#fbf8f3',
  border: '1px solid #e3ddd2',
  borderRadius: '14px',
  boxShadow: '0 8px 24px rgba(18,19,22,0.12)',
  fontSize: '13px',
};

export default function DonationChart({ data, isLoading }: DonationChartProps) {
  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-sm"><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        <Card className="border-0 shadow-sm"><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur" onPointerMove={spotlight}>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Donations by Frequency</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data?.byFrequency || []} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e3ddd2" />
              <XAxis dataKey="frequency" tick={{ fontSize: 12, fill: '#55575e' }} />
              <YAxis tick={{ fontSize: 12, fill: '#55575e' }} />
              <Tooltip cursor={{ fill: '#ede7dd' }} contentStyle={tooltipStyle} />
              <Bar dataKey="totalAmount" fill="#2c3a8c" radius={[6, 6, 0, 0]} name="Amount (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur" onPointerMove={spotlight}>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Donor vs Non-Donor</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data?.donorVsNonDonor || []}
                dataKey="count"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={100}
                strokeWidth={2}
                stroke="white"
                label={(props: PieLabelRenderProps) => `${props.name ?? ''} ${(((props.percent as number) ?? 0) * 100).toFixed(0)}%`}
              >
                {(data?.donorVsNonDonor || []).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
