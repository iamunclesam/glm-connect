import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const announcementSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, maxlength: 400 },
    badge: { type: String, trim: true, maxlength: 40, default: "Announcement" },
    isActive: { type: Boolean, default: true, index: true },
    priority: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

export type AnnouncementDocument = InferSchemaType<typeof announcementSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Announcement: Model<AnnouncementDocument> =
  (mongoose.models.Announcement as Model<AnnouncementDocument>) ||
  mongoose.model<AnnouncementDocument>("Announcement", announcementSchema);

