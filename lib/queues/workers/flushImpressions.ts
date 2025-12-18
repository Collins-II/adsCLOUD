import Redis from "ioredis";
import Campaign from "@/lib/database/models/Campaign";
import Site, { SiteDocument } from "@/lib/database/models/Site";
import User from "@/lib/database/models/User";
import HourlyStat from "@/lib/database/models/HourlyStats";
import { connectToDatabase } from "@/lib/database";

const redis = new Redis(process.env.REDIS_URL!);

// ---------------------------------------------
// Constants
// ---------------------------------------------
const LOCK_TTL = 60; // seconds
const IDEMPOTENCY_TTL = 60 * 60 * 24; // 24h

/**
 * Redis aggregation key format:
 * imp:agg:{YYYY-MM-DDTHH}:{campaignId}
 *
 * Optional hash fields:
 * impressions
 * spent
 * publisherEarn
 * device:{desktop|mobile}
 * size:{300x250}
 * placement:{placementId}
 */

export async function flushImpressions(): Promise<number> {
  await connectToDatabase();

  let processed = 0;

  const keys = await redis.keys("imp:agg:*");
  if (!keys.length) return processed;

  for (const key of keys) {
    const lockKey = `${key}:lock`;
    const idempotencyKey = `${key}:done`;

    // ---------------------------------------------
    // Lock (prevents double workers)
    // ---------------------------------------------
    const lock = await redis.set(lockKey, "1", "EX", LOCK_TTL);
    if (!lock) continue;

    try {
      // ---------------------------------------------
      // Idempotency guard
      // ---------------------------------------------
      if (await redis.get(idempotencyKey)) {
        await redis.del(key);
        continue;
      }

      const [, , hour, campaignId] = key.split(":");

      const data = await redis.hgetall(key);
      if (!data || !data.impressions) {
        await redis.del(key);
        continue;
      }

      const impressions = Number(data.impressions || 0);
      const spent = Number(data.spent || 0);
      const publisherEarn = Number(data.publisherEarn || 0);

      if (!impressions || !spent) {
        await redis.del(key);
        continue;
      }

      // ---------------------------------------------
      // Load campaign & site
      // ---------------------------------------------
      const campaign = await Campaign.findById(campaignId);
      if (!campaign) {
        await redis.del(key);
        continue;
      }

      const site = await Site.findById(campaign.siteId).lean<SiteDocument>();
      if (!site) {
        await redis.del(key);
        continue;
      }

      // ---------------------------------------------
      // Breakdown parsing
      // ---------------------------------------------
      const deviceBreakdown: Record<string, number> = {};
      const sizeBreakdown: Record<string, number> = {};
      const placementBreakdown: Record<string, number> = {};

      for (const [field, value] of Object.entries(data)) {
        const count = Number(value);

        if (field.startsWith("device:")) {
          deviceBreakdown[field.replace("device:", "")] = count;
        }

        if (field.startsWith("size:")) {
          sizeBreakdown[field.replace("size:", "")] = count;
        }

        if (field.startsWith("placement:")) {
          placementBreakdown[field.replace("placement:", "")] = count;
        }
      }

      // ---------------------------------------------
      // Atomic DB commit
      // ---------------------------------------------
      await Promise.all([
        // Campaign spend
        Campaign.updateOne(
          { _id: campaignId },
          { $inc: { spent } }
        ),

        // Publisher earnings
        User.updateOne(
          { _id: site.publisherId },
          { $inc: { balance: publisherEarn } }
        ),

        // Hourly analytics
        HourlyStat.updateOne(
          { campaignId, hour },
          {
            $inc: {
              impressions,
              spent,
              publisherEarn,
              ...Object.fromEntries(
                Object.entries(placementBreakdown).map(([pid, v]) => [
                  `placements.${pid}`,
                  v,
                ])
              ),
            },
            $setOnInsert: {
              breakdown: {
                device: deviceBreakdown,
                size: sizeBreakdown,
              },
            },
          },
          { upsert: true }
        ),
      ]);

      // ---------------------------------------------
      // Mark idempotent + cleanup
      // ---------------------------------------------
      await redis.set(idempotencyKey, "1", "EX", IDEMPOTENCY_TTL);
      await redis.del(key);

      processed++;
    } catch (err) {
      console.error("Flush error:", key, err);
    } finally {
      await redis.del(lockKey);
    }
  }

  return processed;
}
