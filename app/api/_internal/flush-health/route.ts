import { NextResponse } from "next/server";
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL!);

export async function GET() {
  const now = Date.now();
  const lastSuccess = Number(
    await redis.get("metrics:flush:last_success")
  );

  if (!lastSuccess || now - lastSuccess > 15 * 60 * 1000) {
    return NextResponse.json(
      { status: "CRITICAL", reason: "No flush in 15 minutes" },
      { status: 500 }
    );
  }

  return NextResponse.json({ status: "OK" });
}
