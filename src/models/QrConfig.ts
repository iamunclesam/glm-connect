import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const qrConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    token: { type: String, required: true },
    targetUrl: { type: String, required: true },
    version: { type: Number, required: true, default: 1 },
    generatedBy: { type: String, trim: true, default: "Administrator" },
    generatedAt: { type: Date, required: true, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export type QrConfigDocument = InferSchemaType<typeof qrConfigSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const QrConfig: Model<QrConfigDocument> =
  (mongoose.models.QrConfig as Model<QrConfigDocument>) ||
  mongoose.model<QrConfigDocument>("QrConfig", qrConfigSchema);

