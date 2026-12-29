import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { spotlight } from '@/components/marlow/spotlight';
import type { ConnectedSinceData } from '@/api/analytics.api';

interface ConnectedSinceChartProps {
  data?: ConnectedSinceData;
  isLoading: boolean;
}

const tooltipStyle = {
  backgroundColor: '#fbf8f3',
  border: '1px solid #e3ddd2',
  borderRadius: '14px',
  boxShadow: '0 8px 24px rgba(18,19,22,0.12)',
  fontSize: '13px',
};

export default function ConnectedSinceChart({ data, isLoading }: ConnectedSinceChartProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return <Card className="border-0 rounded-[26px] bg-white/85 backdrop-blur"><CardContent className="p-6"><Skeleton className="h-72 w-full bg-line" /></CardContent></Card>;
  }

  const chartData = (data?.distribution || []).map((item) => ({
    year: String(item.year),
    devotees: item.count,
  }));

  const handleBarClick = (entry: { year?: string }) => {
    if (entry?.year) {
      navigate(`/dashboard/devotees?connectedSinceYear=${entry.year}`);
    }
  };

  return (
    <Card className="spot relative border-0 rounded-[26px] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,.9)_inset] backdrop-blur" onPointerMove={spotlight}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Connected Since — Yearly Distribution</CardTitle>
        <p className="text-xs text-ink-3">Click a bar to view devotees from that year</p>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-3">
            No connected-since data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <XAxis
                dataKey="year"
                tick={{ fontSize: 12, fill: '#6b6560' }}
                tickLine={false}
                axisLine={{ stroke: '#e3ddd2' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#6b6560' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(44,58,140,0.06)' }} />
              <Bar
                dataKey="devotees"
                radius={[8, 8, 0, 0]}
                cursor="pointer"
                onClick={(data) => handleBarClick(data as { year?: string })}
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#2c3a8c' : '#5b6fc4'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
