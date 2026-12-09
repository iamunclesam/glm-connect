import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const serviceTimeSchema = new Schema(
  {
    day: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const ministrySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    schedule: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const galleryItemSchema = new Schema(
  {
    src: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const churchSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    ministryName: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, trim: true },
    welcomeHeadline: { type: String, required: true, trim: true },
    welcomeMessage: { type: String, required: true, trim: true },
    introSummary: { type: String, required: true, trim: true },
    aboutText: { type: String, required: true, trim: true },
    visionStatement: { type: String, required: true, trim: true },
    missionStatement: { type: String, required: true, trim: true },
    pastorName: { type: String, required: true, trim: true },
    pastorTitle: { type: String, required: true, trim: true },
    pastorBio: { type: String, required: true, trim: true },
    pastorPhotoUrl: { type: String, trim: true, default: "/images/pastor-portrait.jpg" },
    addressLine: { type: String, required: true, trim: true },
    directionsNote: { type: String, trim: true, default: "" },
    mapsUrl: { type: String, trim: true, default: "" },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
    socialLinks: {
      instagram: { type: String, trim: true, default: "" },
      facebook: { type: String, trim: true, default: "" },
      youtube: { type: String, trim: true, default: "" },
    },
    serviceTimes: { type: [serviceTimeSchema], default: [] },
    ministries: { type: [ministrySchema], default: [] },
    gallery: { type: [galleryItemSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

export type ChurchSettingsDocument = InferSchemaType<typeof churchSettingsSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ChurchSettings: Model<ChurchSettingsDocument> =
  (mongoose.models.ChurchSettings as Model<ChurchSettingsDocument>) ||
  mongoose.model<ChurchSettingsDocument>("ChurchSettings", churchSettingsSchema);

