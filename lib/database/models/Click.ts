import { Schema, model, models, Document } from "mongoose";

export interface ClickDocument extends Document {
  adId: Schema.Types.ObjectId;
  placementId: Schema.Types.ObjectId;
  ip: string;
  cost?: number;
  createdAt: Date;
  updatedAt: Date;
}

const ClickSchema = new Schema<ClickDocument>({
  adId: { type: Schema.Types.ObjectId, ref: "Ad", index: true, required: true },
  placementId: { type: Schema.Types.ObjectId, ref: "Placement", index: true, required: true },
  ip: { type: String, index: true, required: true },
  cost: { type: Number, default: 0 },
}, { timestamps: true });

ClickSchema.index({ ip: 1, adId: 1, createdAt: -1 });

export default models.Click || model<ClickDocument>("Click", ClickSchema);
