export interface AccountItem {
  accountName: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  accountName: string;
  debit: number | null;
  credit: number | null;
  descriptionLine?: string;
}

export interface SolvedProblem {
  id: string;
  question: string;
  summary: string;
  analysis: string;
  journalEntries: JournalEntry[];
  calculations: {
    title: string;
    description: string;
    steps: string[];
    result: string;
  }[];
  standardsCited: {
    code: string;
    name: string;
    provision: string;
    applicationReason: string;
  }[];
  conclusions: string;
  fullResponseText: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface CuratedQuestion {
  id: string;
  title: string;
  source: 'IFRS' | 'ACCA' | 'ICAN' | 'CPA' | 'WAEC' | 'Standard';
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  solution: string;
  standards: string[];
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'theory';
  question: string;
  options?: string[];
  correctAnswer?: string; // string index or answer code, e.g. "A", "B" etc
  explanation: string;
  standardsCited: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: 'Student' | 'Intermediate' | 'Professional' | 'Administrator';
  subscription: 'Free' | 'Student Plan' | 'Professional Plan';
  dailyLimitUsed: number;
  dailyLimitMax: number;
}

export interface FinancialStatements {
  profitOrLoss: {
    revenue: number;
    costOfSales: number;
    grossProfit: number;
    distributionCosts: number;
    administrativeExpenses: number;
    operatingProfit: number;
    financeCosts: number;
    profitBeforeTax: number;
    taxExpense: number;
    netProfit: number;
    notes: { [key: string]: string };
  };
  position: {
    assetsNonCurrent: { account: string; value: number }[];
    assetsCurrent: { account: string; value: number }[];
    equity: { account: string; value: number }[];
    liabilitiesNonCurrent: { account: string; value: number }[];
    liabilitiesCurrent: { account: string; value: number }[];
    totalAssets: number;
    totalEquityAndLiabilities: number;
    notes: { [key: string]: string };
  };
  cashFlow?: {
    operatingActivities: { title: string; amount: number }[];
    investingActivities: { title: string; amount: number }[];
    financingActivities: { title: string; amount: number }[];
    netIncrease: number;
    cashBeginning: number;
    cashEnding: number;
  };
  changesInEquity?: {
    items: {
      particulars: string;
      shareCapital: number;
      retainedEarnings: number;
      revaluationReserve: number;
      total: number;
    }[];
  };
  disclosures: {
    accountingPolicies: string;
    segmentReporting?: string;
    subsequentEvents?: string;
  };
}
