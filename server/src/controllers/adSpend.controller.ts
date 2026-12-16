import type { Request, Response } from "express";
import { AdSpend } from "../models/AdSpend";
import { Client } from "../models/Client";
import { getAdBudgetSummary } from "../services/adSpend.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess, sendCreated } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import type { AdSpendInputParsed } from "../validators/adSpend.validator";

export const listAdSpend = asyncHandler(async (_req: Request, res: Response) => {
  const [summary, items] = await Promise.all([
    getAdBudgetSummary(),
    AdSpend.find().populate("client", "clientId name").sort({ spentOn: -1, createdAt: -1 }).lean(),
  ]);
  sendSuccess(res, { summary, items });
});

export const createAdSpend = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as AdSpendInputParsed;
  const client = await Client.findById(input.clientId);
  if (!client) throw ApiError.badRequest("Selected client does not exist.");

  const entry = await AdSpend.create({
    client: client._id,
    amount: input.amount,
    spentOn: input.spentOn,
    platform: input.platform,
    paidBy: input.paidBy,
    reference: input.reference,
    notes: input.notes,
  });
  sendCreated(res, entry, "Ad spend recorded.");
});

export const deleteAdSpend = asyncHandler(async (req: Request, res: Response) => {
  const entry = await AdSpend.findByIdAndDelete(req.params.id);
  if (!entry) throw ApiError.notFound("Ad spend entry not found.");
  sendSuccess(res, null, "Ad spend entry removed.");
});
