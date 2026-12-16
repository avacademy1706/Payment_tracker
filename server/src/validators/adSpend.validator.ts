import { z } from "zod";
import { AD_PLATFORMS, AD_SPEND_PAYERS } from "../models/AdSpend";

export const adSpendInputSchema = z.object({
  clientId: z.string().min(1, "Client is required."),
  amount: z.coerce.number().positive("Amount must be greater than zero."),
  spentOn: z.coerce.date({ message: "Enter the date of the payment." }),
  platform: z.enum(AD_PLATFORMS),
  paidBy: z.enum(AD_SPEND_PAYERS).optional().default("Plexus"),
  reference: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
});

export type AdSpendInputParsed = z.infer<typeof adSpendInputSchema>;
