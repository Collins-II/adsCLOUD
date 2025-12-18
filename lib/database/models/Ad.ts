import { Schema, model, models, Document } from "mongoose";

export interface AdDocument extends Document {
  campaignId: Schema.Types.ObjectId;
  type: "banner" | "text" | "native";
  title?: string;
  imageUrl?: string;
  destinationUrl?: string;
  status: "active" | "paused" | string;
  createdAt: Date;
  updatedAt: Date;
}

const AdSchema = new Schema<AdDocument>({
  campaignId: { type: Schema.Types.ObjectId, ref: "Campaign", index: true, required: true },
  type: { type: String, enum: ["banner", "text", "native"], index: true, required: true },
  title: { type: String },
  imageUrl: { type: String },
  destinationUrl: { type: String },
  status: { type: String, default: "active", index: true },
}, { timestamps: true });

AdSchema.index({ campaignId: 1, status: 1 });

export default models.Ad || model<AdDocument>("Ad", AdSchema);
