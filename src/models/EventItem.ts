import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const eventItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    category: { type: String, trim: true, maxlength: 60, default: "Programme" },
    dateLabel: { type: String, required: true, trim: true, maxlength: 80 },
    timeLabel: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

export type EventItemDocument = InferSchemaType<typeof eventItemSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const EventItem: Model<EventItemDocument> =
  (mongoose.models.EventItem as Model<EventItemDocument>) ||
  mongoose.model<EventItemDocument>("EventItem", eventItemSchema);

