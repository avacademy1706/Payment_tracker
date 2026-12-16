export const AD_PLATFORMS = ["Google Ads", "Meta Ads", "Other"] as const;
export type AdPlatform = (typeof AD_PLATFORMS)[number];

export const AD_SPEND_PAYERS = ["Plexus", "Client"] as const;
export type AdSpendPayer = (typeof AD_SPEND_PAYERS)[number];

export interface AdSpendEntry {
  _id: string;
  client: { _id: string; clientId: string; name: string };
  amount: number;
  spentOn: string;
  platform: AdPlatform;
  /** Missing on entries saved before this field existed; those were paid by Plexus. */
  paidBy?: AdSpendPayer;
  reference?: string;
  notes?: string;
}

export interface AdBudgetSummaryRow {
  client: { _id: string; clientId: string; name: string };
  budgetBilled: number;
  budgetReceived: number;
  /** Paid to ad platforms by Plexus. */
  spent: number;
  /** Paid to ad platforms by the client directly; not part of the balance. */
  clientPaid: number;
  /** budgetReceived - spent; negative means more has been spent than the client has paid in. */
  balance: number;
}

export interface AdSpendOverview {
  summary: AdBudgetSummaryRow[];
  items: AdSpendEntry[];
}

export interface AdSpendInput {
  clientId: string;
  amount: number;
  spentOn: string;
  platform: AdPlatform;
  paidBy?: AdSpendPayer;
  reference?: string;
  notes?: string;
}
