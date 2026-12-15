import { z } from "zod";
import { AD_PLATFORMS } from "../models/AdSpend";

export const adSpendInputSchema = z.object({
  clientId: z.string().min(1, "Client is required."),
  amount: z.coerce.number().positive("Amount must be greater than zero."),
  spentOn: z.coerce.date({ message: "Enter the date of the payment." }),
  platform: z.enum(AD_PLATFORMS),
  reference: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
});

export type AdSpendInputParsed = z.infer<typeof adSpendInputSchema>;
