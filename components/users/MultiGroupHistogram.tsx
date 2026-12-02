'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MultiGroupBucket } from '@/lib/actions/users';

const ORDER = ['0', '1', '2', '3', '4', '5+'];

export function MultiGroupHistogram({ buckets }: { buckets: MultiGroupBucket[] }) {
  const byBucket = new Map(buckets.map((b) => [b.active_membership_bucket, b.user_count]));
  const data = ORDER.map((bucket) => ({ bucket, users: byBucket.get(bucket) ?? 0 }));

  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#e7eaef" strokeDasharray="3 3" />
          <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#8a929f' }} axisLine={{ stroke: '#cfd6e2' }} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#8a929f' }} axisLine={false} tickLine={false} allowDecimals={false} width={28} />
          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e7eaef', fontSize: 12 }} labelStyle={{ color: '#0c1018', fontWeight: 600 }} />
          <Bar dataKey="users" fill="#2d55f5" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
