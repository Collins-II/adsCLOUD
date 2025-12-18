import { Schema, model, models, Types } from "mongoose";

const HourlyStatSchema = new Schema(
  {
    campaignId: { type: Types.ObjectId, ref: "Campaign", index: true },
    hour: { type: String, index: true }, // YYYY-MM-DDTHH

    impressions: { type: Number, default: 0 },
    spent: { type: Number, default: 0 },
    publisherEarn: { type: Number, default: 0 },

    breakdown: {
      device: { type: Map, of: Number },
      size: { type: Map, of: Number },
    },
  },
  { timestamps: true }
);

HourlyStatSchema.index({ campaignId: 1, hour: 1 }, { unique: true });

export default models.HourlyStat || model("HourlyStat", HourlyStatSchema);
