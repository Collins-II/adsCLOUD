import { Schema, model, models, Types } from "mongoose";

const PlacementHourlyStatSchema = new Schema(
  {
    placementId: { type: Types.ObjectId, ref: "Placement", index: true },
    campaignId: { type: Types.ObjectId, ref: "Campaign", index: true },
    hour: { type: String, index: true },

    impressions: { type: Number, default: 0 },
    spent: { type: Number, default: 0 },
  },
  { timestamps: true }
);

PlacementHourlyStatSchema.index(
  { placementId: 1, campaignId: 1, hour: 1 },
  { unique: true }
);

export default models.PlacementHourlyStat ||
  model("PlacementHourlyStat", PlacementHourlyStatSchema);
