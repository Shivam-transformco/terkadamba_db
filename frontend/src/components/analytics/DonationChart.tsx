import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { spotlight } from '@/components/marlow/spotlight';
import { IndianRupee, Trophy } from 'lucide-react';
import type { DonationData } from '@/api/analytics.api';

interface DonationChartProps {
  data?: DonationData;
  isLoading: boolean;
}

const COLORS = ['#2c3a8c', '#34d058', '#f7c948', '#e2553c', '#f29a38'];

const tooltipStyle = {
  backgroundColor: '#fbf8f3',
  border: '1px solid #e3ddd2',
  borderRadius: '14px',
  boxShadow: '0 8px 24px rgba(18,19,22,0.12)',
  fontSize: '13px',
};

const MEDAL_COLORS = ['#f7c948', '#b8b8b8', '#cd7f32'];

export default function DonationChart({ data, isLoading }: DonationChartProps) {
  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 rounded-[26px] bg-white/85 backdrop-blur"><CardContent className="p-6"><Skeleton className="h-64 w-full bg-line" /></CardContent></Card>
        <Card className="border-0 rounded-[26px] bg-white/85 backdrop-blur"><CardContent className="p-6"><Skeleton className="h-64 w-full bg-line" /></CardContent></Card>
      </div>
    );
  }

  const topDonors = data?.topDonors || [];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Top Donors leaderboard */}
      <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur" onPointerMove={spotlight}>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="size-4 text-lime" />
            <CardTitle className="text-base font-semibold">Top Donors</CardTitle>
          </div>
          <p className="text-[12px] text-ink-3 mt-0.5">Monthly ECS contributors</p>
        </CardHeader>
        <CardContent>
          {topDonors.length === 0 ? (
            <div className="flex items-center justify-center h-[240px] text-ink-3 text-sm">
              No donor data available
            </div>
          ) : (
            <div className="space-y-2">
              {topDonors.slice(0, 8).map((donor, i) => {
                const maxAmount = topDonors[0]?.ecsAmount || 1;
                const pct = (donor.ecsAmount / maxAmount) * 100;
                return (
                  <div key={i} className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-page/60">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular"
                      style={{
                        background: i < 3 ? `${MEDAL_COLORS[i]}22` : '#ede7dd',
                        color: i < 3 ? MEDAL_COLORS[i] : '#8d8f96',
                      }}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[13.5px] font-medium text-ink">
                          {donor.firstName} {donor.lastName}
                        </span>
                        <span className="shrink-0 flex items-center gap-0.5 text-[13px] font-semibold tabular text-ink">
                          <IndianRupee className="size-3" />
                          {donor.ecsAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-2">
                          <span
                            className="block h-full rounded-full bg-indigo transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="text-[10px] text-ink-3 capitalize">{donor.donationFrequency}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Donor vs Non-Donor pie chart */}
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
                stroke="#fbf8f3"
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
