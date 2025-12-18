import { Schema, model, models, Document } from "mongoose";

export interface PlacementDocument extends Document {
  siteId: Schema.Types.ObjectId;
  name?: string;
  size?: string;
  sizes?: string[],
  devices?: string[],
  adTypes: string[];
  status: "active" | "paused" | string;
  createdAt: Date;
  updatedAt: Date;
}

const PlacementSchema = new Schema<PlacementDocument>({
  siteId: { type: Schema.Types.ObjectId, ref: "Site", index: true, required: true },
  name: { type: String },
  size: { type: String },
  adTypes: { type: [String], default: [] },
  status: { type: String, default: "active", index: true },
}, { timestamps: true });

PlacementSchema.index({ siteId: 1, status: 1 });

export default models.Placement || model<PlacementDocument>("Placement", PlacementSchema);
