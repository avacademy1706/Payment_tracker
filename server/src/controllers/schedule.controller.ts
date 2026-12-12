import type { Request, Response } from "express";
import { Client } from "../models/Client";
import { ScheduledInvoice } from "../models/ScheduledInvoice";
import { raiseScheduledInvoice } from "../services/schedule.service";
import { daysUntilDue } from "../services/status.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess, sendCreated } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import type { ScheduleInputParsed, ScheduleRaiseParsed } from "../validators/schedule.validator";

export const listSchedule = asyncHandler(async (req: Request, res: Response) => {
  const status = (req.query.status as string) || "planned";
  const filter = status === "all" ? {} : { status };
  const now = new Date();

  const entries = await ScheduledInvoice.find(filter)
    .populate("client", "clientId name company")
    .populate("invoice", "invoiceNumber")
    .sort({ raiseOn: 1 })
    .lean();

  // Negative daysUntil = the raise date has passed and the invoice still hasn't gone out.
  sendSuccess(
    res,
    entries.map((e) => ({ ...e, daysUntil: daysUntilDue(new Date(e.raiseOn), now) }))
  );
});

export const createScheduleEntry = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as ScheduleInputParsed;
  const client = await Client.findById(input.clientId);
  if (!client) throw ApiError.badRequest("Selected client does not exist.");

  const entry = await ScheduledInvoice.create({
    client: client._id,
    title: input.title,
    amount: input.amount,
    raiseOn: input.raiseOn,
    notes: input.notes,
  });
  sendCreated(res, entry, "Added to the billing schedule.");
});

export const updateScheduleEntry = asyncHandler(async (req: Request, res: Response) => {
  const entry = await ScheduledInvoice.findOneAndUpdate({ _id: req.params.id, status: { $ne: "raised" } }, req.body, {
    new: true,
    runValidators: true,
  });
  if (!entry) throw ApiError.notFound("Schedule entry not found, or its invoice has already been raised.");
  sendSuccess(res, entry, "Schedule entry updated.");
});

export const deleteScheduleEntry = asyncHandler(async (req: Request, res: Response) => {
  const entry = await ScheduledInvoice.findByIdAndDelete(req.params.id);
  if (!entry) throw ApiError.notFound("Schedule entry not found.");
  sendSuccess(res, null, "Removed from the billing schedule.");
});

export const raiseScheduleEntry = asyncHandler(async (req: Request, res: Response) => {
  const result = await raiseScheduledInvoice(req.params.id, req.body as ScheduleRaiseParsed);
  sendCreated(res, result, `Invoice ${result.invoice.invoiceNumber} raised.`);
});
