import { NextRequest, NextResponse } from "next/server";
import Click from "@/lib/database/models/Click";
import Ad, { AdDocument } from "@/lib/database/models/Ad";
import Campaign, { CampaignDocument } from "@/lib/database/models/Campaign";
import Placement, { PlacementDocument } from "@/lib/database/models/Placement";
import Site, { SiteDocument } from "@/lib/database/models/Site";
import User, { UserDocument } from "@/lib/database/models/User";
import { connectToDatabase } from "@/lib/database";

const PLATFORM_FEE = Number(process.env.PLATFORM_FEE || 0.3);
const CLICK_COOLDOWN_MS = 30_000; // 30 seconds per IP per ad

export async function GET(req: NextRequest) {
  await connectToDatabase();

  const { searchParams } = new URL(req.url);
  const adId = searchParams.get("adId");
  const placementId = searchParams.get("placementId");

  if (!adId || !placementId) {
    return NextResponse.redirect(process.env.BASE_URL || "/");
  }

  // Extract IP from headers (NextRequest has no direct IP)
  const xForwardedFor = req.headers.get("x-forwarded-for");
  const ip = xForwardedFor ? xForwardedFor.split(",")[0].trim() : "unknown";

  // 1️⃣ Fraud check: recent clicks
  const recentClick = await Click.findOne({
    adId,
    ip,
    createdAt: { $gte: new Date(Date.now() - CLICK_COOLDOWN_MS) },
  }).lean();

  if (recentClick) {
    return NextResponse.redirect(process.env.BASE_URL || "/");
  }

  // 2️⃣ Load ad (lean object)
  const ad = await Ad.findById(adId).lean<AdDocument>();
  if (!ad || !ad.campaignId) return NextResponse.redirect(process.env.BASE_URL || "/");

  // Load campaign (full document for atomic updates)
  const campaign = await Campaign.findById(ad.campaignId) as CampaignDocument | null;
  if (!campaign || campaign.status !== "active") {
    return NextResponse.redirect(ad.destinationUrl as string);
  }

  // Only CPC campaigns
  if (campaign.bidType !== "cpc") {
    return NextResponse.redirect(ad.destinationUrl as string);
  }

  // Budget check
  if ((campaign.spent || 0) + campaign.bidAmount > campaign.budget) {
    return NextResponse.redirect(ad.destinationUrl as string);
  }

  // 3️⃣ Resolve publisher
  const placement = await Placement.findById(placementId).lean<PlacementDocument>();
  if (!placement || !placement.siteId) return NextResponse.redirect(ad.destinationUrl as string);

  const site = await Site.findById(placement.siteId).lean<SiteDocument>();
  if (!site || !site.publisherId) return NextResponse.redirect(ad.destinationUrl as string);

  const publisher = await User.findById(site.publisherId) as UserDocument | null;
  if (!publisher) return NextResponse.redirect(ad.destinationUrl as string);

  // 4️⃣ Calculate earnings
  const cost = campaign.bidAmount;
  const publisherEarn = cost * (1 - PLATFORM_FEE);

  // 5️⃣ Atomic updates
  await Promise.all([
    Click.create({ adId, placementId, ip, cost }),
    Campaign.updateOne({ _id: campaign._id }, { $inc: { spent: cost } }),
    User.updateOne({ _id: publisher._id }, { $inc: { balance: publisherEarn } }),
  ]);

  // 6️⃣ Redirect user to advertiser destination
  return NextResponse.redirect(ad.destinationUrl as string);
}
