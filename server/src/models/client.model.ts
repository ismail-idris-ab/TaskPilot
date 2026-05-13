import { model, Schema, Types, type InferSchemaType } from "mongoose";

const clientSchema = new Schema(
  {
    workspace: {
      type: Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    company: {
      type: String,
      trim: true,
      maxlength: 160,
      default: ""
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 180
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 60,
      default: ""
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },
    createdBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

clientSchema.index({ workspace: 1, email: 1 }, { unique: true });

export type ClientDocument = InferSchemaType<typeof clientSchema>;

export const Client = model("Client", clientSchema);
