import { CuratedQuestion, QuizQuestion } from './types';

export interface StandardReference {
  code: string;
  name: string;
  scope: string;
  keyProvisions: string[];
  category: 'International' | 'Audit' | 'Public Sector' | 'Nigerian Regulatory';
}

export const ACCOUNTING_STANDARDS: StandardReference[] = [
  {
    code: "IAS 1",
    name: "Presentation of Financial Statements",
    scope: "Prescribes the basis for presentation of general purpose financial statements to ensure comparability.",
    keyProvisions: [
      "A complete set of financial statements must include Profit or Loss, Financial Position, Cash Flows, Changes in Equity, and Notes.",
      "Requires fair presentation, going concern assessment, accrual basis of accounting, and explicit disclosure of material accounting policies."
    ],
    category: "International"
  },
  {
    code: "IAS 2",
    name: "Inventories",
    scope: "Prescribes the accounting treatment for inventories.",
    keyProvisions: [
      "Inventories shall be measured at the lower of cost and net realizable value (NRV).",
      "Cost formulas in use: First-In First-Out (FIFO) or Weighted Average Cost. LIFO is strictly prohibited.",
      "Costs of purchase, conversion, and other costs incurred in bringing inventories to their present location and condition."
    ],
    category: "International"
  },
  {
    code: "IAS 8",
    name: "Accounting Policies, Changes in Accounting Estimates and Errors",
    scope: "Prescribes criteria for selecting and changing accounting policies, treatment of changes in estimates, and corrections of errors.",
    keyProvisions: [
      "Accounting policies must be applied consistently for similar transactions; changes are allowed only if required by IFRS or if they provide more reliable information.",
      "Changes in accounting policies and correction of material prior-period errors must be accounted for retrospectively by adjusting opening balances.",
      "Changes in accounting estimates (e.g. changing useful lives or depreciation patterns) are recognized prospectively in the income statement."
    ],
    category: "International"
  },
  {
    code: "IAS 10",
    name: "Events after the Reporting Period",
    scope: "Prescribes when an entity should adjust its financial statements for events after the reporting period and disclosures required.",
    keyProvisions: [
      "Distinguishes between Adjusting Events (evidence of conditions existing at the reporting date) and Non-Adjusting Events (indicative of conditions arising after reporting date).",
      "Adjusting events require updating ledger balances (e.g., bankruptcy of a debtor, settlement of a court case). Non-adjusting events require comprehensive note disclosures only.",
      "Dividends proposed or declared after the reporting period are non-adjusting events and cannot be recognized as a liability at the reporting date."
    ],
    category: "International"
  },
  {
    code: "IAS 12",
    name: "Income Taxes",
    scope: "Prescribes the accounting treatment for income taxes, including both current tax and deferred tax liabilities/assets.",
    keyProvisions: [
      "Deferred tax arises from temporary differences between the carrying amount of an asset/liability in the balance sheet and its tax base.",
      "Taxable temporary differences lead to Deferred Tax Liabilities (DTL). Deductible differences lead to Deferred Tax Assets (DTA), recognized only if future taxable profit is probable.",
      "Deferred tax assets and liabilities are measured at the tax rates expected to apply when they are realized or settled, without discounting."
    ],
    category: "International"
  },
  {
    code: "IAS 16",
    name: "Property, Plant and Equipment",
    scope: "Prescribes the accounting treatment for property, plant and equipment (PPE).",
    keyProvisions: [
      "Initial measurement must be at cost (purchase price, directly attributable costs, and dismantling/restoration estimates).",
      "Subsequent measurement options: Cost model OR Revaluation model.",
      "Depreciation must be allocated on a systematic basis over the asset's useful life (Straight-line, Reducing Balance, or Units of Production methods)."
    ],
    category: "International"
  },
  {
    code: "IAS 36",
    name: "Impairment of Assets",
    scope: "Prescribes procedures to ensure that assets are carried at no more than their recoverable amount.",
    keyProvisions: [
      "An asset is impaired when its carrying amount exceeds its recoverable amount, defined as the higher of: (1) Fair Value Less Costs of Disposal, and (2) Value in Use.",
      "Value in use is calculated as the present value of estimated future cash flows expected to arise from continuous use and eventual disposal of the asset.",
      "Impairment losses must be immediately recognized in the Profit or Loss, unless the asset is carried at revalued amount (where it is treated as a revaluation decrease)."
    ],
    category: "International"
  },
  {
    code: "IAS 37",
    name: "Provisions, Contingent Liabilities and Contingent Assets",
    scope: "Ensures appropriate recognition criteria and measurement bases are applied to provisions, contingent liabilities, and contingent assets.",
    keyProvisions: [
      "A Provision is recognized as a liability if: (1) there is a present legal/constructive obligation as a result of a past event, (2) an outflow of resources is probable, and (3) a reliable estimate can be made.",
      "Contingent Liabilities (outflow is possible but not probable, or cannot be reliably estimated) must not be recognized but disclosed in the notes.",
      "Contingent Assets (inflow of benefits is probable) must not be recognized but disclosed. They are recognized only when realization of income is virtually certain."
    ],
    category: "International"
  },
  {
    code: "IAS 38",
    name: "Intangible Assets",
    scope: "Prescribes recognition, measurement, and disclosure criteria for intangible assets.",
    keyProvisions: [
      "An intangible asset is recognized if it is identifiable, controlled by the entity, lacks physical substance, and is probable to yield future economic benefits.",
      "Research costs are always expensed immediately. Development costs must be capitalized if PIRATE criteria are met (Project feasibility, Intention to complete, Resource availability, Marketability, Reliable measurement, and Technical viability).",
      "Intangible assets with finite useful lives are amortized regularly. Those with indefinite useful lives are not amortized but must undergo an annual impairment test."
    ],
    category: "International"
  },
  {
    code: "IFRS 3",
    name: "Business Combinations",
    scope: "Outlines accounting rules when an acquirer obtains control of a business (e.g., through acquisition or merger).",
    keyProvisions: [
      "Mandates the application of the 'Acquisition Method', requiring identification of the acquirer, the acquisition date, and fair value measurement of identifiable assets.",
      "Goodwill is recognized as the excess of the consideration transferred and non-controlling interest (NCI) over the net fair value of identifiable assets acquired.",
      "Non-controlling interest (NCI) can be measured at either Fair Value (Full Goodwill method) or the NCI's proportionate share of the acquiree's net identifiable assets."
    ],
    category: "International"
  },
  {
    code: "IFRS 9",
    name: "Financial Instruments",
    scope: "Specifies how an entity should classify, measure, derecognize and account for financial assets and liabilities.",
    keyProvisions: [
      "Classification of financial assets: Amortized cost, Fair value through other comprehensive income (FVOCI), and Fair value through profit or loss (FVTPL).",
      "Expected Credit Loss (ECL) model replaces past incurred loss model for impairment calculations."
    ],
    category: "International"
  },
  {
    code: "IFRS 15",
    name: "Revenue from Contracts with Customers",
    scope: "Establishes a single comprehensive model for entities to use in accounting for revenue.",
    keyProvisions: [
      "Core Principle: Recognize revenue to depict transfer of promised goods/services to customers in an amount reflecting the consideration expected.",
      "Five-Step Framework: (1) Identify contract, (2) Identify performance obligations, (3) Determine transaction price, (4) Allocate transaction price, (5) Recognize revenue when/as performance obligations are satisfied."
    ],
    category: "International"
  },
  {
    code: "IFRS 16",
    name: "Leases",
    scope: "Sets out the principles for the recognition, measurement, presentation and disclosure of leases.",
    keyProvisions: [
      "Removes the classification of operating and finance leases for lessees.",
      "Lessees must recognize a right-of-use (ROU) asset representing its right to use the underlying lease asset and a lease liability reflecting lease payments.",
      "Short-term leases (<12 months) and low-value asset leases are exempt from recognition."
    ],
    category: "International"
  },
  {
    code: "ISA 315",
    name: "Identifying and Assessing the Risks of Material Misstatement",
    scope: "Governs the auditor's responsibility to identify and assess risks through understanding the entity and its environment.",
    keyProvisions: [
      "Requires structured risk assessment procedures to obtain an understanding of the entity's internal control systems.",
      "Mandates detailed evaluation of risks at the financial statement and assertion levels."
    ],
    category: "Audit"
  },
  {
    code: "ISA 500",
    name: "Audit Evidence",
    scope: "Outlines what constitutes audit evidence and the responsibilities of auditors to obtain sufficient appropriate audit evidence.",
    keyProvisions: [
      "The auditor must obtain 'sufficient' (quantity) and 'appropriate' (relevance and reliability) audit evidence to draw reasonable conclusions.",
      "Audit documentation must support the audit opinion, demonstrating that the audit was planned and performed in accordance with ISAs.",
      "Acceptable procedures to gather evidence: Inspection, Observation, External Confirmation, Recalculation, Reperformance, Analytical Procedures, and Inquiry."
    ],
    category: "Audit"
  },
  {
    code: "ISA 700",
    name: "Forming an Opinion and Reporting on Financial Statements",
    scope: "Governs the auditor's responsibility to form an opinion on financial statements, detailing the layout and content of the standard audit report.",
    keyProvisions: [
      "Mandates standard written reports with specific headings: Title, Addressee, Auditor's Opinion, Basis for Opinion, Key Audit Matters (KAMs), and Auditor's Responsibilities.",
      "Differentiates between Unmodified (clean) opinions and Modified opinions (Qualified, Adverse, or Disclaimer of Opinion) as guided by ISA 705."
    ],
    category: "Audit"
  },
  {
    code: "IPSAS 1",
    name: "Presentation of Financial Statements",
    scope: "Prescribes the requirements for the presentation of public sector financial statements.",
    keyProvisions: [
      "Applies specifically to public sector entities, utilizing either accrual or cash-basis standards.",
      "Provides definitions for general government sector, public financial corporations, and non-financial operations."
    ],
    category: "Public Sector"
  },
  {
    code: "IPSAS 2",
    name: "Cash Flow Statements",
    scope: "Prescribes the presentation of cash flow information for public sector entities.",
    keyProvisions: [
      "Public sector entities must disclose cash flows categorized into Operating, Investing, and Financing activities.",
      "Outlines treatment of specific public transactions including government subventions, aid allocations, tax receipts, and public debt issues."
    ],
    category: "Public Sector"
  },
  {
    code: "IPSAS 24",
    name: "Presentation of Budget Information in Financial Statements",
    scope: "Requires a comparison of budget and actual amounts in public sector financial statements.",
    keyProvisions: [
      "Mandates entities to present a comparison of the approved budget and actual amounts on either the face of the financial statements or in the notes.",
      "Requires an explicit reconciliation explaining material differences between final actual receipts/outflow and the approved budget figures."
    ],
    category: "Public Sector"
  },
  {
    code: "CAMA (Nigeria)",
    name: "Companies and Allied Matters Act",
    scope: "Regulates the incorporation, registration, share structure, administration, and financial reporting of companies in Nigeria.",
    keyProvisions: [
      "Under CAMA 2020, all registered companies must prepare annual financial statements that comply with IFRS and Financial Reporting Council of Nigeria (FRCN) codes.",
      "Provides statutory boundaries for company categorization (Small, Medium, or Large) which dictates reporting obligations and audit exemption eligibility.",
      "Specifies the duties and liabilities of company directors, audit committee setups, and requirements for holding Annual General Meetings (AGM)."
    ],
    category: "Nigerian Regulatory"
  },
  {
    code: "CITA (Nigeria)",
    name: "Companies Income Tax Act",
    scope: "Governs the taxation of all corporate bodies operating in Nigeria.",
    keyProvisions: [
      "Taxation rate depends on company size: Small (<₦25m turnover): 0%, Medium (₦25m-₦100m): 20%, Large (>₦100m turnover): 30%.",
      "Requires CIT calculation based on assessable profit after deducting allowable expenses and adjusting for Capital Allowances."
    ],
    category: "Nigerian Regulatory"
  },
  {
    code: "PITA (Nigeria)",
    name: "Personal Income Tax Act",
    scope: "Governs the assessment and collection of income tax from individuals, sole proprietors, partnerships, and joint ventures in Nigeria.",
    keyProvisions: [
      "Enforces a progressive tax rate structure (ranging from 7% to 24%) on taxable income under the Pay-As-You-Earn (PAYE) system.",
      "Grants a Consolidated Relief Allowance (CRA) representing 20% of gross income plus ₦200,000 or 1% of gross income (whichever is higher) as tax-exempt deductions."
    ],
    category: "Nigerian Regulatory"
  },
  {
    code: "WHT & VAT Act (Nigeria)",
    name: "Withholding Tax and Value Added Tax",
    scope: "Establishes withholding taxes on specified transactions and VAT compliance rules.",
    keyProvisions: [
      "Withholding Tax handles tax deductions at source (percentage ranges from 2.5% to 10% based on services or contracts).",
      "Standard Nigerian VAT rate is 7.5% on all vatable goods and services except exempted food stuff, medical, and educational items."
    ],
    category: "Nigerian Regulatory"
  }
];

