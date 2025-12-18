import { Schema, model, models, Document } from "mongoose";

export interface ImpressionDocument extends Document {
  adId: Schema.Types.ObjectId;
  placementId: Schema.Types.ObjectId;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ImpressionSchema = new Schema<ImpressionDocument>({
  adId: { type: Schema.Types.ObjectId, ref: "Ad", index: true, required: true },
  placementId: { type: Schema.Types.ObjectId, ref: "Placement", index: true, required: true },
  ip: { type: String, index: true },
  userAgent: { type: String },
}, { timestamps: true });

ImpressionSchema.index({ adId: 1, createdAt: -1 });

export default models.Impression || model<ImpressionDocument>("Impression", ImpressionSchema);
