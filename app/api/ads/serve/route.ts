import { NextRequest, NextResponse } from "next/server";
import { serveAdWeighted } from "@/services/adService";
import Impression from "@/lib/database/models/Impression";
import { connectToDatabase } from "@/lib/database";
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

// Frequency capping settings
const FREQUENCY_CAP_COUNT = 3;         // max impressions per user per placement
const FREQUENCY_CAP_WINDOW = 60 * 60;  // 1 hour in seconds
const CACHE_TTL = 30;                  // seconds for ad cache

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const placementId = searchParams.get("placementId");
    const size = searchParams.get("size") || undefined; // e.g., "300x250"
    const deviceParam = searchParams.get("device");

    if (!placementId) {
      return NextResponse.json({ error: "Missing placementId" }, { status: 400 });
    }

    // Device detection (trust client fallback)
    const device: "mobile" | "desktop" =
      deviceParam === "mobile" || deviceParam === "desktop"
        ? deviceParam
        : req.headers.get("user-agent")?.includes("Mobile")
        ? "mobile"
        : "desktop";

    // Country detection
    const country =
      req.headers.get("x-country") ||
      req.headers.get("x-vercel-ip-country") ||
      undefined;

    // IP detection
    const xForwardedFor = req.headers.get("x-forwarded-for");
    const ip = xForwardedFor ? xForwardedFor.split(",")[0].trim() : "unknown";

    // -------------------------------
    // Auto-refresh safe frequency capping
    // -------------------------------
    const freqKey = `freq:${ip}:${placementId}`;
    const impressionCount = await redis.get(freqKey);
    if (impressionCount && parseInt(impressionCount) >= FREQUENCY_CAP_COUNT) {
      return NextResponse.json({ ad: null });
    }

    // -------------------------------
    // Slot-based caching to reduce DB load
    // -------------------------------
    const cacheKey = `ad:${placementId}:${size}:${device}:${country}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      const ad = JSON.parse(cached);

      // Increment frequency cap safely
      await redis.incr(freqKey);
      await redis.expire(freqKey, FREQUENCY_CAP_WINDOW);

      // Log impression asynchronously
      Impression.create({
        adId: ad.id,
        placementId,
        size,
        device,
        country,
        ip,
        userAgent: req.headers.get("user-agent"),
      }).catch(() => {});

      return NextResponse.json({ ad });
    }

    // -------------------------------
    // Serve ad using weighted random auction
    // -------------------------------
    const ad = await serveAdWeighted({ placementId, country, device, size });
    if (!ad) {
      return NextResponse.json({ ad: null });
    }

    // -------------------------------
    // Cache the ad payload for short duration
    // -------------------------------
    const adPayload = {
      id: ad.adId,
      type: ad.creative.type,
      title: ad.creative.title,
      imageUrl: ad.creative.imageUrl,
      clickUrl: `${process.env.BASE_URL}/api/ads/click?adId=${ad.adId}&placementId=${placementId}`,
    };
    await redis.set(cacheKey, JSON.stringify(adPayload), "EX", CACHE_TTL);

    // -------------------------------
    // Increment frequency cap counter
    // -------------------------------
    await redis.incr(freqKey);
    await redis.expire(freqKey, FREQUENCY_CAP_WINDOW);

    // Log impression asynchronously
    Impression.create({
      adId: ad.adId,
      placementId,
      size,
      device,
      country,
      ip,
      userAgent: req.headers.get("user-agent"),
    }).catch(() => {});

    // -------------------------------
    // Return ad payload
    // -------------------------------
    return NextResponse.json({ ad: adPayload });
  } catch (error) {
    console.error("Ad serve error:", error);
    return NextResponse.json({ ad: null });
  }
}
