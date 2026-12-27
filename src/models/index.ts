import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const goalSchema = new Schema(
  {
    owner: { type: String, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    target: { type: Number, required: true, min: 1 },
    current: { type: Number, default: 0, min: 0 },
    unit: { type: String, default: "" },
    deadline: { type: Date, default: null },
    history: [{ _id: false, value: Number, at: Date }],
  },
  { timestamps: true },
);

/** A free-form piece of personal information: a note, a document reference, an asset... */
const entrySchema = new Schema(
  {
    owner: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    details: { type: String, default: "" },
    /** Section-specific values such as phone or serial number (see lib/sections.ts). */
    fields: { type: Map, of: String, default: {} },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);
entrySchema.index({ owner: 1, createdAt: -1 });
entrySchema.index({ owner: 1, expiresAt: 1 });

/** What changed and when. Feeds the weekly chart and the recent activity list. */
const activitySchema = new Schema({
  owner: { type: String, required: true },
  type: { type: String, enum: ["goal", "progress", "record"], required: true },
  title: { type: String, required: true },
  detail: { type: String, default: "" },
  at: { type: Date, default: Date.now },
});
activitySchema.index({ owner: 1, at: -1 });

/** The user's Drive connection. The refresh token is stored encrypted. */
const driveAccountSchema = new Schema(
  {
    owner: { type: String, required: true, unique: true },
    refreshToken: String,
    folderId: String,
    /** Bumped by every change made through Omnia; part of the listing cache key. */
    listingVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/** A place the user has worked. Items and sub-items live inside the company document. */
const subItemSchema = new Schema({ title: { type: String, required: true }, details: { type: String, default: "" } });
const itemSchema = new Schema({
  // Which tab it belongs to, and that tab's own values (see lib/work-sections.ts).
  kind: { type: String, default: "other" },
  fields: { type: Map, of: String, default: {} },
  title: { type: String, required: true },
  details: { type: String, default: "" },
  subItems: [subItemSchema],
});
/** One position held at a company. It lasts until the next role starts, or until the user left. */
const roleSchema = new Schema({ title: { type: String, required: true }, from: { type: String, default: "" }, details: { type: String, default: "" } });
const companySchema = new Schema(
  {
    owner: { type: String, required: true, index: true },
    name: { type: String, required: true },
    /** Older single role; moved into `roles` when first read. */
    role: { type: String, default: "" },
    roles: [roleSchema],
    location: { type: String, default: "" },
    // "YYYY-MM-DD", or "" when unknown. An empty endDate means still working there.
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    details: { type: String, default: "" },
    items: [itemSchema],
  },
  { timestamps: true },
);

function model<T extends Schema>(name: string, schema: T): Model<InferSchemaType<T>> {
  // A model cached from before a code change would ignore newly added fields.
  if (process.env.NODE_ENV !== "production" && mongoose.models[name]) mongoose.deleteModel(name);
  return (mongoose.models[name] as Model<InferSchemaType<T>>) ?? mongoose.model(name, schema);
}

export const Goal = model("Goal", goalSchema);
export const Entry = model("Entry", entrySchema);
export const Activity = model("Activity", activitySchema);
export const Company = model("Company", companySchema);
export const DriveAccount = model("DriveAccount", driveAccountSchema);
