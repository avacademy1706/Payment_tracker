import { Schema, model, Types, type Model, type HydratedDocument } from "mongoose";

export const AD_PLATFORMS = ["Google Ads", "Meta Ads", "Other"] as const;
export type AdPlatform = (typeof AD_PLATFORMS)[number];

/** Whose money went to the ad platform: ours, or the client's own card/UPI. */
export const AD_SPEND_PAYERS = ["Plexus", "Client"] as const;
export type AdSpendPayer = (typeof AD_SPEND_PAYERS)[number];

/**
 * Money paid to an ad platform for a client's campaigns. Normally we pay it
 * (paidBy "Plexus") out of the ad budget the client gave us; some clients pay
 * the platform themselves (paidBy "Client"), which we record for reference but
 * never count as our own spend. Either way it is not a client payment — it
 * must not affect what the client has been billed or has paid.
 */
export interface AdSpendAttrs {
  client: Types.ObjectId;
  amount: number;
  spentOn: Date;
  platform: AdPlatform;
  paidBy: AdSpendPayer;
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
    paidBy: { type: String, enum: AD_SPEND_PAYERS, default: "Plexus" },
    reference: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const AdSpend = model<AdSpendAttrs, Model<AdSpendAttrs>>("AdSpend", adSpendSchema, "adspends");
