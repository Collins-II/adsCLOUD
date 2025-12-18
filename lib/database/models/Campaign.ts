import { Schema, model, models, Document } from "mongoose";

export interface CampaignDocument extends Document {
  advertiserId: Schema.Types.ObjectId;
  name?: string;
  budget: number;
  dailyLimit?: number;
  spent: number;
  bidType: "cpc" | "cpm";
  bidAmount: number;
  targeting: {
    countries: string[];
    devices: string[];
    categories: string[];
  };
  status: "active" | "paused";
  createdAt: Date;
  updatedAt: Date;
}

const CampaignSchema = new Schema<CampaignDocument>({
  advertiserId: { type: Schema.Types.ObjectId, ref: "User", index: true, required: true },
  name: { type: String },
  budget: { type: Number, required: true },
  dailyLimit: { type: Number },
  spent: { type: Number, default: 0 },
  bidType: { type: String, enum: ["cpc", "cpm"], index: true, required: true },
  bidAmount: { type: Number, required: true, index: true },
  targeting: {
    countries: { type: [String], default: [] },
    devices: { type: [String], default: [] },
    categories: { type: [String], default: [] },
  },
  status: { type: String, enum: ["active", "paused"], index: true, default: "active" },
}, { timestamps: true });

CampaignSchema.index({ status: 1, bidAmount: -1 });

export default models.Campaign || model<CampaignDocument>("Campaign", CampaignSchema);
