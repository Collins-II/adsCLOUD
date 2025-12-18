"use client";

import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/* Mock API data */
const mockAnalytics = [
  { date: "2025-12-01", impressions: 1000, spend: 200 },
  { date: "2025-12-02", impressions: 1500, spend: 300 },
  { date: "2025-12-03", impressions: 1200, spend: 250 },
  { date: "2025-12-04", impressions: 1800, spend: 400 },
];

export function AnalyticsChart() {
  const [data, setData] = useState<typeof mockAnalytics>([]);

  useEffect(() => {
    setTimeout(() => setData(mockAnalytics), 300);
  }, []);

  return (
    <div className="w-full h-64 bg-background p-4 rounded-lg shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="impressions" stroke="#4F46E5" />
          <Line type="monotone" dataKey="spend" stroke="#F43F5E" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
