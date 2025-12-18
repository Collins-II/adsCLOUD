// /api/publisher/placements.ts
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/database";
import Placement from "@/lib/database/models/Placement";
import HourlyStat from "@/lib/database/models/HourlyStats";

export async function GET(req: NextRequest) {
  await connectToDatabase();
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const placements = await Placement.find({ siteId: userId }).lean();
  const stats = await HourlyStat.aggregate([
    { $match: { publisherId: userId } },
    { $group: { _id: "$placementId", impressions: { $sum: "$impressions" }, revenue: { $sum: "$publisherEarn" } } }
  ]);

  return NextResponse.json({ placements, stats });
}
