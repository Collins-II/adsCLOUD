"use client";
import { useEffect, useState } from "react";
import StatsCard from "@/components/publisher/StatsCard";
import EarningsChart from "@/components/publisher/EarningsChart";
import PlacementTable from "@/components/publisher/PlacementTable";
import { fetcher } from "@/lib/api";

export default function PublisherDashboard() {
  const [stats, setStats] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<number>(0);
  const [placements, setPlacements] = useState<any[]>([]);

  useEffect(() => {
    fetcher("/api/publisher/earnings").then((res) => {
      setEarnings(res.earnings.balance);
      setStats(res.stats);
    });
    fetcher("/api/publisher/placements").then((res) => setPlacements(res.placements));
  }, []);

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-3 gap-4">
        <StatsCard title="Total Earnings" value={`$${earnings.toFixed(2)}`} />
        <StatsCard title="Active Placements" value={placements.length} />
        <StatsCard title="Total Impressions" value={stats.reduce((a, s) => a + s.impressions, 0)} />
      </div>
      <EarningsChart data={stats.map((s) => ({ hour: s.hour, earnings: s.publisherEarn }))} />
      <PlacementTable placements={placements} />
    </div>
  );
}
