
export enum TransactionType {
  DONATION = 'DONATION',
  EXPENSE = 'EXPENSE'
}

export enum PaymentMethod {
  VENMO = 'Venmo',
  PAYPAL = 'PayPal',
  ZELLE = 'Zelle',
  CHECK = 'Check',
  CASH = 'Cash',
  OTHER = 'Other'
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  personName?: string; // e.g., "John D."
  method?: PaymentMethod;
  category: string; // e.g., "Zoom Subscription", "Regional Donation"
  notes?: string;
}

export interface FinancialSummary {
  totalDonations: number;
  totalExpenses: number;
  balance: number;
  methodBreakdown: Record<string, number>;
}
