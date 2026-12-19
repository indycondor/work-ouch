import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { PimaxPoint } from '../../domain/metrics';

export function PimaxChart({ data }: { data: PimaxPoint[] }) {
  return (
    <div style={{ width: '100%', height: 200 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid stroke="#263349" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: '#93a1b8', fontSize: 11 }}
            tickFormatter={(d: string) => d.slice(5)}
          />
          <YAxis tick={{ fill: '#93a1b8', fontSize: 11 }} width={40} />
          <Tooltip
            contentStyle={{
              background: '#1c2740',
              border: '1px solid #263349',
              borderRadius: 8,
              color: '#e7edf6',
            }}
          />
          <Line
            type="monotone"
            dataKey="pimax"
            stroke="#37d3a0"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#37d3a0' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
