import { Schema, model, models, Document } from "mongoose";

export interface SiteDocument extends Document {
  publisherId: Schema.Types.ObjectId;
  domain: string;
  categories: string[];
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const SiteSchema = new Schema<SiteDocument>({
  publisherId: { type: Schema.Types.ObjectId, ref: "User", index: true, required: true },
  domain: { type: String, required: true, unique: true },
  categories: { type: [String], default: [] },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
}, { timestamps: true });

SiteSchema.index({ publisherId: 1, status: 1 });

export default models.Site || model<SiteDocument>("Site", SiteSchema);
