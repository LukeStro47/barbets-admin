'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { SignupDay } from '@/lib/actions/growth';

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Single series, so no categorical-identity concern (color choice here is just brand, not a
 *  CVD-safety decision — that only matters once a chart needs to tell two-plus series apart). */
export function SignupsChart({ data }: { data: SignupDay[] }) {
  const chartData = data.map((d) => ({ day: formatDay(d.day), signups: d.signups }));

  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e7eaef" strokeDasharray="3 3" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: '#8a929f' }}
            axisLine={{ stroke: '#cfd6e2' }}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis tick={{ fontSize: 11, fill: '#8a929f' }} axisLine={false} tickLine={false} allowDecimals={false} width={28} />
          <Tooltip
            cursor={{ fill: '#f1f3f7' }}
            contentStyle={{ borderRadius: 12, border: '1px solid #e7eaef', fontSize: 12 }}
            labelStyle={{ color: '#0c1018', fontWeight: 600 }}
            formatter={(value) => [value, 'Signups']}
          />
          <Bar dataKey="signups" fill="#2d55f5" radius={[3, 3, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
