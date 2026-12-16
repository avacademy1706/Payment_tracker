import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDatabase, disconnectTestDatabase, clearTestDatabase } from "../setup";
import { Client } from "../../src/models/Client";
import { Invoice } from "../../src/models/Invoice";
import { AdSpend } from "../../src/models/AdSpend";
import { recordPayment } from "../../src/services/payment.service";
import { getAdBudgetSummary } from "../../src/services/adSpend.service";
import { getClientFinancialSummaries } from "../../src/services/client.service";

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

  it("keeps ads the client paid for directly out of our spend and the balance", async () => {
    const brijman = await makeClient("Brijman Optical", "CL-9104");
    await AdSpend.create({ client: brijman._id, amount: 3500, spentOn: new Date("2026-12-05"), platform: "Meta Ads", paidBy: "Client" });
    await AdSpend.create({ client: brijman._id, amount: 3000, spentOn: new Date("2026-12-12"), platform: "Meta Ads", paidBy: "Client" });
    const mixed = await makeClient("Mixed Co", "CL-9105");
    await makeInvoice(mixed, "T-ADS-3", 10000, true, 10000);
    await AdSpend.create({ client: mixed._id, amount: 4000, spentOn: new Date("2026-12-05"), platform: "Meta Ads" });
    await AdSpend.create({ client: mixed._id, amount: 1500, spentOn: new Date("2026-12-06"), platform: "Meta Ads", paidBy: "Client" });

    const rows = await getAdBudgetSummary();
    const b = rows.find((r) => r.client.name === "Brijman Optical")!;
    expect(b.spent).toBe(0);
    expect(b.clientPaid).toBe(6500);
    expect(b.balance).toBe(0);
    const m = rows.find((r) => r.client.name === "Mixed Co")!;
    expect(m.spent).toBe(4000);
    expect(m.clientPaid).toBe(1500);
    expect(m.balance).toBe(6000);

    const summaries = await getClientFinancialSummaries([brijman._id, mixed._id]);
    expect(summaries.get(brijman._id.toString())!.adSpend).toBe(0);
    expect(summaries.get(mixed._id.toString())!.adSpend).toBe(4000);
  });

  it("leaves out clients with no ad budget and no ad spend", async () => {
    const client = await makeClient("Retainer Only", "CL-9103");
    await makeInvoice(client, "T-FEE-2", 30000, false, 30000);
    expect(await getAdBudgetSummary()).toEqual([]);
  });
});
