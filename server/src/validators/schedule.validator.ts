import { z } from "zod";

export const scheduleInputSchema = z.object({
  clientId: z.string().min(1, "Client is required."),
  title: z.string().trim().min(1, "Say what this invoice is for.").max(200),
  amount: z.coerce.number().min(0, "Amount cannot be negative."),
  raiseOn: z.coerce.date({ message: "Enter the date to raise this invoice." }),
  notes: z.string().trim().optional().default(""),
});

export const scheduleUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  amount: z.coerce.number().min(0).optional(),
  raiseOn: z.coerce.date().optional(),
  notes: z.string().trim().optional(),
  status: z.enum(["planned", "skipped"]).optional(),
});

export const scheduleRaiseSchema = z.object({
  invoiceNumber: z.string().trim().max(80, "Invoice number is too long.").optional(),
  invoiceDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  amount: z.coerce.number().positive("Amount must be greater than zero.").optional(),
});

export type ScheduleInputParsed = z.infer<typeof scheduleInputSchema>;
export type ScheduleRaiseParsed = z.infer<typeof scheduleRaiseSchema>;
