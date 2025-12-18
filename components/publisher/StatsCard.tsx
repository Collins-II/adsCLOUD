import { Card, CardHeader, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  trend?: string;
}

export default function StatsCard({ title, value, trend }: StatsCardProps) {
  return (
    <Card>
      <CardHeader>{title}</CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && <div className="text-sm text-gray-500">{trend}</div>}
      </CardContent>
    </Card>
  );
}
