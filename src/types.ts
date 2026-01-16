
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

export enum Category {
  // Donation Categories
  WEEKLY_DONATION = 'Weekly donation',
  MONTHLY_DONATION = 'Monthly donation',
  SPECIAL_DONATION = 'Special donation',
  EVENT_DONATION = 'Event donation',
  HOLIDAY_DONATION = 'Holiday donation',
  
  // Expense Categories
  ZOOM_LICENSE = 'Zoom License',
  WEBSITE_HOSTING = 'Website Hosting',
  OFFICE_SUPPLIES = 'Office Supplies',
  EVENT_SPACE_RENTAL = 'Event Space Rental',
  SOFTWARE_LICENSE = 'Software License',
  MARKETING_MATERIALS = 'Marketing Materials',
  UTILITIES = 'Utilities',
  BANK_FEES = 'Bank Fees',
  INSURANCE = 'Insurance',
  TRAINING_MATERIALS = 'Training Materials',
  
  // General
  OTHER = 'Other'
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  personName?: string; // e.g., "John D."
  method?: PaymentMethod;
  category: Category; // Now using Category enum instead of string
  notes?: string;
}

export interface FinancialSummary {
  totalDonations: number;
  totalExpenses: number;
  balance: number;
  methodBreakdown: Record<string, number>;
}
