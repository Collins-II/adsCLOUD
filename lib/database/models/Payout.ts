import { Schema, model, models, Document } from "mongoose";

export interface PayoutDocument extends Document {
  publisherId: Schema.Types.ObjectId;
  amount: number;
  method: string;
  status: "pending" | "paid" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

const PayoutSchema = new Schema<PayoutDocument>({
  publisherId: { type: Schema.Types.ObjectId, ref: "User", index: true, required: true },
  amount: { type: Number, required: true },
  method: { type: String, required: true },
  status: { type: String, enum: ["pending", "paid", "failed"], index: true, default: "pending" },
}, { timestamps: true });

PayoutSchema.index({ publisherId: 1, status: 1 });

export default models.Payout || model<PayoutDocument>("Payout", PayoutSchema);
