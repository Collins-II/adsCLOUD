import { Schema, model, models, Document } from "mongoose";

export interface UserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "advertiser" | "publisher";
  status: "pending" | "active" | "suspended";
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "advertiser", "publisher"], required: true, index: true },
  status: { type: String, enum: ["pending", "active", "suspended"], default: "pending", index: true },
  balance: { type: Number, default: 0 },
}, { timestamps: true });

export default models.User || model<UserDocument>("User", UserSchema);
