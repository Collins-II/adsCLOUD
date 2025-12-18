"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AdvertiserSidebar } from "@/components/advertiser/Sidebar";
import { AdvertiserNavbar } from "@/components/advertiser/Navbar";
import { KPICard } from "@/components/advertiser/KPICard";
import { CampaignTable } from "@/components/advertiser/CampaignTable";
import { AnalyticsChart } from "@/components/advertiser/AnalyticsChart";
import { motion } from "framer-motion";

/* Mock data for now */
const mockKpis = [
  { label: "Total Campaigns", value: 12 },
  { label: "Active Campaigns", value: 8 },
  { label: "Spent", value: "$4,520" },
  { label: "Remaining Budget", value: "$1,480" },
];

export default function AdvertiserDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="flex h-screen bg-muted">
      {/* Sidebar */}
      <AdvertiserSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <AdvertiserNavbar />

        {/* Main Content */}
        <div className="p-6 overflow-auto flex-1 space-y-6">
          <h1 className="text-2xl font-bold">Advertiser Dashboard</h1>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {mockKpis.map((kpi) => (
              <KPICard key={kpi.label} label={kpi.label} value={kpi.value} />
            ))}
          </div>

          {/* Tabs for Campaigns / Analytics */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <p>Quick overview of campaigns, spend, and performance</p>
              <CampaignTable />
            </TabsContent>

            <TabsContent value="campaigns">
              <CampaignTable />
            </TabsContent>

            <TabsContent value="analytics">
              <AnalyticsChart />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
