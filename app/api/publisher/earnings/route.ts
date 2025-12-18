// /api/publisher/earnings.ts
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/database";
import User from "@/lib/database/models/User";
import HourlyStat from "@/lib/database/models/HourlyStats";

export async function GET(req: NextRequest) {
  await connectToDatabase();
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const earnings = await User.findById(userId, { balance: 1 }).lean();
  const stats = await HourlyStat.find({ publisherId: userId }).sort({ hour: 1 }).lean();

  return NextResponse.json({ earnings, stats });
}
