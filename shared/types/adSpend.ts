export const AD_PLATFORMS = ["Google Ads", "Meta Ads", "Other"] as const;
export type AdPlatform = (typeof AD_PLATFORMS)[number];

export interface AdSpendEntry {
  _id: string;
  client: { _id: string; clientId: string; name: string };
  amount: number;
  spentOn: string;
  platform: AdPlatform;
  reference?: string;
  notes?: string;
}

export interface AdBudgetSummaryRow {
  client: { _id: string; clientId: string; name: string };
  budgetBilled: number;
  budgetReceived: number;
  spent: number;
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
  reference?: string;
  notes?: string;
}
