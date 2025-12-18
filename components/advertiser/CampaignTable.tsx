"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";

/* Mock API fetch */
function useCampaigns() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setData([
        { id: 1, name: "Summer Sale", status: "Active", spend: 500, impressions: 12000, ctr: "1.5%" },
        { id: 2, name: "New Product", status: "Paused", spend: 200, impressions: 5000, ctr: "1.0%" },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  return { data, loading };
}

export function CampaignTable() {
  const { data, loading } = useCampaigns();

  if (loading) return <p>Loading campaigns...</p>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Campaign</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Spend</TableHead>
          <TableHead>Impressions</TableHead>
          <TableHead>CTR</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((c) => (
          <TableRow key={c.id}>
            <TableCell>{c.name}</TableCell>
            <TableCell>{c.status}</TableCell>
            <TableCell>${c.spend}</TableCell>
            <TableCell>{c.impressions}</TableCell>
            <TableCell>{c.ctr}</TableCell>
            <TableCell>
              <Button size="sm">Edit</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
