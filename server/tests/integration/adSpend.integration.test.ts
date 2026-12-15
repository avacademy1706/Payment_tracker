import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDatabase, disconnectTestDatabase, clearTestDatabase } from "../setup";
import { Client } from "../../src/models/Client";
import { Invoice } from "../../src/models/Invoice";
import { AdSpend } from "../../src/models/AdSpend";
import { recordPayment } from "../../src/services/payment.service";
import { getAdBudgetSummary } from "../../src/services/adSpend.service";

beforeAll(connectTestDatabase);
afterAll(disconnectTestDatabase);
beforeEach(clearTestDatabase);

async function makeClient(name: string, clientId: string) {
  return Client.create({ clientId, name, service: "Digital Marketing", monthlyFee: 30000, defaultDueDay: 5 });
}

async function makeInvoice(client: { _id: unknown }, invoiceNumber: string, amountDue: number, isAdBudget: boolean, paid: number) {
  const invoice = await Invoice.create({
    invoiceNumber,
    client: client._id,
    billingMonth: "2026-12",
    invoiceDate: new Date("2026-12-01"),
    dueDate: new Date("2026-12-08"),
    amountDue,
    amountPaid: 0,
    isAdBudget,
  });
  if (paid > 0) {
    await recordPayment({ invoiceId: invoice._id.toString(), amount: paid, paymentDate: new Date("2026-12-05"), paymentMode: "UPI" });
  }
  return invoice;
}

describe("getAdBudgetSummary", () => {
  it("sets ad budget received against what was paid to ad platforms, per client", async () => {
    const ir = await makeClient("IR", "CL-9101");
    await makeInvoice(ir, "T-ADS-1", 10000, true, 10000);
    // An ordinary retainer invoice must not count as ad budget.
    await makeInvoice(ir, "T-FEE-1", 50000, false, 50000);
    await AdSpend.create({ client: ir._id, amount: 1000, spentOn: new Date("2026-12-14"), platform: "Google Ads" });
    await AdSpend.create({ client: ir._id, amount: 2500, spentOn: new Date("2026-12-15"), platform: "Meta Ads" });

    const [row] = await getAdBudgetSummary();
    expect(row.client.name).toBe("IR");
    expect(row.budgetBilled).toBe(10000);
    expect(row.budgetReceived).toBe(10000);
    expect(row.spent).toBe(3500);
    expect(row.balance).toBe(6500);
  });

  it("shows a negative balance when more has been spent than the client has paid in", async () => {
    const client = await makeClient("Unpaid Budget Co", "CL-9102");
    await makeInvoice(client, "T-ADS-2", 10000, true, 0);
    await AdSpend.create({ client: client._id, amount: 4000, spentOn: new Date("2026-12-14"), platform: "Google Ads" });

    const [row] = await getAdBudgetSummary();
    expect(row.budgetBilled).toBe(10000);
    expect(row.budgetReceived).toBe(0);
    expect(row.balance).toBe(-4000);
  });

  it("leaves out clients with no ad budget and no ad spend", async () => {
    const client = await makeClient("Retainer Only", "CL-9103");
    await makeInvoice(client, "T-FEE-2", 30000, false, 30000);
    expect(await getAdBudgetSummary()).toEqual([]);
  });
});