export const KNOWLEDGE_BASE: CuratedQuestion[] = [
  {
    id: "Q1",
    title: "Reducing Balance Depreciation Method under IAS 16",
    source: "ICAN",
    topic: "Property, Plant and Equipment (IAS 16)",
    difficulty: "Intermediate",
    question: "Olu & Sons Ltd purchased a manufacturing machine on January 1, 2024, for ₦10,000,000. Setup and installation cost ₦1,500,000. Dismantling costs at the end of the machine's 5-year useful life are estimated at present value ₦500,000. Calculated depreciation using a 30% Reducing Balance rate. Provide the initial cost determination, journal entries for acquisition, and the carrying value at the end of Year 1 and Year 2.",
    standards: ["IAS 16 Property, Plant, and Equipment", "IAS 37 Provisions (Dismantling obligations)"],
    solution: `### 1. Cost Determination under IAS 16:
Under IAS 16, initial cost comprises:
- Purchase Price: ₦10,000,000
- Direct Installation Costs: ₦1,500,000
- Initial Estimate of Dismantling Obligations: ₦500,000
**Total Initial Cost = ₦12,000,000**

### 2. Journal Entry on Acquisition (1 Jan 2024):
- **Dr Manufacturing Machine (PPE):** ₦12,000,000
- **Cr Cash / Payables:** ₦11,500,000 (Purchase price + Setup)
- **Cr Provision for Dismantling (IAS 37):** ₦500,000
*(Recording capitalization of factory asset with future restoration liabilities)*

### 3. Year 1 Depreciation (Reducing Balance at 30%):
- Cost: ₦12,000,000
- Year 1 Depreciation Charge: ₦12,000,000 × 30% = **₦3,600,000**
- **Dr Depreciation Expense (P&L):** ₦3,600,000
- **Cr Accumulated Depreciation (Balance Sheet):** ₦3,600,000
- **Carrying Value End of Year 1 = ₦8,400,000**

### 4. Year 2 Depreciation:
- Carrying Value: ₦8,400,000
- Year 2 Depreciation Charge: ₦8,400,000 × 30% = **₦2,520,000**
- **Dr Depreciation Expense (P&L):** ₦2,520,000
- **Cr Accumulated Depreciation (Balance Sheet):** ₦2,520,000
- **Carrying Value End of Year 2 = ₦5,880,000**`
  },
  {
    id: "Q2",
    title: "5-Step Revenue Recognition Application",
    source: "IFRS",
    topic: "Revenue Contracts (IFRS 15)",
    difficulty: "Advanced",
    question: "Apex Tech solutions enters a 1-year contract to supply specialized accounting software to a corporate customer. The firm agrees to: (1) Supply the software license, (2) Perform custom API integration, and (3) Provide 1 year of continuous server-side support. The bundle is sold for a cumulative fee of $120,000. Standalone selling prices are: Software license ($80,000), API Integration ($30,000), support ($40,000). Show the transaction price allocation and journal entries for initial invoice billing and monthly recognition of support.",
    standards: ["IFRS 15 Revenue from Contracts with Customers"],
    solution: `### 1. Identify Performance Obligations:
There are 3 distinct performance obligations (PO) under IFRS 15:
- PO 1: Software License
- PO 2: Custom API Integration
- PO 3: Continuous 1-Year Support

### 2. Transaction Price Allocation (Pro-Rata to Standalone Selling Price - SSP):
Cumulative SSP = $80,000 + $30,000 + $40,000 = $150,000
Transaction Price = $120,000 (Discount factor = $120k / $150k = 80%)
- **PO 1 (License):** $80,000 × 80% = **$64,000**
- **PO 2 (Integration):** $30,000 × 80% = **$24,000**
- **PO 3 (1-Yr Support):** $40,000 × 80% = **$32,000**

### 3. Journal Entries:
**On delivery of License and completing Integration (Points in time):**
- **Dr Cash / Accounts Receivable:** $120,000
- **Cr Revenue (License):** $64,000
- **Cr Revenue (Integration):** $24,000
- **Cr Deferred/Unearned Revenue (Contract Liability):** $32,000
*(To record initial customer billing, recognizing immediate items and deferring support contract)*

**Monthly Support Revenue Recognition over 12 months:**
Monthly support revenue = $32,000 / 12 = **$2,666.67 per month**
- **Dr Contract Liability (Deferred Revenue):** $2,666.67
- **Cr Support Revenue:** $2,666.67
*(Recording monthly amortization of contract liability over the performance period)*`
  },
  {
    id: "Q3",
    title: "Capital Allowance and Companies Income Tax Calculation",
    source: "ICAN",
    topic: "Corporate Taxation (Nigeria)",
    difficulty: "Advanced",
    question: "Edo Industries Ltd recorded a net profit before tax of ₦45,000,000 for the tax year ended December 31, 2024. The audit reveals the following adjustments:\n- Depreciation expense of ₦4,500,000 was debited in P&L.\n- Non-allowable entertainments costs: ₦1,200,000.\n- Qualifying Capital Expenditure (QCE) acquired: Factory Building costing ₦30,000,000 (Calculated initial allowance 15%, annual allowance 10%, retention value ₦10 per asset item). This is Year 1 of use.\nDetermine Taxable Profit and the Companies Income Tax (CIT) liability (Turnover is ₦120,000,000, qualifying it as a Large Company).",
    standards: ["Companies Income Tax Act (CITA) of Nigeria", "Calculations of Capital Allowances"],
    solution: `### 1. Adjusted Net Profit before Capital Allowance:
Starting Net Profit before tax: ₦45,000,000
Add non-allowable items:
- Depreciation (always added back): +₦4,500,000
- Non-allowable Entertainments: +₦1,200,000
**Assessable Profit = ₦50,700,000**

### 2. Capital Allowance computation on Factory Building (QCE: ₦30,000,000):
- **Initial Allowance (15%):** ₦30,000,000 × 15% = **₦4,500,000**
- Remaining Balance = ₦25,500,000
- **Annual Allowance (10% over remaining):** ₦25,500,000 × 10% = **₦2,550,000** (Full year charge)
- **Total Capital Allowance Claimable:** ₦4,500,000 + ₦2,550,000 = **₦7,050,000**
*(Note: For Edo Industries Ltd, a manufacturing firm, the maximum capital allowance restriction of 66.67% of assessable profit does NOT apply as manufacturing/agricultural firms are fully exempt from this threshold and can claim 100% of capital allowance).*

### 3. Taxable Profit calculation:
- Assessable Profit: ₦50,700,000
- Less Claimed Capital Allowance: -₦7,050,000
- **Total Taxable Profit = ₦43,650,000**

### 4. Corporate Income Tax at 30% (Large Company rate, Turnover ₦120M):
- Taxable Profit: ₦43,650,000
- **CIT Liability:** ₦43,650,000 × 30% = **₦13,095,000**

### 5. Final Journal Entry to record tax expense:
- **Dr Current Income Tax Expense (P&L):** ₦13,095,000
- **Cr Current Income Tax Payable (Liability):** ₦13,095,000`
  }
];

