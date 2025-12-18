import { NextRequest, NextResponse } from "next/server";
import { registerImpressionFlushScheduler } from "@/lib/queues/schedulers/impressionFlushScheduler";

let initialized = false;

export async function GET(req: NextRequest) {
  // 🔐 PROTECT THIS ENDPOINT
  if (req.headers.get("x-admin-secret") !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // 🧠 Prevent duplicate scheduler registration
  if (!initialized) {
    await registerImpressionFlushScheduler();
    initialized = true;
  }

  return NextResponse.json({ ok: true });
}
