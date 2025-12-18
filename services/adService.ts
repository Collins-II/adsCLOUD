import Campaign, { CampaignDocument } from "@/lib/database/models/Campaign";
import Ad, { AdDocument } from "@/lib/database/models/Ad";
import Placement, { PlacementDocument } from "@/lib/database/models/Placement";
import Site, { SiteDocument } from "@/lib/database/models/Site";

interface ServeAdWeightedParams {
  placementId: string;
  country?: string;
  device?: "mobile" | "desktop";
  size?: string;
  exclude?: string[];          // Campaign IDs already shown on other slots
  slotPriority?: number;       // Higher number = higher priority
}

interface ServeAdResult {
  adId: string;
  campaignId: string;
  bidType: string;
  bidAmount: number;
  creative: {
    type: string;
    title: string;
    imageUrl?: string;
    destinationUrl: string;
  };
}

// Weighted random helper
function pickWeightedRandom<T extends { weight: number }>(items: T[]): T | null {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight === 0) return null;

  let r = Math.random() * totalWeight;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return null;
}

export async function serveAdWeighted({
  placementId,
  country,
  device,
  size,
  exclude = [],
  slotPriority = 1,
}: ServeAdWeightedParams): Promise<ServeAdResult | null> {

  // 1️⃣ Validate placement
  const placement = await Placement.findOne({ _id: placementId, status: "active" }).lean<PlacementDocument>();
  if (!placement) return null;

  // 2️⃣ Validate site
  const site = await Site.findOne({ _id: placement.siteId, status: "approved" }).lean<SiteDocument>();
  if (!site) return null;

  // 3️⃣ Find active campaigns matching targeting
  const campaigns = await Campaign.find({
    status: "active",
    $expr: { $lt: ["$spent", "$budget"] },
    _id: { $nin: exclude },
    $and: [
      { $or: [{ "targeting.countries": { $size: 0 } }, { "targeting.countries": country || "" }] },
      { $or: [{ "targeting.devices": { $size: 0 } }, { "targeting.devices": device || "" }] },
      { $or: [{ "targeting.categories": { $size: 0 } }, { "targeting.categories": { $in: site.categories || [] } }] },
    ],
  }).lean<CampaignDocument[]>();

  if (!campaigns.length) return null;

  // 4️⃣ Filter ads matching placement types and size
  type CandidateAd = {
    _id: string;
    type: string;
    title?: string;
    imageUrl?: string;
    destinationUrl: string;
    campaign: {
      _id: string;
      bidAmount: number;
      bidType: string;
    };
  };
  const candidateAds: CandidateAd[] = [];

  for (const campaign of campaigns) {
    const ads = await Ad.find({
      campaignId: campaign._id,
      status: "active",
      type: { $in: placement.adTypes || [] },
      ...(size ? { sizes: size } : {}),
    }).lean<AdDocument[]>();

    ads.forEach((ad) => {
      candidateAds.push({
        _id: ad._id.toString(),
        type: ad.type,
        title: ad.title,
        imageUrl: ad.imageUrl,
        destinationUrl: ad.destinationUrl!,
        campaign: {
          _id: campaign._id.toString(),
          bidAmount: campaign.bidAmount,
          bidType: campaign.bidType,
        },
      });
    });
  }

  if (!candidateAds.length) return null;

  // 5️⃣ Weighted random auction factoring slot priority
  const weightedCandidates = candidateAds.map((ad) => ({
    ...ad,
    weight: ad.campaign.bidAmount * slotPriority,
  }));

  const winningAd = pickWeightedRandom(weightedCandidates);
  if (!winningAd) return null;

  // 6️⃣ Return sanitized ad payload
  return {
    adId: winningAd._id,
    campaignId: winningAd.campaign._id,
    bidType: winningAd.campaign.bidType,
    bidAmount: winningAd.campaign.bidAmount,
    creative: {
      type: winningAd.type,
      title: winningAd.title as string,
      imageUrl: winningAd.imageUrl,
      destinationUrl: winningAd.destinationUrl,
    },
  };
}
