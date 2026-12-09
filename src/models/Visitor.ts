import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { FOLLOW_UP_STATUSES, type FollowUpStatus } from "@/lib/constants";

export { FOLLOW_UP_STATUSES, type FollowUpStatus };

const visitorSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    normalizedPhone: { type: String, required: true, unique: true, index: true },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
    normalizedEmail: { type: String, trim: true, lowercase: true, index: true, default: "" },
    residentialArea: { type: String, trim: true, maxlength: 160, default: "" },
    occupationType: {
      type: String,
      enum: ["", "Student", "Occupation"],
      default: "",
    },
    occupationDetail: { type: String, trim: true, maxlength: 160, default: "" },
    isFirstTime: { type: Boolean, required: true, default: true },
    heardAboutUs: { type: String, trim: true, maxlength: 120, default: "" },
    consentGiven: { type: Boolean, required: true },
    consentAt: { type: Date, required: true, default: Date.now },
    followUpStatus: {
      type: String,
      enum: FOLLOW_UP_STATUSES,
      default: "New",
      index: true,
    },
    contactedAt: { type: Date, default: null },
    connectedAt: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
    visitCount: { type: Number, default: 1, min: 1 },
    lastVisitedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

visitorSchema.index({ createdAt: -1 });
visitorSchema.index({ lastVisitedAt: -1 });
visitorSchema.index({ followUpStatus: 1, createdAt: -1 });
visitorSchema.index({ isFirstTime: 1, createdAt: -1 });

export type VisitorDocument = InferSchemaType<typeof visitorSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Visitor: Model<VisitorDocument> =
  (mongoose.models.Visitor as Model<VisitorDocument>) ||
  mongoose.model<VisitorDocument>("Visitor", visitorSchema);
