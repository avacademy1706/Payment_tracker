import { Schema, model, Types, type Model, type HydratedDocument } from "mongoose";

export const AD_PLATFORMS = ["Google Ads", "Meta Ads", "Other"] as const;
export type AdPlatform = (typeof AD_PLATFORMS)[number];

/**
 * Money we paid to an ad platform on a client's behalf, out of the ad budget
 * that client gave us. This is an outgoing expense, never a client payment —
 * it must not affect what the client has been billed or has paid.
 */
export interface AdSpendAttrs {
  client: Types.ObjectId;
  amount: number;
  spentOn: Date;
  platform: AdPlatform;
  reference?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AdSpendDocument = HydratedDocument<AdSpendAttrs>;

const adSpendSchema = new Schema<AdSpendAttrs, Model<AdSpendAttrs>>(
  {
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    spentOn: { type: Date, required: true, index: true },
    platform: { type: String, enum: AD_PLATFORMS, required: true },
    reference: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const AdSpend = model<AdSpendAttrs, Model<AdSpendAttrs>>("AdSpend", adSpendSchema, "adspends");
