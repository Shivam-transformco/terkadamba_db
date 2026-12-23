import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { DonationData } from '@/api/analytics.api';

interface DonationChartProps {
  data?: DonationData;
  isLoading: boolean;
}

const COLORS = ['oklch(0.55 0.18 30)', 'oklch(0.65 0.15 155)', 'oklch(0.75 0.15 85)', 'oklch(0.6 0.2 330)', 'oklch(0.6 0.16 265)'];

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid oklch(0.91 0.01 75)',
  borderRadius: '10px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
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
      <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-300">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Donations by Frequency</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data?.byFrequency || []} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 75)" />
              <XAxis dataKey="frequency" tick={{ fontSize: 12, fill: 'oklch(0.5 0.02 60)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'oklch(0.5 0.02 60)' }} />
              <Tooltip cursor={{ fill: 'oklch(0.95 0.01 75)' }} contentStyle={tooltipStyle} />
              <Bar dataKey="totalAmount" fill="oklch(0.55 0.18 30)" radius={[6, 6, 0, 0]} name="Amount (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-300">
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