export const PRESET_QUIZZES = {
  IFRS: [
    {
      id: "QZ_IFRS_01",
      type: "mcq",
      question: "Which accounting standards framework prohibits the use of Last-In, First-Out (LIFO) method for inventory measurement?",
      options: [
        "A. US GAAP",
        "B. IFRS (under IAS 2)",
        "C. Nigerian local GAAP old system",
        "D. LIFO is permitted under both IFRS and US GAAP"
      ],
      correctAnswer: "B",
      explanation: "LIFO is strictly prohibited under IAS 2 (Inventories) of IFRS because it often yields a current valuation in the balance sheet that does not match physical trade flow. US GAAP, however, permits LIFO.",
      standardsCited: "IAS 2 Inventories"
    },
    {
      id: "QZ_IFRS_02",
      type: "mcq",
      question: "What are the five steps of revenue recognition mandated under IFRS 15?",
      options: [
        "A. Billing, Delivery, Verification, Accrual, Matching",
        "B. Contract Identification, Valuation, Taxation, Allocation, Accrual",
        "C. Contracts, Performance Obligations, Transaction Price, Price Allocation, Revenue Recognition on satisfaction",
        "D. Estimate total cost, Apply gross margin percentage, Adjust for VAT, Accrue weekly, File returns"
      ],
      correctAnswer: "C",
      explanation: "IFRS 15 outline standard actions: (1) Identify Customer contract, (2) Identify separate Performance Obligations, (3) Determine total Transaction Price, (4) Allocate Transaction price to distinct milestones, (5) Recognize Revenue when obligations are completed.",
      standardsCited: "IFRS 15 Revenue from Contracts"
    },
    {
      id: "QZ_IFRS_03",
      type: "mcq",
      question: "Under IFRS 16 Leases, how should a lessee account for a standard 3-year office rental lease?",
      options: [
        "A. Expense rent payments directly on a straight-line basis in P&L",
        "B. Capitalize a Right-of-Use (ROU) asset and recognize a Lease Liability reflecting present value of payments",
        "C. Disclose it in notes only as an operating lease",
        "D. Treat it as a purchase of equity asset in the Statement of Changes in Equity"
      ],
      correctAnswer: "B",
      explanation: "IFRS 16 abolished operating lease treatment for lessees. Almost all standard leases must be recognized on the Statement of Financial Position as a Right-of-Use asset and a corresponding liability.",
      standardsCited: "IFRS 16 Leases"
    }
  ],
  Taxation: [
    {
      id: "QZ_TAX_01",
      type: "mcq",
      question: "In corporate Nigerian taxation under CITA, what is the Companies Income Tax rate applied to a 'Medium-Sized' company (annual turnover between ₦25,000,000 and ₦100,000,000)?",
      options: [
        "A. 0%",
        "B. 10%",
        "C. 20%",
        "D. 30%"
      ],
      correctAnswer: "C",
      explanation: "Under active CITA guidelines, small companies (<₦25m turnover) pay 0%, medium companies (₦25m to ₦100m) pay 20%, and large companies (>₦100m) pay the standard corporate rate of 30%.",
      standardsCited: "Companies Income Tax Act (CITA) Nigeria"
    },
    {
      id: "QZ_TAX_02",
      type: "mcq",
      question: "Which of the following is true regarding Capital Allowances in Nigerian Taxation?",
      options: [
        "A. Capital allowance is deducted directly from Net Turnover to reach Assessable Profit",
        "B. It is a tax-approved substitute for financial depreciation, deducted from Assessable Profit to find Taxable Profit",
        "C. Non-manufacturing companies can claim 100% of their assessable profit in capital allowance",
        "D. It is calculated by multiplying the depreciation expense of the company by the tax rate of 30%"
      ],
      correctAnswer: "B",
      explanation: "Since depreciation is an accounting estimate, tax authorities disallow it (add it back to reach Assessable Profit) and instead grant Capital Allowances (Initial & Annual) based on qualifying capital expenditure to calculate final Taxable Profit.",
      standardsCited: "CITA Section 24 / Capital Allowances schedule"
    }
  ],
  CostAccounting: [
    {
      id: "QZ_COST_01",
      type: "mcq",
      question: "In Management Accouting, if a company has fixed costs of ₦10,000,000, variable cost of ₦6,000 per unit, and sells items at ₦10,000 per unit, what is the Break-even point (BEP) in units?",
      options: [
        "A. 1,000 units",
        "B. 1,667 units",
        "C. 2,500 units",
        "D. 4,000 units"
      ],
      correctAnswer: "C",
      explanation: "Break-even point (units) = Fixed Costs / Uniting contribution margin. Uniting contribution margin = ₦10,000 - ₦6,000 = ₦4,000. BEP = ₦10,000,000 / ₦4,000 = 2,500 units.",
      standardsCited: "CVP / Break-Even Analysis principles"
    },
    {
      id: "QZ_COST_02",
      type: "mcq",
      question: "Under standard costing, what variance is calculated when actual hours worked exceed standard hours allowed for production at the standard labor rate?",
      options: [
        "A. Labor Rate Variance",
        "B. Labor Efficiency Variance (Adverse)",
        "C. Material Usage Variance",
        "D. Sales Volume Variance"
      ],
      correctAnswer: "B",
      explanation: "Labor Efficiency Variance is calculated as: (Standard Hours - Actual Hours) × Standard Rate. If actual exceeds standard, the variance is Adverse, showing inefficiency.",
      standardsCited: "Standard Costing Guidance"
    }
  ]
};
