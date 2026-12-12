import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDatabase, disconnectTestDatabase, clearTestDatabase } from "../setup";
import { Client } from "../../src/models/Client";
import { Invoice } from "../../src/models/Invoice";
import { ScheduledInvoice } from "../../src/models/ScheduledInvoice";
import { raiseScheduledInvoice } from "../../src/services/schedule.service";

beforeAll(connectTestDatabase);
afterAll(disconnectTestDatabase);
beforeEach(clearTestDatabase);

async function makeEntry(amount: number) {
  const client = await Client.create({
    clientId: "CL-9001",
    name: "Schedule Test Client",
    service: "Run service",
    monthlyFee: 100000,
    defaultDueDay: 5,
  });
  const entry = await ScheduledInvoice.create({
    client: client._id,
    title: "Run service - second 6-month advance",
    amount,
    raiseOn: new Date("2027-05-17"),
    notes: "Jun - Nov 2027.",
  });
  return { client, entry };
}

describe("raiseScheduledInvoice", () => {
  it("creates a real invoice from the entry and marks the entry raised", async () => {
    const { client, entry } = await makeEntry(667500);

    const { invoice } = await raiseScheduledInvoice(
      entry._id.toString(),
      { invoiceNumber: "PDL/27-28/TEST/002" },
      new Date("2027-05-17T10:00:00Z")
    );

    expect(invoice.invoiceNumber).toBe("PDL/27-28/TEST/002");
    expect(invoice.client.toString()).toBe(client._id.toString());
    expect(invoice.amountDue).toBe(667500);
    expect(invoice.billingMonth).toBe("2027-05");
    expect(invoice.dueDate.toISOString().slice(0, 10)).toBe("2027-05-24");
    expect(invoice.notes).toContain("second 6-month advance");

    const saved = await ScheduledInvoice.findById(entry._id);
    expect(saved?.status).toBe("raised");
    expect(saved?.invoice?.toString()).toBe(invoice._id.toString());
  });

  it("refuses to raise the same entry twice", async () => {
    const { entry } = await makeEntry(50000);
    await raiseScheduledInvoice(entry._id.toString());
    await expect(raiseScheduledInvoice(entry._id.toString())).rejects.toThrow(/already been raised/);
    expect(await Invoice.countDocuments()).toBe(1);
  });

  it("needs an amount when the entry was scheduled without one", async () => {
    const { entry } = await makeEntry(0);
    await expect(raiseScheduledInvoice(entry._id.toString())).rejects.toThrow(/amount/i);
    const { invoice } = await raiseScheduledInvoice(entry._id.toString(), { amount: 690000 });
    expect(invoice.amountDue).toBe(690000);
  });
});
