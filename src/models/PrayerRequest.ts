import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { PRAYER_STATUSES, type PrayerStatus } from "@/lib/constants";

export { PRAYER_STATUSES, type PrayerStatus };

const prayerRequestSchema = new Schema(
  {
    name: { type: String, trim: true, maxlength: 120, default: "Anonymous" },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
    requestText: { type: String, required: true, trim: true, maxlength: 1500 },
    isConfidential: { type: Boolean, default: true },
    status: {
      type: String,
      enum: PRAYER_STATUSES,
      default: "New",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

prayerRequestSchema.index({ createdAt: -1 });

export type PrayerRequestDocument = InferSchemaType<typeof prayerRequestSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PrayerRequest: Model<PrayerRequestDocument> =
  (mongoose.models.PrayerRequest as Model<PrayerRequestDocument>) ||
  mongoose.model<PrayerRequestDocument>("PrayerRequest", prayerRequestSchema);
