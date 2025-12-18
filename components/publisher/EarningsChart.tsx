import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface EarningsChartProps {
  data: { hour: string; earnings: number }[];
}

export default function EarningsChart({ data }: EarningsChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="hour" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="earnings" stroke="#4f46e5" />
      </LineChart>
    </ResponsiveContainer>
  );
}
