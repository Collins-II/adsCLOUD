import { NextRequest, NextResponse } from "next/server";
import Ad, { AdDocument } from "@/lib/database/models/Ad";
import Placement, { PlacementDocument } from "@/lib/database/models/Placement";
import Campaign, { CampaignDocument } from "@/lib/database/models/Campaign";
import { connectToDatabase } from "@/lib/database";
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const IMPRESSION_DEDUPE_SECONDS = 30;
const VIEWABILITY_THRESHOLD_MS = 1_000;
const PLATFORM_FEE = Number(process.env.PLATFORM_FEE || 0.3);

/* ---------------------------------------------------------
   Bot heuristics (cheap, fast)
--------------------------------------------------------- */
function isBot(ua?: string | null) {
  if (!ua) return true;
  const s = ua.toLowerCase();
  return ["bot", "crawler", "spider", "headless", "curl", "wget"].some(v =>
    s.includes(v)
  );
}

/* ---------------------------------------------------------
   Normalize device
--------------------------------------------------------- */
function normalizeDevice(device?: string): "mobile" | "desktop" | null {
  if (!device) return null;
  if (device === "mobile" || device === "desktop") return device;
  return null;
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const {
      adId,
      placementId,
      size,
      device,
      viewableMs,
      pixelsInView,
    } = await req.json();

    if (!adId || !placementId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    /* ---------------------------------------------------------
       IP + UA
    --------------------------------------------------------- */
    const xff = req.headers.get("x-forwarded-for");
    const ip = xff ? xff.split(",")[0].trim() : "unknown";
    const userAgent = req.headers.get("user-agent");

    if (isBot(userAgent)) {
      return NextResponse.json({ ok: true });
    }

    /* ---------------------------------------------------------
       Viewability (MRC standard)
    --------------------------------------------------------- */
    const isViewable =
      Number(viewableMs) >= VIEWABILITY_THRESHOLD_MS &&
      Number(pixelsInView) >= 50;

    if (!isViewable) {
      return NextResponse.json({ ok: true });
    }

    /* ---------------------------------------------------------
       Dedupe (refresh / scroll safe)
    --------------------------------------------------------- */
    const dedupeKey = `imp:dedupe:${ip}:${adId}:${placementId}`;
    const deduped = await redis.get(dedupeKey);

    if (deduped) {
      return NextResponse.json({ ok: true });
    }

    await redis.set(dedupeKey, "1", "EX", IMPRESSION_DEDUPE_SECONDS);

    /* ---------------------------------------------------------
       Load entities (lean, read-only)
    --------------------------------------------------------- */
    const ad = await Ad.findById(adId).lean<AdDocument>();
    if (!ad || !ad.campaignId) return NextResponse.json({ ok: true });

    const placement = await Placement.findById(placementId).lean<PlacementDocument>();
    if (!placement) return NextResponse.json({ ok: true });

    const campaign = await Campaign.findById(ad.campaignId).lean<CampaignDocument>();
    if (!campaign || campaign.status !== "active") {
      return NextResponse.json({ ok: true });
    }

    /* ---------------------------------------------------------
       Placement compatibility checks
    --------------------------------------------------------- */
    if (placement.adTypes?.length && !placement.adTypes.includes(ad.type)) {
      return NextResponse.json({ ok: true });
    }

    if (size && placement.sizes?.length && !placement.sizes.includes(size)) {
      return NextResponse.json({ ok: true });
    }

    const normalizedDevice = normalizeDevice(device);
    if (
      normalizedDevice &&
      placement.devices?.length &&
      !placement.devices.includes(normalizedDevice)
    ) {
      return NextResponse.json({ ok: true });
    }

    /* ---------------------------------------------------------
       CPM Billing
    --------------------------------------------------------- */
    if (campaign.bidType === "cpm") {
      const cost = campaign.bidAmount / 1000;
      const publisherEarn = cost * (1 - PLATFORM_FEE);

      if ((campaign.spent || 0) + cost > campaign.budget) {
        return NextResponse.json({ ok: true });
      }

      /* ---------------------------------------------------------
         Hourly Redis aggregation (HOT PATH)
      --------------------------------------------------------- */
      const hour = new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
      const aggKey = `imp:agg:${hour}:${campaign._id}`;

      await redis.hincrbyfloat(aggKey, "spent", cost);
      await redis.hincrbyfloat(aggKey, "publisherEarn", publisherEarn);
      await redis.hincrby(aggKey, "impressions", 1);

      // Optional breakdowns (cheap)
      if (normalizedDevice) {
        await redis.hincrby(aggKey, `device:${normalizedDevice}`, 1);
      }
      if (size) {
        await redis.hincrby(aggKey, `size:${size}`, 1);
      }

      await redis.expire(aggKey, 60 * 60 * 48);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Impression route error:", err);
    return NextResponse.json({ ok: false });
  }
}
