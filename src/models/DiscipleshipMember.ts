import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { DISCIPLESHIP_STATUSES, type DiscipleshipStatus } from "@/lib/constants";

export { DISCIPLESHIP_STATUSES, type DiscipleshipStatus };

const discipleshipMemberSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    passwordHash: { type: String, required: true },
    status: {
      type: String,
      enum: DISCIPLESHIP_STATUSES,
      default: "pending",
      index: true,
    },
    approvedBy: { type: String, trim: true, default: "" },
    approvedAt: { type: Date, default: null },
    rejectedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

discipleshipMemberSchema.index({ status: 1, createdAt: -1 });

export type DiscipleshipMemberDocument = InferSchemaType<
  typeof discipleshipMemberSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const DiscipleshipMember: Model<DiscipleshipMemberDocument> =
  (mongoose.models.DiscipleshipMember as Model<DiscipleshipMemberDocument>) ||
  mongoose.model<DiscipleshipMemberDocument>(
    "DiscipleshipMember",
    discipleshipMemberSchema
  );

