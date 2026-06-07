import { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import { 
  Sparkles, 
  Calculator, 
  BookOpen, 
  HelpCircle, 
  GraduationCap, 
  Award, 
  ArrowRight, 
  FileText, 
  Plus, 
  Trash2, 
  Search, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  MessageSquare, 
  ChevronRight, 
  Download, 
  User, 
  Upload, 
  ShieldCheck, 
  Check, 
  Flame, 
  AlertCircle,
  History
} from 'lucide-react';
import LedgerMindLogo from './components/LedgerMindLogo';
import { ACCOUNTING_STANDARDS, KNOWLEDGE_BASE, PRESET_QUIZZES } from './data';
import { SolvedProblem, ChatMessage, CuratedQuestion, QuizQuestion, UserProfile, FinancialStatements, AccountItem } from './types';

// Import Firebase Client SDK elements & custom helpers
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  onSnapshot, 
  deleteDoc, 
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';

// Let's declare initial standard values
const INITIAL_TRIAL_BALANCE: AccountItem[] = [
  { accountName: "Property, Plant & Equipment (Cost)", debit: 15000000, credit: 0 },
  { accountName: "Accumulated Depreciation - PPE", debit: 0, credit: 3000000 },
  { accountName: "Inventory (1 Jan 2026)", debit: 2500000, credit: 0 },
  { accountName: "Trade Receivables", debit: 4200000, credit: 0 },
  { accountName: "Cash & Bank Balances", debit: 1800000, credit: 0 },
  { accountName: "Share Capital", debit: 0, credit: 10000000 },
  { accountName: "Retained Earnings", debit: 0, credit: 4100000 },
  { accountName: "Revenue", debit: 0, credit: 18000000 },
  { accountName: "Cost of Sales / Purchases", debit: 9500000, credit: 0 },
  { accountName: "Administrative & Rent Expenses", debit: 1600000, credit: 0 },
  { accountName: "Distribution & Delivery Costs", debit: 500000, credit: 0 },
];

const TEMPLATE_TRIAL_BALANCES = {
  OluSons: [
    { accountName: "Land & Factory Buildings (Cost)", debit: 25000000, credit: 0 },
    { accountName: "Plant & Machinery (Cost)", debit: 12000000, credit: 0 },
    { accountName: "Accumulated Depreciation", debit: 0, credit: 4500000 },
    { accountName: "Inventory (Lower of Cost/NRV)", debit: 3200000, credit: 0 },
    { accountName: "Trade Debtors", debit: 5100000, credit: 0 },
    { accountName: "Cash in Hand", debit: 900000, credit: 0 },
    { accountName: "Bank Account (Current)", debit: 1400000, credit: 0 },
    { accountName: "Ordinary Holdings Capital", debit: 0, credit: 20000000 },
    { accountName: "Retained Profits Balance", debit: 0, credit: 6200000 },
    { accountName: "10% Long Term Debentures", debit: 0, credit: 5000000 },
    { accountName: "Client Invoicing (VAT Standard)", debit: 0, credit: 22000000 },
    { accountName: "Cost of Goods Sold (COGS)", debit: 11200000, credit: 0 },
    { accountName: "Administrative Salaries", debit: 2800000, credit: 0 },
    { accountName: "Advertising Fee", debit: 600000, credit: 0 },
    { accountName: "Suspense Account Indicator", debit: 220000, credit: 0 }, // Out of balance demo
  ],
  ApexCons: [
    { accountName: "Office Computing Machinery", debit: 4500000, credit: 0 },
    { accountName: "Office Furniture", debit: 1200000, credit: 0 },
    { accountName: "Prepayments", debit: 350000, credit: 0 },
    { accountName: "Trade Receivables Balance", debit: 1800000, credit: 0 },
    { accountName: "Cash & Cash Equivalents", debit: 2200000, credit: 0 },
    { accountName: "Common Shares Capital", debit: 0, credit: 5000000 },
    { accountName: "Retained Earnings (O/B)", debit: 0, credit: 1550000 },
    { accountName: "Consultancy Income", debit: 0, credit: 8500000 },
    { accountName: "Direct Consultants Cost", debit: 3100000, credit: 0 },
    { accountName: "Office Operational Rent", debit: 1200000, credit: 0 },
    { accountName: "Audit & Compliances Fee", debit: 700000, credit: 0 },
  ],
  EdoIndustries: [
    { accountName: "Capital Factory Assets", debit: 30000000, credit: 0 },
    { accountName: "Finished Goods Stocks", debit: 4500000, credit: 0 },
    { accountName: "Receivables Control Acc", debit: 6800000, credit: 0 },
    { accountName: "Zenith Bank Balance", debit: 3200000, credit: 0 },
    { accountName: "Trade Creditors Accrual", debit: 0, credit: 4100000 },
    { accountName: "Ordinary Capital Reserve", debit: 0, credit: 25000000 },
    { accountName: "Retained Ledger Surpluses", debit: 0, credit: 5400000 },
    { accountName: "Industrial Turnover (Ex-VAT)", debit: 0, credit: 45000000 },
    { accountName: "Material Cost of Production", debit: 26000000, credit: 0 },
    { accountName: "Factory Overheads", debit: 4000000, credit: 0 },
  ]
};

const SAMPLE_OCR_IMAGES = [
  {
    name: "Exam Paper_Page1.png",
    description: "ICAN professional examinations financial reporting question.",
    textRepresentation: "Olu & Sons Ltd purchased a manufacturing machine on January 1, 2024, for ₦10,000,000. Setup and installation cost ₦1,500,000. Dismantling costs at the end of the machine's 5-year useful life are estimated at present value ₦500,000. Calculated depreciation using a 30% Reducing Balance rate. Provide the initial cost determination, journal entries for acquisition, and the carrying value at the end of Year 1 and Year 2.",
  },
  {
    name: "Workbook_IAS_16_ex3.jpg",
    description: "Depreciation of Machinery under Straight Line Costing.",
    textRepresentation: "A machinery asset was acquired for $50,000 with a residual value of $5,000. Under IAS 16, calculate the step depreciation and accumulated ledger balances over a 4-year period.",
  },
  {
    name: "Tax_Form_Nigeria_CITA.png",
    description: "Nigerian corporate taxation with 20% Medium Rate adjustments.",
    textRepresentation: "Edo Industries Ltd recorded a net profit before tax of ₦45,000,000. Adjust for depreciation of ₦4,500,000, non-allowable entertainment of ₦1,200,000, and standard Capital Allowances of ₦7,050,000. Calculate CITA taxation tax.",
  }
];

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'solve' | 'quiz' | 'standards'>('solve');
  
  // User Profile Node Gating
  const [profile, setProfile] = useState<UserProfile>({
    name: "Learner",
    email: "",
    role: "Student",
    subscription: "Free",
    dailyLimitUsed: 0,
    dailyLimitMax: 5 // Free is capped at 5 questions per day
  });

  // User Authentication Control UI States
  const [isSignupForm, setIsSignupForm] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authDisplayName, setAuthDisplayName] = useState("");
  const [authRole, setAuthRole] = useState<'Student' | 'Intermediate' | 'Professional' | 'Administrator'>("Student");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Subscription / Billing Simulation States
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [selectedPlanForBilling, setSelectedPlanForBilling] = useState<'Student Plan' | 'Professional Plan' | null>(null);
  const [billingCardNumber, setBillingCardNumber] = useState("");
  const [billingExpiry, setBillingExpiry] = useState("");
  const [billingCvv, setBillingCvv] = useState("");
  const [billingCardName, setBillingCardName] = useState("");
  const [billingOtpCode, setBillingOtpCode] = useState("");
  const [billingStep, setBillingStep] = useState<'plan_select' | 'payment_card' | 'payment_otp' | 'payment_success'>('plan_select');
  const [billingSubmitting, setBillingSubmitting] = useState(false);

  // Firebase Auth and sync states
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [solvedProblemsHistory, setSolvedProblemsHistory] = useState<SolvedProblem[]>([]);
  const [activeFooterModal, setActiveFooterModal] = useState<'about' | 'privacy' | 'terms' | 'contact' | null>(null);

  // 1. Initial test connection on mount
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  // 2. Auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthLoading(false);

      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            const data = snap.data();
            const sub = data.subscription || "Free";
            const calculatedMax = sub === 'Professional Plan' ? 99999 : (sub === 'Student Plan' ? 30 : 5);
            setProfile({
              name: data.name || user.displayName || "User",
              email: data.email || user.email || "",
              role: data.role || "Student",
              subscription: sub,
              dailyLimitUsed: Number(data.dailyLimitUsed) || 0,
              dailyLimitMax: Number(data.dailyLimitMax) || calculatedMax
            });
          } else {
            const initialProfile: UserProfile = {
              name: user.displayName || "Learner",
              email: user.email || "",
              role: "Student",
              subscription: "Free",
              dailyLimitUsed: 0,
              dailyLimitMax: 5 // Default Free count is 5
            };
            await setDoc(userDocRef, initialProfile);
            setProfile(initialProfile);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setProfile({
          name: "Anonymous User (Guest)",
          email: "guest@ledgermind.com",
          role: "Student",
          subscription: "Free",
          dailyLimitUsed: 0,
          dailyLimitMax: 5
        });
        setSolvedProblemsHistory([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // 3. Dynamic solved problems list synchronization
  useEffect(() => {
    if (!currentUser) return;

    const problemsColRef = collection(db, 'users', currentUser.uid, 'solved_problems');
    const unsubscribe = onSnapshot(problemsColRef, (snapshot) => {
      const historyList: SolvedProblem[] = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        historyList.push({
          id: doc.id,
          question: d.question || "",
          summary: d.summary || "",
          analysis: d.analysis || "",
          journalEntries: d.journalEntries || [],
          calculations: d.calculations || [],
          standardsCited: d.standardsCited || [],
          conclusions: d.conclusions || "",
          fullResponseText: d.fullResponseText || ""
        });
      });
      setSolvedProblemsHistory(historyList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}/solved_problems`);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Background synchronize trial balance from cloud on login
  useEffect(() => {
    if (!currentUser) return;

    const colRef = collection(db, 'users', currentUser.uid, 'trial_balances');
    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      if (snapshot.size > 0) {
        const list: AccountItem[] = [];
        snapshot.forEach((doc) => {
          const d = doc.data();
          list.push({
            accountName: d.accountName,
            debit: Number(d.debit) || 0,
            credit: Number(d.credit) || 0
          });
        });
        setTrialBalanceList(list);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}/trial_balances`);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Auth helper methods
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      setAuthLoading(true);
      const res = await signInWithPopup(auth, provider);
      setAlertNotification(`Welcome back to LEDGER MIND, ${res.user.displayName || 'Learner'}! Standard cloud backups enabled.`);
      setTimeout(() => setAlertNotification(null), 5000);
    } catch (err: any) {
      console.error(err);
      setAlertNotification(`Authentication failed: ${err.message || String(err)}`);
      setTimeout(() => setAlertNotification(null), 6000);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOut(auth);
      setAlertNotification("Signed out successfully from LEDGER MIND. Cloud backups disabled.");
      setTimeout(() => setAlertNotification(null), 4000);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthError("Please provide both email and password.");
      return;
    }
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await signInWithEmailAndPassword(auth, authEmail, authPassword);
      setAlertNotification(`Welcome back, ${res.user.displayName || 'Learner'}! Standard cloud backups enabled.`);
      setTimeout(() => setAlertNotification(null), 5000);
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message;
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        friendlyMessage = "Invalid email or password combination.";
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = "The email address is invalid.";
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = "Network connectivity issue. Please check your internet connection.";
      } else if (err.message?.includes("CONFIGURATION_NOT_FOUND") || err.message?.includes("auth/operation-not-allowed")) {
        friendlyMessage = "Email/password login is not yet activated on this Firebase instance. Please login using the 'Continue with Google' button below!";
      }
      setAuthError(friendlyMessage);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleEmailSignUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword || !authDisplayName) {
      setAuthError("Please fill out all fields.");
      return;
    }
    if (authPassword.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      
      // Update firebase user profile displayName
      await updateProfile(res.user, {
        displayName: authDisplayName
      });
      
      // Create user document in Firestore manually
      const userDocRef = doc(db, 'users', res.user.uid);
      const initialProfile: UserProfile = {
        name: authDisplayName,
        email: authEmail,
        role: authRole,
        subscription: "Free",
        dailyLimitUsed: 0,
        dailyLimitMax: 5 // Default Free limit is 5
      };
      
      await setDoc(userDocRef, initialProfile);
      setProfile(initialProfile);
      
      setAlertNotification(`Welcome to LEDGER MIND, ${authDisplayName}! Select a student or professional subscription plan to benefit from wider usage.`);
      setTimeout(() => setAlertNotification(null), 8000);
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message;
      if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = "An account with this email already exists.";
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = "The email address is invalid.";
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = "The password is too weak.";
      } else if (err.message?.includes("CONFIGURATION_NOT_FOUND") || err.message?.includes("auth/operation-not-allowed")) {
        friendlyMessage = "Email/password registration is not yet enabled on this firebase instance. Please sign up instantly using the 'Continue with Google' button below!";
      }
      setAuthError(friendlyMessage);
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Profile fields updating synced automatically with Cloud Firestore
  const handleUpdateProfileField = async (updatedFields: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updatedFields };
    setProfile(newProfile);

    if (currentUser) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, updatedFields);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    }
  };

  const handleLoadSavedCase = (savedCase: SolvedProblem) => {
    setSolvedProblem(savedCase);
    setQuestionText(savedCase.question);
    setActiveTutorSolved(savedCase);
    setChatHistory([
      { role: 'model', text: `Greetings! I have restored your cloud saved case ID: ${savedCase.id}. Let me know which double-entries or IAS/IFRS clauses you want me to expand on.` }
    ]);
  };

  // Mode solver states
  const [questionText, setQuestionText] = useState("");
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string | null>(null);
  const [uploadedImageName, setUploadedImageName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [solving, setSolving] = useState(false);
  const [solvedProblem, setSolvedProblem] = useState<SolvedProblem | null>(null);
  const [errorSolve, setErrorSolve] = useState<string | null>(null);

  // Conversational AI Tutor State (Linked to Active Solved Problem)
  const [activeTutorSolved, setActiveTutorSolved] = useState<SolvedProblem | null>(null);
  const [tutorMessage, setTutorMessage] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Financial Statements states
  const [trialBalanceList, setTrialBalanceList] = useState<AccountItem[]>(INITIAL_TRIAL_BALANCE);
  const [newAccountName, setNewAccountName] = useState("");
  const [newDebit, setNewDebit] = useState<number | "">("");
  const [newCredit, setNewCredit] = useState<number | "">("");
  const [generatingStatements, setGeneratingStatements] = useState(false);
  const [statements, setStatements] = useState<FinancialStatements | null>(null);
  const [errorStatements, setErrorStatements] = useState<string | null>(null);
  const [statementViewFormat, setStatementViewFormat] = useState<'p&l' | 'position' | 'cashflow' | 'disclosure'>('p&l');

  // Multi-choice Assessment Quizzes states
  const [quizTopic, setQuizTopic] = useState<'IFRS' | 'Taxation' | 'CostAccounting'>('IFRS');
  const [quizDifficulty, setQuizDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showAnswerFeedback, setShowAnswerFeedback] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState(0);
  const [quizFeedbackBanner, setQuizFeedbackBanner] = useState<string | null>(null);

  // Standards search
  const [standardsSearchQuery, setStandardsSearchQuery] = useState("");
  const [standardsCategoryFilter, setStandardsCategoryFilter] = useState<string>("All");
  const [selectedStandardDetail, setSelectedStandardDetail] = useState<typeof ACCOUNTING_STANDARDS[0] | null>(ACCOUNTING_STANDARDS[0]);

  // Demo Notification
  const [alertNotification, setAlertNotification] = useState<string | null>("Welcome! Feel free to switch between the 'AI Problem Solver', 'Statement Builder', and 'Quiz Arena' to practice standard compliance.");

  // Automatic scrolling for chat tutor
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, tutorLoading]);

  // Sync active problem with tutor block automatically on successful solve
  useEffect(() => {
    if (solvedProblem) {
      setActiveTutorSolved(solvedProblem);
      // seed original welcome chat entry
      setChatHistory([
        { role: 'model', text: `Greetings! I am your AI Accounting Tutor. I have parsed the computed values of the scenario: "${solvedProblem.summary}". What specific standard applications, double entry debit/credit adjustments, or calculation ratios would you like me to clarify regarding this problem?` }
      ]);
    }
  }, [solvedProblem]);

  // Quick action: preset template questions in standard solver
  const handleApplyPresetQuestion = (text: string) => {
    setQuestionText(text);
    setErrorSolve(null);
  };

  // Live Trial Balance Calculation
  const totalDebits = trialBalanceList.reduce((sum, item) => sum + (Number(item.debit) || 0), 0);
  const totalCredits = trialBalanceList.reduce((sum, item) => sum + (Number(item.credit) || 0), 0);
  const balanceDifference = Math.abs(totalDebits - totalCredits);
  const isBalanced = balanceDifference < 0.01;

  // Handles simulated Excel download
  const triggerDownloadSimulation = (type: string) => {
    setAlertNotification(`Success! Excel spreadsheet working-papers containing the ${type} data have been mapped and downloaded to your workstation directory.`);
    setTimeout(() => setAlertNotification(null), 5000);
  };

  // Handles simulated PDF printable formatting
  const triggerPrintSimulation = () => {
    window.print();
  };

  // OCR simulation: User clicks simulated paper image
  const handleSelectOcrAsset = (ocrItem: typeof SAMPLE_OCR_IMAGES[0]) => {
    setQuestionText(ocrItem.textRepresentation);
    setUploadedImageName(ocrItem.name);
    setUploadedImageBase64("MOCK_BASE64_DATA"); // Triggers base64 image representation state
    setErrorSolve(null);
    setAlertNotification(`Successfully simulated OCR analysis of "${ocrItem.name}". Click the Solve and Explain button below to process this exam sheet!`);
    setTimeout(() => setAlertNotification(null), 5000);
  };

  // Generic file processor
  const processUploadedFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImageBase64(reader.result?.toString() || null);
      setUploadedImageName(file.name);
      // Extract basic name metadata to populate questionText text box if empty
      if (!questionText) {
        setQuestionText(`Explain the accounting entries and treatment for the financial data extracted from the uploaded document: ${file.name}`);
      }
      setAlertNotification(`Loaded file: "${file.name}". Click the button below to process with Google Gemini AI.`);
      setTimeout(() => setAlertNotification(null), 5000);
    };
    reader.readAsDataURL(file);
  };

  // Native input file loader
  const handleNativeFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  // Core solvers
  const handleSolveProblemEvent = async () => {
    const isPromoActive = new Date() < new Date('2026-07-07T00:44:32Z');
    if (!isPromoActive && profile.subscription !== 'Professional Plan' && profile.dailyLimitUsed >= profile.dailyLimitMax) {
      setErrorSolve(`Daily limit reached (${profile.dailyLimitMax}/${profile.dailyLimitMax} questions). Upgrade your account package now to unlock wider learning limits!`);
      // Reset billing step flow and show subscription pricing selector
      setSelectedPlanForBilling(null);
      setBillingStep('plan_select');
      setShowSubscriptionModal(true);
      return;
    }

    if (!questionText.trim() && !uploadedImageBase64) {
      setErrorSolve("Please specify a question scenario first or simulate uploading a test sheet.");
      return;
    }

    setSolving(true);
    setErrorSolve(null);
    setSolvedProblem(null);

    try {
      const response = await fetch('/api/solve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          questionText: questionText,
          imageBase64: uploadedImageBase64,
          imageMime: uploadedImageName?.endsWith('.png') ? 'image/png' : 'image/jpeg'
        })
      });

      if (!response.ok) {
        throw new Error("Target endpoint server failed. Triggering fallback solution rules.");
      }

      const data = await response.json();
      setSolvedProblem(data);
      // Consume query quota via profile-updating helper
      const newLimitUsed = Math.min(profile.dailyLimitMax, profile.dailyLimitUsed + 1);
      handleUpdateProfileField({ dailyLimitUsed: newLimitUsed });

      if (currentUser) {
        try {
          const problemId = data.id || "SOLVE_" + Math.random().toString(36).substring(2, 9).toUpperCase();
          const pDocRef = doc(db, 'users', currentUser.uid, 'solved_problems', problemId);
          await setDoc(pDocRef, {
            id: problemId,
            question: questionText || "Extracted from uploaded image",
            summary: data.summary || "",
            analysis: data.analysis || "",
            journalEntries: data.journalEntries || [],
            calculations: data.calculations || [],
            standardsCited: data.standardsCited || [],
            conclusions: data.conclusions || "",
            fullResponseText: data.fullResponseText || "",
            createdAt: serverTimestamp()
          });
        } catch (fErr) {
          handleFirestoreError(fErr, OperationType.WRITE, `users/${currentUser.uid}/solved_problems/${data.id}`);
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorSolve(err.message || "Failed to solve accounting query. Please check connectivity.");
    } finally {
      setSolving(false);
    }
  };

  // Tutor interactions
  const handleSendTutorMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!tutorMessage.trim() || !activeTutorSolved) return;

    const userMsg = tutorMessage.trim();
    setTutorMessage("");
    // Append locally
    const updatedHistory = [...chatHistory, { role: 'user' as const, text: userMsg }];
    setChatHistory(updatedHistory);
    setTutorLoading(true);

    try {
      const response = await fetch('/api/chat-tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          questionText: activeTutorSolved.question,
          solutionText: activeTutorSolved.fullResponseText || JSON.stringify(activeTutorSolved),
          history: chatHistory,
          message: userMsg
        })
      });

      if (!response.ok) {
        throw new Error("Unable to relay message to AI Tutor.");
      }

      const data = await response.json();
      setChatHistory(prev => [...prev, { role: 'model', text: data.response }]);
    } catch (err: any) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: 'model', text: "Professor's Note: I apologize, my server-side module seems momentarily occupied. However, let me restate that in accordance with double-entry principles, we debit benefits received and credit values yielded. Let's explore your statement in another way!" }]);
    } finally {
      setTutorLoading(false);
    }
  };

  // Trial Balance builders
  const handleAddTrialBalanceRow = async () => {
    if (!newAccountName.trim()) return;
    const item: AccountItem = {
      accountName: newAccountName.trim(),
      debit: Number(newDebit) || 0,
      credit: Number(newCredit) || 0
    };
    
    if (currentUser) {
      try {
        const docId = "ACC_" + newAccountName.trim().replace(/[^a-zA-Z0-9]/g, "_").toUpperCase();
        await setDoc(doc(db, 'users', currentUser.uid, 'trial_balances', docId), item);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/trial_balances`);
      }
    } else {
      setTrialBalanceList([...trialBalanceList, item]);
    }
    setNewAccountName("");
    setNewDebit("");
    setNewCredit("");
  };

  const handleDeleteTrialBalanceRow = async (index: number) => {
    const item = trialBalanceList[index];
    if (currentUser) {
      try {
        const docId = "ACC_" + item.accountName.replace(/[^a-zA-Z0-9]/g, "_").toUpperCase();
        await deleteDoc(doc(db, 'users', currentUser.uid, 'trial_balances', docId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/trial_balances/ACC_NAME`);
      }
    } else {
      setTrialBalanceList(trialBalanceList.filter((_, idx) => idx !== index));
    }
  };

  const handleLoadTrialBalanceTemplate = async (key: 'OluSons' | 'ApexCons' | 'EdoIndustries') => {
    const template = TEMPLATE_TRIAL_BALANCES[key];
    if (currentUser) {
      try {
        for (const item of template) {
          const docId = "ACC_" + item.accountName.replace(/[^a-zA-Z0-9]/g, "_").toUpperCase();
          await setDoc(doc(db, 'users', currentUser.uid, 'trial_balances', docId), {
            accountName: item.accountName,
            debit: Number(item.debit) || 0,
            credit: Number(item.credit) || 0
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/trial_balances`);
      }
    } else {
      setTrialBalanceList(template);
    }
    setAlertNotification(`Loaded prepared trial-balance template: "${key === 'OluSons' ? 'Olu & Sons' : key === 'ApexCons' ? 'Apex Consulting' : 'Edo Industries'}". This populates raw ledger rows into our Statement Generator sheet.`);
    setTimeout(() => setAlertNotification(null), 6000);
  };

  // Generate statement event
  const handleGenerateStatementsEvent = async () => {
    setGeneratingStatements(true);
    setErrorStatements(null);
    setStatements(null);

    // Business Plan restriction check (Simulating Premium Value Prop!)
    const isPromoActive = new Date() < new Date('2026-07-07T00:44:32Z');
    if (!isPromoActive && profile.subscription === 'Free') {
      setErrorStatements("Gated Feature: Free subscriptions do not support Full consolidated Financial Statement Generation. Please upgrade your profile plan to 'Student Plan' or 'Professional Plan' in the user panel at the top.");
      setGeneratingStatements(false);
      return;
    }

    try {
      const response = await fetch('/api/generate-statements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trialBalance: trialBalanceList })
      });

      if (!response.ok) {
        throw new Error("Backend classification generator failed.");
      }

      const data = await response.json();
      setStatements(data);
      setStatementViewFormat('p&l'); // Reset to default tab response
    } catch (err: any) {
      console.error(err);
      setErrorStatements(err.message || "An error occurred classifying elements of your trial balance. Check row formats.");
    } finally {
      setGeneratingStatements(false);
    }
  };

  // Quiz events
  const handleStartQuizArena = async () => {
    setGeneratingQuiz(true);
    setQuizQuestions([]);
    setCurrentQuizIndex(0);
    setSelectedAnswer(null);
    setShowAnswerFeedback(false);
    setQuizScore(0);
    setQuizAttempts(0);
    setQuizFeedbackBanner(null);

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: quizTopic, difficulty: quizDifficulty })
      });

      if (!response.ok) {
        throw new Error("Unable to contact quiz engine.");
      }

      const questions = await response.json();
      if (Array.isArray(questions) && questions.length > 0) {
        setQuizQuestions(questions);
      } else {
        // Fallback locally
        const mockQuizzes = PRESET_QUIZZES[quizTopic as keyof typeof PRESET_QUIZZES] || PRESET_QUIZZES["IFRS"];
        setQuizQuestions(mockQuizzes);
      }
    } catch (err) {
      console.warn("Quiz API failed, using cached offline quiz questions pool of standard boards.", err);
      const mockQuizzes = PRESET_QUIZZES[quizTopic as keyof typeof PRESET_QUIZZES] || PRESET_QUIZZES["IFRS"];
      setQuizQuestions(mockQuizzes);
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleAnswerSelection = (optionCode: string) => {
    if (showAnswerFeedback) return; // Prevent double clicking
    setSelectedAnswer(optionCode);
  };

  const handleSubmitQuizAnswer = () => {
    if (!selectedAnswer || !quizQuestions[currentQuizIndex]) return;

    const currentQ = quizQuestions[currentQuizIndex];
    let isCorrect = false;

    // Check if correct answer matches (handles e.g. "B" or "B." or "A")
    const cleanedSelected = selectedAnswer.charAt(0).toUpperCase();
    const cleanedCorrect = currentQ.correctAnswer ? currentQ.correctAnswer.trim().charAt(0).toUpperCase() : "";

    if (cleanedSelected === cleanedCorrect) {
      isCorrect = true;
      setQuizScore(prev => prev + 1);
      setQuizFeedbackBanner("Excellent! That answer is perfectly correct according to standard accounting standards.");
    } else {
      setQuizFeedbackBanner(`Incorrect choice. The standard compliance answer is choice ${cleanedCorrect}.`);
    }

    setQuizAttempts(prev => prev + 1);
    setShowAnswerFeedback(true);
  };

  const handleNextQuizQuestion = () => {
    setSelectedAnswer(null);
    setShowAnswerFeedback(false);
    setQuizFeedbackBanner(null);
    if (currentQuizIndex + 1 < quizQuestions.length) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      // Quiz complete!
      const pct = Math.round((quizScore / quizQuestions.length) * 100);
      setAlertNotification(`Quiz Session complete! You scored ${quizScore} out of ${quizQuestions.length} (${pct}%). Study streak updated!`);
      setTimeout(() => setAlertNotification(null), 8000);
    }
  };

  // Standards searching & filter
  const filteredStandards = ACCOUNTING_STANDARDS.filter(std => {
    const query = standardsSearchQuery.toLowerCase();
    const matchesSearch = 
      std.code.toLowerCase().includes(query) || 
      std.name.toLowerCase().includes(query) || 
      std.scope.toLowerCase().includes(query) ||
      std.keyProvisions.some(prov => prov.toLowerCase().includes(query));
    
    if (standardsCategoryFilter === 'All') {
      return matchesSearch;
    }
    return matchesSearch && std.category === standardsCategoryFilter;
  });

  if (authLoading) {
    return (
      <div id="auth-loading-spinner" className="min-h-screen flex flex-col items-center justify-center bg-[#001534] text-slate-100 antialiased font-sans">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-16 w-16 flex items-center justify-center rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 animate-pulse animate-duration-1000">
            <LedgerMindLogo className="w-12 h-12" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold tracking-wider text-white">LEDGER MIND</h2>
            <div className="flex items-center gap-1.5 justify-center">
              <span className="w-2 h-2 rounded-full bg-[#009B54] animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 rounded-full bg-[#009B54] animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 rounded-full bg-[#009B54] animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div id="auth-gate-wrapper" className="min-h-screen flex flex-col bg-[#001534] overflow-x-hidden">
        <div id="auth-gate-page" className="flex-1 flex flex-col md:flex-row bg-[#001534] text-slate-100 antialiased font-sans w-full">
        {/* Left Side: Editorial Banner inspired by logo's theme */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-[#001534] via-[#002B6D] to-[#00081a] text-white p-12 flex-col justify-between relative overflow-hidden border-r border-[#009B54]/25">
          {/* Decorative circuit diagram background shapes */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#009B54]/15 to-transparent rounded-full -translate-y-12 translate-x-12 shrink-0 pointer-events-none" />
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-white/10 backdrop-blur-md border border-white/20">
              <LedgerMindLogo className="w-9 h-9" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-wider text-white">LEDGER MIND</h2>
              <span className="text-[9px] uppercase tracking-wider font-mono bg-[#009B54] text-white px-2 py-0.5 rounded-sm font-extrabold block w-fit">RAG & IFRS Verified</span>
            </div>
          </div>

          <div className="my-auto max-w-lg space-y-6">
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              AI-Powered <span className="text-[#009B54]">Accounting</span> Intelligence
            </h1>
            <p className="text-slate-300 leading-relaxed text-sm">
              Nigeria's premier AI accounting tutor — solve IFRS problems, generate financial statements, and prepare for ICAN, ACCA, and CPA exams in one platform.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-[#009B54]/20 text-[#009B54] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Syllabus-Aligned Question RAG</h4>
                  <p className="text-xs text-slate-300 mt-0.5">Instant syllabus mappings for WAEC, ICAN, ACCA, and professional CPA courses.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-[#009B54]/20 text-[#009B54] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Statement of Position Builder</h4>
                  <p className="text-xs text-slate-300 mt-0.5">Dynamically structure raw Trial Balances into proper standard Statements of Financial Position.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-[#009B54]/20 text-[#009B54] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Intense Mock Quiz Arenas</h4>
                  <p className="text-xs text-slate-300 mt-0.5">Run structured practice exams to solidify your double-entry debits, credits, and taxation theory.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 flex items-center justify-between text-xs text-slate-400">
            <span>Powered by Gemini 3.5 Flash Model</span>
            <span>Made in Nigeria for Global Finance</span>
          </div>
        </div>

        {/* Right Side: Credentials Input Security Box */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 bg-slate-50 min-h-screen">
          <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-[0_10px_35px_rgba(0,43,109,0.08)] border border-[#002B6D]/15 relative overflow-hidden before:absolute before:top-0 before:left-0 before:right-0 before:h-1.5 before:bg-gradient-to-r before:from-[#002B6D] before:to-[#009B54]">
            
            {/* Branding Logo display for Mobile (hidden on desktop) */}
            <div className="flex md:hidden items-center gap-3 mb-6 justify-center">
              <div className="h-11 w-11 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 animate-pulse">
                <LedgerMindLogo className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-base font-extrabold tracking-tight text-slate-900">LEDGER MIND</h2>
                <div className="flex gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#002B6D]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54]"></span>
                </div>
              </div>
            </div>

            <div className="text-center mb-6">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {isSignupForm ? "Create account" : "Welcome back"}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {isSignupForm ? "Register to save academic sheets & double-entry balances" : "Continue to Ledger Mind workspace"}
              </p>
            </div>

            {/* Error notifications banner */}
            {authError && (
              <div className="mb-4 p-3 bg-red-50 text-red-900 border border-red-200 rounded-xl text-xs flex items-start gap-1.5 leading-normal">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {/* Segmented Switch: Sign In vs Sign Up */}
            <div className="grid grid-cols-2 p-1.5 bg-slate-100/80 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setIsSignupForm(false);
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                  !isSignupForm 
                    ? 'bg-[#002B6D] text-white shadow-md border-b-2 border-[#009B54]' 
                    : 'text-slate-500 hover:text-[#002B6D] hover:bg-slate-200/50'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSignupForm(true);
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                  isSignupForm 
                    ? 'bg-[#002B6D] text-white shadow-md border-b-2 border-[#009B54]' 
                    : 'text-slate-500 hover:text-[#002B6D] hover:bg-slate-200/50'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* FORM VIEW ACTIONS */}
            <form onSubmit={isSignupForm ? handleEmailSignUp : handleEmailSignIn} className="space-y-4">
              {isSignupForm && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bolaji Idris"
                    value={authDisplayName}
                    onChange={(e) => setAuthDisplayName(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#002B6D]/20 focus:border-[#002B6D] bg-slate-50 transition-all font-medium text-slate-800"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#002B6D]/20 focus:border-[#002B6D] bg-slate-50 transition-all font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#002B6D]/20 focus:border-[#002B6D] bg-slate-50 transition-all font-medium text-slate-800"
                />
              </div>

              {isSignupForm && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">Desired Role</label>
                  <select
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as any)}
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden bg-slate-50 transition-all font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="Student">Student: WAEC/NECO/GCE</option>
                    <option value="Intermediate">Intermediate: OND/HND/BSC</option>
                    <option value="Professional">Professional: ICAN/ACCA/CPA</option>
                  </select>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 px-4 bg-gradient-to-r from-[#002B6D] to-[#001740] hover:to-[#002B6D] text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-[0_4px_16px_rgba(0,155,84,0.35)] border border-transparent hover:border-[#009B54]/40 transition-all duration-300 active:scale-98 flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                {authSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing authentication credentials...</span>
                  </>
                ) : (
                  <>
                    <span>{isSignupForm ? "Sign Up Free" : "Sign In to Workspace"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            <div className="relative flex items-center justify-center my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <span className="relative px-3 bg-white text-[11px] font-bold text-slate-400 uppercase tracking-wider">Or continue with</span>
            </div>

            {/* Alternatve Google Popup */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 border border-slate-200 bg-white hover:bg-[#002B6D]/5 text-slate-700 hover:text-[#002B6D] hover:border-[#002B6D]/30 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Sign In with Google</span>
            </button>

            <p className="text-[10px] text-slate-400 text-center mt-6 leading-relaxed">
              Upon login, your daily usage quotas reset automatically. By entering the workspace, you agree to secure database backups.
            </p>
          </div>
        </div>
      </div>

      {/* Landing Page Footer */}
      <footer id="app-landing-footer" className="bg-[#000d21] border-t border-[#009B54]/20 text-slate-300 py-6 px-4 sm:px-6 lg:px-8 text-xs font-sans">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* 3-Column Image-Matched Link Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-[#009B54]/15">
            
            {/* Column 1: Product */}
            <div>
              <h3 className="font-sans font-extrabold text-white text-[11px] mb-2 tracking-tight uppercase border-b border-[#009B54]/10 pb-1">
                Product
              </h3>
              <ul className="space-y-1.5 text-slate-300 font-medium text-[11px]">
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>AI Problem Solver</span>
                </li>
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Financial Statement Builder</span>
                </li>
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Quiz Arena</span>
                </li>
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Standards Library</span>
                </li>
              </ul>
            </div>

            {/* Column 2: Standards Covered */}
            <div>
              <h3 className="font-sans font-extrabold text-white text-[11px] mb-2 tracking-tight uppercase border-b border-[#009B54]/10 pb-1">
                Standards Covered
              </h3>
              <ul className="space-y-1.5 text-slate-300 font-medium text-[11px]">
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>IFRS / IAS References</span>
                </li>
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>ISA (Audit Standards)</span>
                </li>
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>IPSAS (Public Sector)</span>
                </li>
                <li className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Nigerian Tax (CITA / VAT)</span>
                </li>
              </ul>
            </div>

            {/* Column 3: Legal & Support */}
            <div>
              <h3 className="font-sans font-extrabold text-white text-[11px] mb-2 tracking-tight uppercase border-b border-[#009B54]/10 pb-1">
                Legal & Support
              </h3>
              <ul className="space-y-1.5 text-slate-300 font-medium text-[11px]">
                <li 
                  onClick={() => setActiveFooterModal('about')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>About LEDGER MIND</span>
                </li>
                <li 
                  onClick={() => setActiveFooterModal('privacy')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Privacy Policy</span>
                </li>
                <li 
                  onClick={() => setActiveFooterModal('terms')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Terms of Use</span>
                </li>
                <li 
                  onClick={() => setActiveFooterModal('contact')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Contact Us</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Copyright, Built for, and Educational Disclaimer section */}
          <div className="text-center text-slate-400 space-y-1 text-[10px] leading-relaxed max-w-3xl mx-auto">
            <p className="font-sans font-bold text-white text-[11px] tracking-wide">
              © 2026 LEDGER MIND. All rights reserved.
            </p>
            <p className="text-slate-300 font-medium">
              Built for West African accounting professionals and students.
            </p>
            <p className="text-slate-500 italic text-[9px]">
              AI outputs are for educational purposes only and do not constitute professional advice.
            </p>
          </div>

        </div>
      </footer>
    </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased selection:bg-slate-200">
      
      {/* Top Banner Warning or Notification */}
      {alertNotification && (
        <div id="alert-banner-top" className="bg-gradient-to-r from-[#002B6D] via-[#001534] to-[#002B6D] text-white text-xs px-4 py-3 sticky top-0 z-50 flex items-center justify-between border-b border-[#009B54]/30 shadow-lg">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#009B54] shrink-0 animate-pulse" />
            <p className="font-medium">{alertNotification}</p>
          </div>
          <button 
            id="btn-close-alert"
            onClick={() => setAlertNotification(null)} 
            className="text-white/60 hover:text-white ml-4 text-sm px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Professional Header navigation */}
      <header id="app-main-header" className="bg-white border-b border-[#002B6D]/10 sticky top-0 z-40 shadow-xs relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-gradient-to-r after:from-[#002B6D]/5 after:via-[#009B54]/25 after:to-[#002B6D]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Headline */}
          <div className="flex items-center gap-3.5">
            <div id="app-branding-logo" className="h-12 w-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-50 to-white hover:from-[#002B6D]/5 hover:to-[#009B54]/5 border border-[#002B6D]/10 hover:border-[#009B54]/30 hover:scale-105 transition-all duration-300 shadow-2xs">
              <LedgerMindLogo className="w-11 h-11" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900 font-sans">LEDGER MIND</h1>
                <span className="bg-[#009B54] text-white text-[9px] uppercase tracking-wider font-mono font-extrabold px-2 py-0.5 rounded-sm shadow-2xs border border-[#009B54]">RAG & IFRS Verified</span>
              </div>
              <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <span className="text-[#009B54] font-black">•</span>
                Solving and teaching double-entry compliance in real-time
                <span className="text-[#009B54] font-black">•</span>
              </p>
            </div>
          </div>

          {/* User Gating Controller Section (Simulating Role & Sub Gating) */}
          <div id="user-tier-control-card" className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 p-1.5 px-2.5 rounded-xl text-xs">
            <div className="flex items-center gap-2">
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="User profile" className="w-8 h-8 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
              ) : (
                <div className="h-8 w-8 rounded-full flex items-center justify-center bg-slate-200 text-slate-700 font-bold uppercase shrink-0">
                  {profile.name.charAt(0)}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1">
                  <p className="font-bold text-slate-800 truncate max-w-[120px]">{profile.name}</p>
                  {currentUser && (
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1 rounded-sm uppercase tracking-wider">Synced</span>
                  )}
                </div>
                <div className="flex gap-1 mt-0.5">
                  {/* Select Role */}
                  <select 
                    id="select-user-role"
                    value={profile.role} 
                    onChange={(e) => handleUpdateProfileField({ role: e.target.value as any })}
                    className="bg-white px-1 py-0.5 border border-slate-200 rounded text-[10px] font-semibold text-slate-600 focus:outline-hidden cursor-pointer"
                  >
                    <option value="Student">Student: WAEC/NECO/GCE</option>
                    <option value="Intermediate">Intermediate: OND/HND/BSC</option>
                    <option value="Professional">Professional: ICAN/ACCA/CPA</option>
                  </select>

                  {/* Dynamic Pricing Tier Badge & Mockup Manager */}
                  {new Date() < new Date('2026-07-07T00:44:32Z') ? (
                    <span 
                      id="badge-tier-pill-promo"
                      className="px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-extrabold bg-[#009B54]/15 text-[#009B54] border border-[#009B54]/35 animate-pulse"
                    >
                      🎉 PROMO: ALL-ACCESS
                    </span>
                  ) : (
                    <span 
                      id="badge-tier-pill"
                      className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-extrabold ${
                        profile.subscription === 'Professional Plan' 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                          : profile.subscription === 'Student Plan'
                            ? 'bg-blue-100 text-[#002B6D] border border-blue-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {profile.subscription === 'Professional Plan' ? 'Professional' : profile.subscription === 'Student Plan' ? 'Student Plan' : 'Free Account'}
                    </span>
                  )}

                  <button
                    id="btn-open-pricing-manager"
                    onClick={() => {
                      setSelectedPlanForBilling(null);
                      setBillingStep('plan_select');
                      setShowSubscriptionModal(true);
                    }}
                    className="bg-[#009B54] hover:bg-[#007F43] text-white font-mono font-bold text-[9px] uppercase px-2.5 py-1 rounded-md cursor-pointer transition-all shadow-xs hover:scale-102"
                  >
                    Manage Plan
                  </button>
                </div>
              </div>
            </div>
            
            <div className="h-8 w-px bg-slate-200 mx-1" />

            <div className="flex items-center">
              {currentUser ? (
                <button
                  id="btn-google-signout"
                  onClick={handleGoogleSignOut}
                  className="bg-slate-200 hover:bg-slate-300 transition-colors text-slate-700 font-semibold px-2 py-1 rounded-md text-[10px] cursor-pointer"
                >
                  Sign Out
                </button>
              ) : (
                <button
                  id="btn-google-signin"
                  onClick={handleGoogleSignIn}
                  className="bg-[#002B6D] border border-transparent hover:bg-[#001D4B] transition-all shadow-md text-white font-bold px-2.5 py-1 rounded-md text-[10px] flex items-center gap-1 cursor-pointer hover:scale-103 active:scale-97"
                >
                  <Sparkles className="w-3 h-3 text-[#009B54] shrink-0" />
                  Backup
                </button>
              )}
            </div>

            <div className="text-[11px] font-mono leading-tight">
              <div className="flex items-center justify-between gap-1 text-slate-500">
                <span>Quota:</span>
                {new Date() < new Date('2026-07-07T00:44:32Z') ? (
                  <span className="font-bold text-[#009B54] bg-[#009B54]/10 px-1 rounded">Unlimited (Promo)</span>
                ) : (
                  <span className="font-bold text-slate-950">{profile.dailyLimitUsed}/{profile.dailyLimitMax}</span>
                )}
              </div>
              <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-gradient-to-r from-[#002B6D] to-[#009B54] h-full rounded-full" 
                  style={{ width: `${new Date() < new Date('2026-07-07T00:44:32Z') ? 0 : Math.round((profile.dailyLimitUsed / profile.dailyLimitMax) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100">
          <nav id="navbar-modules" className="flex md:space-x-8 overflow-x-auto py-1 scrollbar-none" aria-label="Tabs">
            <button
              id="tab-solver"
              onClick={() => setActiveTab('solve')}
              className={`flex items-space-x-2 py-3 px-3 border-b-2 font-semibold text-xs tracking-wide shrink-0 transition-all ${
                activeTab === 'solve'
                  ? 'border-[#009B54] text-[#002B6D] bg-[#002B6D]/5 font-extrabold rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-[#002B6D] hover:border-[#002B6D]/20'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#009B54]" />
                <span>AI PROBLEM SOLVER & TUTOR</span>
              </div>
            </button>

            <button
              id="tab-quiz"
              onClick={() => setActiveTab('quiz')}
              className={`flex items-space-x-2 py-3 px-3 border-b-2 font-semibold text-xs tracking-wide shrink-0 transition-all ${
                activeTab === 'quiz'
                  ? 'border-[#009B54] text-[#002B6D] bg-[#002B6D]/5 font-extrabold rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-[#002B6D] hover:border-[#002B6D]/20'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#009B54]" />
                <span>PRACTICE QUIZ ARENA</span>
              </div>
            </button>

            <button
              id="tab-standards"
              onClick={() => setActiveTab('standards')}
              className={`flex items-space-x-2 py-3 px-3 border-b-2 font-semibold text-xs tracking-wide shrink-0 transition-all ${
                activeTab === 'standards'
                  ? 'border-[#009B54] text-[#002B6D] bg-[#002B6D]/5 font-extrabold rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-[#002B6D] hover:border-[#002B6D]/20'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#009B54]" />
                <span>STANDARDS LIBRARIES</span>
              </div>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Areas based on tabs */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* TAB 1: AI PROBLEM SOLVER & TUTOR */}
        {activeTab === 'solve' && (
          <div id="module-solver-view" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Side: Question Form & Solved Output */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Problem input block */}
              <div id="card-problem-input" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-100 rounded-lg">
                      <Calculator className="w-4 h-4 text-slate-700" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Accounting Scenario Solver</h2>
                      <p className="text-xs text-slate-500">Provide an assignment description, narrative or past paper problem below.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-md px-2 py-1">
                    <Flame className="w-3.5 h-3.5 text-amber-600" />
                    <span className="text-[10px] font-semibold text-amber-800">CITA / IAS / IFRS Ready</span>
                  </div>
                </div>

                {/* Preset suggestions helper pills */}
                <div className="mb-4">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Preset Question Scenarios:</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button 
                      id="pill-preset-depr"
                      onClick={() => handleApplyPresetQuestion("Olu & Sons Ltd purchased a manufacturing machine on January 1, 2024, for ₦10,000,000. Setup and installation cost ₦1,500,000. Dismantling costs at the end of the machine's 5-year useful life are estimated at present value ₦500,000. Calculated depreciation using a 30% Reducing Balance rate. Provide the initial cost determination, journal entries for acquisition, and the carrying value at the end of Year 1 and Year 2.")}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded px-2 py-1 text-[10px] font-medium text-slate-600 transition-colors text-left"
                    >
                      ₦12m Machine (IAS 16 Depreciation)
                    </button>
                    <button 
                      id="pill-preset-rev"
                      onClick={() => handleApplyPresetQuestion("Apex Tech solutions enters a 1-year contract to supply specialized accounting software for $120,000 in total. Standalone prices are: Software license ($80,000), API custom Integration ($30,000), and support ($40,000). Show transaction price allocation and initial journal entries under IFRS 15.")}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded px-2 py-1 text-[10px] font-medium text-slate-600 transition-colors text-left"
                    >
                      $120k Software Bundle (IFRS 15 Revenue)
                    </button>
                    <button 
                      id="pill-preset-tax"
                      onClick={() => handleApplyPresetQuestion("Edo Industries recorded net profit before tax of ₦45,000,000. In P&L, depreciation charged is ₦4,500,000, entertainment non-allowable is ₦1,200,000, and claimable capital allowance calculations total ₦7,050,000. Compute adjusted profit and Nigerian CITA Tax for Year ended December 31, 2024.")}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded px-2 py-1 text-[10px] font-medium text-slate-600 transition-colors text-left"
                    >
                      ₦45m Income (Nigerian CITA Corporate Tax)
                    </button>
                  </div>
                </div>

                {/* Text area */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Detailed Scenario Description</label>
                    <textarea
                      id="textarea-solve-question"
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder="e.g. Olu purchased equipment on Credit for $25,000... or upload/drag an exam sheet image/document below to extract and analyze."
                      className="w-full text-slate-950 font-normal text-sm min-h-[140px] p-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50/30"
                    />
                  </div>

                  {/* File Upload Zone with Drag & Drop */}
                  <div
                    id="dropzone-solve-file"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        processUploadedFile(file);
                      }
                    }}
                    className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
                      isDragging 
                        ? 'border-emerald-500 bg-emerald-50/50 scale-[1.01]' 
                        : 'border-slate-200/95 bg-slate-50/35 hover:border-slate-350 hover:bg-slate-50/55'
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className={`p-3 rounded-full transition-colors ${isDragging ? 'bg-emerald-110 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                        <Upload className="w-5 h-5 animate-bounce" />
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-700">
                          Drag and drop your document here, or <label className="text-emerald-700 hover:text-emerald-850 hover:underline cursor-pointer font-extrabold">browse files<input 
                            type="file" 
                            accept="image/*" 
                            id="input-file-ocr-dragdrop"
                            onChange={handleNativeFileUpload} 
                            className="hidden" 
                          /></label>
                        </p>
                        <p className="text-[10px] text-slate-400">Supports photos (PNG, JPG) or exam papers. Analyzed with Google Gemini Vision API.</p>
                      </div>
                    </div>

                    {uploadedImageName && (
                      <div className="mt-4 flex items-center justify-between bg-emerald-50 border border-emerald-100 p-2.5 rounded-lg text-emerald-800 text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="truncate max-w-[200px] sm:max-w-[300px]">Loaded: <strong>{uploadedImageName}</strong> (Ready)</span>
                        </div>
                        <button 
                          type="button"
                          id="btn-remove-ocr-img"
                          onClick={() => {
                            setUploadedImageName(null);
                            setUploadedImageBase64(null);
                          }}
                          className="text-emerald-700 hover:text-emerald-950 px-1.5 py-0.5 font-bold font-mono transition-colors cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Solve Action & Error Banner */}
                <div className="mt-4 flex items-center justify-between gap-4">
                  {errorSolve && (
                    <div className="text-xs text-rose-700 bg-rose-50 border border-rose-100 px-3 py-2 rounded-lg flex items-center gap-1 w-full sm:w-auto">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorSolve}</span>
                    </div>
                  )}

                  <div className="ml-auto flex gap-2">
                    {solvedProblem && (
                      <button
                        id="btn-print-active-solve"
                        onClick={triggerPrintSimulation}
                        className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Print Workings</span>
                      </button>
                    )}
                    
                     <button
                      id="btn-solve-action"
                      disabled={solving}
                      onClick={handleSolveProblemEvent}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        solving 
                          ? 'bg-slate-400 cursor-not-allowed' 
                          : 'bg-gradient-to-r from-[#002B6D] to-[#013e9a] hover:from-[#013e9a] hover:to-[#002B6D] hover:shadow-[0_4px_14px_rgba(0,155,84,0.3)] hover:border-[#009B54]/40 border border-transparent hover:-translate-y-0.5'
                      }`}
                    >
                      {solving ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>AI COMPLIANCE BOOKKEEPING...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-[#009B54]" />
                          <span>SOLVE AND CITE STANDARDS</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Saved cases cloud history */}
              {solvedProblemsHistory.length > 0 && (
                <div id="solved-history-sidebar" className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <History className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Cloud Saved Audit Files ({solvedProblemsHistory.length})</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[145px] overflow-y-auto pr-1">
                    {solvedProblemsHistory.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-2 hover:bg-slate-50 border border-slate-100 rounded-lg text-left transition-all bg-white shadow-2xs">
                        <button
                          id={`btn-load-history-${item.id}`}
                          onClick={() => handleLoadSavedCase(item)}
                          className="flex-1 text-left truncate cursor-pointer mr-2 pr-2"
                        >
                          <div className="text-[11px] font-bold text-slate-800 truncate">{item.question}</div>
                          <div className="text-[9px] font-mono font-medium text-slate-400 mt-0.5 uppercase">ID: {item.id} • {item.standardsCited?.[0]?.code || "IAS"}</div>
                        </button>
                        
                        <button
                          id={`btn-delete-history-${item.id}`}
                          onClick={async () => {
                            if (currentUser) {
                              try {
                                await deleteDoc(doc(db, 'users', currentUser.uid, 'solved_problems', item.id));
                              } catch (err) {
                                handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/solved_problems/${item.id}`);
                              }
                            }
                          }}
                          className="text-slate-300 hover:text-red-500 rounded p-1 text-[10px] cursor-pointer"
                          title="Delete case"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Solved Output Section */}
              {solving && (
                <div id="solver-processing-skeleton" className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-sm animate-pulse">
                  <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                    <RefreshCw className="w-5 h-5 text-slate-400 animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Processing transaction ledger structures...</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                      Our Gemini RAG Accounting intelligence is parsing IFRS definitions, calculating depreciation adjustments, and matching national tax parameters.
                    </p>
                  </div>
                  <div className="space-y-2 mt-4 max-w-md mx-auto">
                    <div className="h-2 bg-slate-100 rounded-full" />
                    <div className="h-2 bg-slate-100 rounded-full w-5/6 mx-auto" />
                    <div className="h-2 bg-slate-100 rounded-full w-4/6 mx-auto" />
                  </div>
                </div>
              )}

              {solvedProblem && (
                <div id="card-solved-problem-output" className="space-y-6">
                  
                  {/* Solution block Header */}
                  <div className="bg-gradient-to-br from-[#002B6D] via-[#002B6D] to-[#001534] text-white rounded-2xl p-5 border border-[#009B54]/35 shadow-md">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-[#009B54] shrink-0" />
                      <div>
                        <div className="text-[10px] tracking-widest font-mono text-[#009B54] font-bold uppercase">Report Status: Balanced & Approved</div>
                        <h3 className="text-sm font-extrabold tracking-tight mt-0.5">ID Ref: {solvedProblem.id}</h3>
                      </div>
                    </div>
                    
                    <div className="h-px bg-white/10 my-4" />

                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-white/50 block font-mono">Academic Executive Summary</span>
                      <p className="text-xs text-slate-100 mt-1 font-medium italic">"{solvedProblem.summary}"</p>
                    </div>
                  </div>

                  {/* Narrative Technical Analysis block */}
                  <div id="card-solved-analysis" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 mb-2 font-mono">Concept Technical Treatment Analysis</h4>
                    <p className="text-xs text-slate-700 leading-relaxed font-serif">{solvedProblem.analysis}</p>
                  </div>

                  {/* Calculations breakdown block */}
                  <div id="card-solved-calculations" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 mb-3 font-mono">Verification Workings & Formulas</h4>
                    
                    <div className="space-y-4">
                      {solvedProblem.calculations && solvedProblem.calculations.map((calc, i) => (
                        <div key={i} className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 text-xs">
                          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2 mb-2">
                            <span className="font-bold text-slate-900">{calc.title}</span>
                            <span className="text-[10px] font-mono text-slate-400 font-semibold">{calc.description}</span>
                          </div>
                          <ul className="space-y-1 text-slate-600 font-mono text-[11px]">
                            {calc.steps && calc.steps.map((st, j) => (
                              <li key={j} className="flex items-start gap-1">
                                <span className="text-slate-400">▪</span>
                                <div>{st}</div>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">COMPUTED VALUE: </span>
                            <span className="text-sm font-mono font-extrabold text-slate-950 bg-white border border-slate-200/60 rounded px-2 py-0.5 ml-1">{calc.result}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Standard double journal entries */}
                  <div id="card-solved-double-entry" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                      <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 font-mono">General Journal Entries Ledger Presentation</h4>
                      <span className="text-[10px] font-mono font-bold text-slate-500">IAS 1 Accrual Framework</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase text-[10px]">
                            <th className="py-2 px-3 text-left">Accounts Ledger Details</th>
                            <th className="py-2 px-3 text-right w-28">Debit (₦/$)</th>
                            <th className="py-2 px-3 text-right w-28">Credit (₦/$)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {solvedProblem.journalEntries && solvedProblem.journalEntries.map((je, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/40">
                              <td className="py-2.5 px-3">
                                {/* If credit, we indent slightly for professional format */}
                                <div className={`${(je.credit && !je.debit) ? 'pl-6 font-medium text-slate-700' : 'font-semibold text-slate-950'}`}>
                                  {je.accountName}
                                </div>
                                {je.descriptionLine && (
                                  <div className="text-[10px] text-slate-400 mt-0.5 italic">{je.descriptionLine}</div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right text-slate-900">
                                {je.debit !== null && je.debit !== undefined ? Number(je.debit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ""}
                              </td>
                              <td className="py-2.5 px-3 text-right text-slate-900">
                                {je.credit !== null && je.credit !== undefined ? Number(je.credit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ""}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Citing standards block */}
                  <div id="card-solved-citations" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 mb-3 font-mono">Regulatory Framework Citations Covered</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {solvedProblem.standardsCited && solvedProblem.standardsCited.map((cit, idx) => (
                        <div key={idx} className="border border-slate-100/85 p-3.5 rounded-xl bg-slate-50/50">
                          <div className="flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-slate-800 shrink-0" />
                            <span className="font-extrabold text-xs text-slate-900">{cit.code} - {cit.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 lines-clamp-2 leading-normal">
                            <strong>Provision:</strong> {cit.provision}
                          </p>
                          <div className="mt-2 text-[11px] bg-white rounded p-2 border border-slate-200/50 text-slate-700">
                            <strong>Trigger Application:</strong> {cit.applicationReason}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Solved Conclusions */}
                  <div id="card-solved-conclusion" className="bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-xl p-4 text-xs flex gap-2">
                    <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-emerald-950 uppercase text-[10px] block font-mono">Audit Conclusion Statement</span>
                      <p className="mt-1 leading-relaxed font-serif text-emerald-900">{solvedProblem.conclusions}</p>
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Right Side: Professor / AI Accounting Tutor Chat panel */}
            <div className="lg:col-span-5 space-y-6">
              <div id="card-tutor-sidecar" className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[650px] sticky top-20">
                
                {/* Tutor Header */}
                <div className="p-4 border-b border-slate-200 bg-slate-900 text-white rounded-t-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-amber-400 text-slate-900 rounded-lg flex items-center justify-center font-extrabold text-sm">
                      👨‍🏫
                    </div>
                    <div>
                      <div className="text-[10px] tracking-wider text-amber-300 font-extrabold uppercase font-mono">Academic Tutor</div>
                      <h3 className="font-bold text-xs text-white">AI Accounting Professor</h3>
                    </div>
                  </div>
                  <span className="bg-white/10 text-white/80 font-mono text-[9px] px-2 py-0.5 rounded">
                    {activeTutorSolved ? `Scenario Active: ${activeTutorSolved.id}` : 'Idle Status'}
                  </span>
                </div>

                {/* Sub banner of solved metadata linking */}
                <div className="bg-slate-50 border-b border-slate-200 p-2.5 text-[11px] text-slate-600">
                  {activeTutorSolved ? (
                    <div className="flex items-center justify-between">
                      <p className="truncate mr-2">Discussing: <strong>{activeTutorSolved.summary}</strong></p>
                      <button 
                        id="btn-switch-solve-context"
                        onClick={() => {
                          setAlertNotification("Reloaded first introductory session question context");
                          setTimeout(() => setAlertNotification(null), 3000);
                        }} 
                        className="text-slate-900 underline font-bold shrink-0 cursor-pointer"
                      >
                        Reset Thread
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Solve an entry on the left to start tutoring with specific calculations.</span>
                    </div>
                  )}
                </div>

                {/* Chat Message Box list */}
                <div id="tutor-chat-messages" className="flex-1 overflow-y-auto p-4 space-y-3 font-normal text-xs leading-normal">
                  {chatHistory.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`p-3 rounded-xl max-w-[85%] ${
                        msg.role === 'user' 
                          ? 'bg-slate-900 text-white rounded-tr-none text-left' 
                          : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200 text-left'
                      }`}>
                        {/* Print helper to identify roles inside text */}
                        <div className="text-[9px] uppercase tracking-wider opacity-60 font-mono font-bold mb-1">
                          {msg.role === 'user' ? 'Student' : 'AI Professor'}
                        </div>
                        <p className="whitespace-pre-line leading-relaxed text-xs">{msg.text}</p>
                      </div>
                    </div>
                  ))}

                  {tutorLoading && (
                    <div className="flex justify-start">
                      <div className="p-3 rounded-xl bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200 text-left max-w-[85%] animate-pulse space-y-2">
                        <span className="text-[9px] uppercase tracking-wider opacity-60 font-mono font-bold">AI Professor is writing calculations...</span>
                        <div className="h-2 bg-slate-200 rounded-full w-24"></div>
                        <div className="h-2 bg-slate-200 rounded-full w-40"></div>
                      </div>
                    </div>
                  )}

                  {/* Empty Slate if no active solved scenario is seeded */}
                  {chatHistory.length === 0 && (
                    <div className="text-center py-20 text-slate-400">
                      <MessageSquare className="w-10 h-10 mx-auto text-slate-300 opacity-70 mb-2" />
                      <p className="font-semibold text-xs text-slate-500">No active discussion chat thread.</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mx-auto">Click 'Solve and Cite Standards' on a question on the left to activate your personalized AI Accounting tutor.</p>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* Input form */}
                <form id="tutor-message-form" onSubmit={handleSendTutorMessage} className="p-3 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="input-tutor-message"
                      value={tutorMessage}
                      disabled={!activeTutorSolved || tutorLoading}
                      onChange={(e) => setTutorMessage(e.target.value)}
                      placeholder={activeTutorSolved ? "Ask the AI Professor a question, e.g. Why did you Debit..." : "Please solve a question first to chat."}
                      className="flex-1 bg-white border border-slate-200 rounded-lg text-xs px-3 focus:outline-none focus:ring-1 focus:ring-slate-900 text-slate-950 font-normal"
                    />
                    <button
                      type="submit"
                      id="btn-send-tutor-msg"
                      disabled={!activeTutorSolved || !tutorMessage.trim() || tutorLoading}
                      className="bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-bold hover:bg-slate-850 disabled:bg-slate-300 gap-1 flex items-center cursor-pointer transition-colors"
                    >
                      <span>Ask</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 text-center font-medium font-sans">
                    ICAN, ACCA & IFRS standard compliant tutoring.
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRACTICE QUIZ ARENA */}
        {activeTab === 'quiz' && (
          <div id="module-quiz-view" className="max-w-3xl mx-auto space-y-6">
            
            {/* Top Config selection card */}
            <div id="card-quiz-settings animate-fadeIn" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-4 gap-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-slate-900 text-amber-300 rounded-lg">
                    <Award className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-widest text-slate-950">Accredited Accountant Quiz Arena</h2>
                    <p className="text-xs text-slate-500">Test your compliance skills with mock questions matching ICAN, ACCA or CPA boards.</p>
                  </div>
                </div>

                {/* Study Streak indicator */}
                <div className="flex items-center gap-1 bg-amber-50 text-amber-800 px-3 py-1 rounded-full text-xs font-extrabold border border-amber-200 self-start sm:self-auto shadow-2xs">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span>3 Day Study Streak! 🔥</span>
                </div>
              </div>

              {/* Selection widgets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider font-extrabold text-slate-400 block mb-1.5 font-mono">Select Practice Focus:</label>
                  <select 
                    id="select-quiz-topic"
                    value={quizTopic} 
                    onChange={(e) => setQuizTopic(e.target.value as any)}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-950 text-xs p-2.5 rounded-lg focus:outline-none"
                  >
                    <option value="IFRS">IFRS Frameworks (IAS 2, IAS 16, IFRS 15, IFRS 16)</option>
                    <option value="Taxation">Corporate Taxation (Nigeria CITA, VAT & WHT)</option>
                    <option value="CostAccounting">Management Accounting (CVP, Variances, BEP)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider font-extrabold text-slate-400 block mb-1.5 font-mono">Assessed Exam Level:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                      <button
                        key={level}
                        id={`btn-difficulty-${level.toLowerCase()}`}
                        type="button"
                        onClick={() => setQuizDifficulty(level as any)}
                        className={`py-2 text-xs font-bold rounded-lg border transition-all truncate text-center cursor-pointer ${
                          quizDifficulty === level
                            ? 'bg-slate-950 text-white border-slate-950 shadow-xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feature restriction gating warning badge if any */}
              {new Date() < new Date('2026-07-07T00:44:32Z') ? (
                <div className="mt-4 p-3 bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs rounded-xl flex items-start gap-1.5 leading-normal">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>🎉 Promotion month active:</strong>
                    <p className="mt-0.5">Corporate subscription plans are suspended for 30 days. Gemini's real-time custom question generators are completely unlocked for free for all accounts! (Runs until July 7, 2026).</p>
                  </div>
                </div>
              ) : (
                profile.subscription === 'Free' && (
                  <div className="mt-4 p-3 bg-amber-50 text-amber-900 border border-amber-200 text-xs rounded-xl flex items-start gap-1.5 leading-normal">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Plan Subscription notice:</strong>
                      <p className="mt-0.5">As a Free user, generated Quiz exercises fall back to pre-seeded exam pools. Upgrade to **Student Plan** to trigger Gemini's real-time custom question generators!</p>
                    </div>
                  </div>
                )
              )}

              {/* Start button trigger */}
              <div className="mt-4 text-right">
                <button
                  type="button"
                  id="btn-trigger-quiz-generation"
                  onClick={handleStartQuizArena}
                  disabled={generatingQuiz}
                  className="bg-slate-900 hover:bg-slate-850 text-white font-bold py-2.5 px-6 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:-translate-y-0.5 text-center"
                >
                  {generatingQuiz ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>PREPARING COGNITIVE QUIZ SHEET...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>START REVENUE & ACCRUAL EVALUATION</span>
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Quiz Card Rendering Area */}
            {quizQuestions.length > 0 && (
              <div id="card-active-quiz" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6">
                
                {/* Active index status bar */}
                <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">
                    CONFORMANCE METRIC: {currentQuizIndex + 1} OF {quizQuestions.length}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-700">
                    Running Score: <strong className="text-emerald-800 text-sm ml-0.5">{quizScore}</strong> correct
                  </span>
                </div>

                {/* Score Summary if Complete */}
                {currentQuizIndex >= quizQuestions.length && (
                  <div className="text-center py-6">
                    <Check className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h4>QUIZ SESSION CLOSED</h4>
                  </div>
                )}

                {quizQuestions[currentQuizIndex] && (
                  <div className="space-y-4">
                    
                    {/* Standard Cited scope indicator */}
                    <div className="flex items-center gap-1.5 text-[10px] text-amber-800 bg-amber-50 border border-amber-100 rounded px-2 py-0.5 inline-flex font-mono font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>RAG GOVERNOR: {quizQuestions[currentQuizIndex].standardsCited}</span>
                    </div>

                    {/* Question Prompt */}
                    <h3 className="text-sm font-bold text-slate-900 leading-relaxed font-sans">{quizQuestions[currentQuizIndex].question}</h3>

                    {/* Choices radio lists */}
                    <div className="space-y-2 mt-4">
                      {quizQuestions[currentQuizIndex].options && quizQuestions[currentQuizIndex].options.map((option, keyIdx) => {
                        const optionCode = option.charAt(0).toUpperCase(); // usually "A", "B", "C", or "D"
                        const isSelected = selectedAnswer === optionCode;
                        
                        return (
                          <button
                            key={keyIdx}
                            id={`btn-quiz-option-${keyIdx}`}
                            onClick={() => handleAnswerSelection(optionCode)}
                            disabled={showAnswerFeedback}
                            className={`w-full text-left p-3.5 rounded-lg border text-xs leading-normal transition-all flex items-start gap-2.5 ${
                              isSelected 
                                ? 'border-slate-950 bg-slate-50 font-semibold' 
                                : 'border-slate-200 bg-transparent hover:bg-slate-50/40'
                            }`}
                          >
                            <div className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                              isSelected ? 'border-slate-900 text-slate-900 bg-slate-900 text-[6px]' : 'border-slate-355 bg-white'
                            }`}>
                              {isSelected && <div className="h-2 w-2 bg-amber-300 rounded-full" />}
                            </div>
                            <span className="text-slate-800 font-normal">{option}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Actions feedback button */}
                    <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-4 gap-3">
                      
                      {quizFeedbackBanner ? (
                        <div className={`text-xs px-3 py-2 rounded-xl flex items-start gap-1 w-full sm:max-w-lg leading-normal ${
                          quizFeedbackBanner.toLowerCase().includes('excellent') || quizFeedbackBanner.toLowerCase().includes('perfectly')
                            ? 'bg-emerald-50 text-emerald-950 border border-emerald-100'
                            : 'bg-amber-50 text-amber-955 border border-amber-100'
                        }`}>
                          <div className="shrink-0 mt-0.5 text-sm">
                            {quizFeedbackBanner.toLowerCase().includes('excellent') ? '🎉' : '💡'}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 leading-none">{quizFeedbackBanner.toLowerCase().includes('excellent') ? 'Correct!' : 'Notice Guidance'}</p>
                            <p className="mt-0.5 font-medium text-slate-700">{quizQuestions[currentQuizIndex].explanation}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 font-medium">Select an option above to submit.</div>
                      )}

                      <div className="sm:ml-auto shrink-0 self-end sm:self-auto">
                        {!showAnswerFeedback ? (
                          <button
                            type="button"
                            id="btn-submit-answer"
                            onClick={handleSubmitQuizAnswer}
                            disabled={!selectedAnswer}
                            className="bg-slate-900 text-white hover:bg-slate-850 px-5 py-2.5 rounded-xl text-xs font-bold disabled:bg-slate-300 disabled:cursor-not-allowed cursor-pointer shadow-md"
                          >
                            Grade Answer
                          </button>
                        ) : (
                          <button
                            type="button"
                            id="btn-next-quiz-question"
                            onClick={handleNextQuizQuestion}
                            className="bg-slate-900 text-white hover:bg-slate-850 px-5 py-2.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1 shadow-md hover:-translate-y-0.2"
                          >
                            <span>Next Question</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* TAB 4: STANDARDS INTELLIGENCE LIBRARY */}
        {activeTab === 'standards' && (
          <div id="module-standards-view" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Standards search index catalog */}
            <div className="lg:col-span-4 space-y-6">
              <div id="card-standards-search" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest">Accounting Standards Library</h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">Reference key international IAS/IFRS rules and national tax frameworks in one index.</p>
                </div>

                {/* Search Bar */}
                <div id="search-bar-standards" className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    id="input-standards-search-index"
                    value={standardsSearchQuery}
                    onChange={(e) => setStandardsSearchQuery(e.target.value)}
                    placeholder="Search standards or provisions..."
                    className="w-full text-xs hover:border-slate-350 bg-slate-50 text-slate-950 font-normal p-2.5 pl-9 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                {/* Categories Filter list */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 block font-mono">Filter Standard Frameworks:</span>
                  <div className="flex flex-wrap gap-1">
                    {['All', 'International', 'Audit', 'Public Sector', 'Nigerian Regulatory'].map((cat) => (
                      <button
                        key={cat}
                        id={`btn-filter-${cat.toLowerCase().replace(' ', '-')}`}
                        onClick={() => setStandardsCategoryFilter(cat)}
                        className={`text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer ${
                          standardsCategoryFilter === cat 
                            ? 'bg-slate-900 text-white' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Standards Listing */}
              <div className="max-h-[380px] overflow-y-auto space-y-2 border border-slate-200 bg-white rounded-xl p-3 shadow-xs">
                {filteredStandards.map((std, idx) => (
                  <button
                    key={idx}
                    id={`btn-standard-select-${idx}`}
                    onClick={() => {
                      setSelectedStandardDetail(std);
                      setAlertNotification(`Inspecting standard: ${std.code} - ${std.name}`);
                      setTimeout(() => setAlertNotification(null), 3000);
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-all flex items-start justify-between gap-2.5 ${
                      selectedStandardDetail?.code === std.code 
                        ? 'border-slate-900 bg-slate-50/50 shadow-2xs' 
                        : 'border-slate-200/50 bg-transparent hover:bg-slate-50/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-extrabold">
                        <span className="text-slate-950">{std.code}</span>
                        <span className="text-slate-300">|</span>
                        <span className="bg-slate-100 text-slate-600 px-1 py-0.2 rounded uppercase tracking-wider">{std.category}</span>
                      </div>
                      <p className="font-bold text-xs text-slate-900 leading-tight mt-1 truncate max-w-[200px]">{std.name}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 self-center" />
                  </button>
                ))}

                {filteredStandards.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-400 font-medium">No standards found matching query. Try typing 'revenue' or 'IAS'.</div>
                )}
              </div>
            </div>

            {/* Right Column: Dynamic selected standard provision examiner card */}
            <div className="lg:col-span-8">
              {selectedStandardDetail ? (
                <div id="card-standard-details" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                  
                  {/* Detailed Standard Header banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-slate-900 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                        ⚖️
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-extrabold">
                          GOVERNING ACCOUNTING LAW
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-900">{selectedStandardDetail.code} - {selectedStandardDetail.name}</h3>
                      </div>
                    </div>

                    <span className="bg-slate-100 text-slate-800 text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded font-mono self-start sm:self-auto">
                      Category: {selectedStandardDetail.category}
                    </span>
                  </div>

                  {/* Operational scope card */}
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 block font-mono">Official Scope of Standard:</span>
                      <p className="text-xs text-slate-700 leading-relaxed font-serif mt-1 italic">
                        "{selectedStandardDetail.scope}"
                      </p>
                    </div>

                    {/* Bullet provisions details */}
                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 block mb-2 font-mono">Main Provisions & Compliance Guidelines:</span>
                      <div className="space-y-2.5">
                        {selectedStandardDetail.keyProvisions.map((provision, i) => (
                          <div key={i} className="flex gap-2.5 p-3 rounded-xl border border-slate-100/80 bg-slate-50/50 text-xs">
                            <div className="h-5 w-5 bg-white border border-slate-200 rounded-full flex items-center justify-center font-mono font-bold text-[10px] text-slate-600 shrink-0 mt-0.5">
                              {i + 1}
                            </div>
                            <p className="text-slate-800 leading-relaxed font-normal">{provision}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick solve example linking based on knowledge base matching standard code */}
                    {KNOWLEDGE_BASE.some(kb => kb.standards.some(st => st.includes(selectedStandardDetail.code))) && (
                      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono font-extrabold uppercase text-slate-500">Related Past Exam Exercises:</span>
                          <span className="bg-white border border-slate-200 text-slate-700 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold">RAG Reference Seeding</span>
                        </div>
                        
                        {KNOWLEDGE_BASE.filter(kb => kb.standards.some(st => st.includes(selectedStandardDetail.code))).map((kb, idx) => (
                          <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-lg border border-slate-100 mb-2 last:mb-0">
                            <div>
                              <div className="font-extrabold text-[10px] text-amber-700 font-mono tracking-wider">
                                {kb.source} EXAM QUESTION
                              </div>
                              <p className="font-bold text-xs text-slate-900 mt-0.5 leading-tight">{kb.title}</p>
                            </div>

                            <button
                              id={`btn-solve-kb-item-${idx}`}
                              type="button"
                              onClick={() => {
                                setQuestionText(kb.question);
                                setSolvedProblem(null);
                                setActiveTab('solve');
                                handleSolveProblemEvent();
                                setAlertNotification(`Applied pasture template topic: ${kb.topic}! Running standard RAG accounting solving sequence.`);
                                setTimeout(() => setAlertNotification(null), 5000);
                              }}
                              className="text-white bg-slate-900 hover:bg-slate-850 px-3 py-1.5 text-[11px] font-bold rounded-lg shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <span>Apply & Solve</span>
                              <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400">
                  Select a standard in the left catalog to examine the official presentation specifications.
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* Professional standard footer */}
      <footer id="app-main-footer" className="bg-gradient-to-b from-[#001534] to-[#000d21] border-t border-[#009B54]/30 text-slate-300 py-6 px-4 sm:px-6 lg:px-8 mt-12 text-xs">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* 3-Column Image-Matched Link Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-[#009B54]/15">
            
            {/* Column 1: Product */}
            <div>
              <h3 className="font-sans font-extrabold text-white text-[11px] mb-2 tracking-tight uppercase border-b border-[#009B54]/10 pb-1">
                Product
              </h3>
              <ul className="space-y-1.5 text-slate-300 font-medium text-[11px]">
                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('solve');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>AI Problem Solver</span>
                </li>

                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('quiz');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Quiz Arena</span>
                </li>
                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('standards');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Standards Library</span>
                </li>
              </ul>
            </div>

            {/* Column 2: Standards Covered */}
            <div>
              <h3 className="font-sans font-extrabold text-white text-[11px] mb-2 tracking-tight uppercase border-b border-[#009B54]/10 pb-1">
                Standards Covered
              </h3>
              <ul className="space-y-1.5 text-slate-300 font-medium text-[11px]">
                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('standards');
                    setStandardsCategoryFilter('All');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>IFRS / IAS References</span>
                </li>
                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('standards');
                    setStandardsCategoryFilter('Audit');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>ISA (Audit Standards)</span>
                </li>
                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('standards');
                    setStandardsCategoryFilter('Public Sector');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>IPSAS (Public Sector)</span>
                </li>
                <li 
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                  onClick={() => {
                    setActiveTab('standards');
                    setStandardsCategoryFilter('Nigerian Regulatory');
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Nigerian Tax (CITA / VAT)</span>
                </li>
              </ul>
            </div>

            {/* Column 3: Legal & Support */}
            <div>
              <h3 className="font-sans font-extrabold text-white text-[11px] mb-2 tracking-tight uppercase border-b border-[#009B54]/10 pb-1">
                Legal & Support
              </h3>
              <ul className="space-y-1.5 text-slate-300 font-medium text-[11px]">
                <li 
                  onClick={() => setActiveFooterModal('about')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>About LEDGER MIND</span>
                </li>
                <li 
                  onClick={() => setActiveFooterModal('privacy')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Privacy Policy</span>
                </li>
                <li 
                  onClick={() => setActiveFooterModal('terms')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Terms of Use</span>
                </li>
                <li 
                  onClick={() => setActiveFooterModal('contact')}
                  className="flex items-center gap-2.5 group cursor-pointer hover:text-white transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009B54] group-hover:scale-125 transition-transform duration-300 shrink-0" />
                  <span>Contact Us</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Copyright, Built for, and Educational Disclaimer section */}
          <div className="text-center text-slate-400 space-y-1 text-[10px] leading-relaxed max-w-3xl mx-auto">
            <p className="font-sans font-bold text-white text-[11px] tracking-wide">
              © 2026 LEDGER MIND. All rights reserved.
            </p>
            <p className="text-slate-300 font-medium">
              Built for West African accounting professionals and students.
            </p>
            <p className="text-slate-500 italic text-[9px]">
              AI outputs are for educational purposes only and do not constitute professional advice.
            </p>
          </div>

        </div>
      </footer>

      {/* 4. CHOOSE YOUR PLAN & SECURE CHECKOUT MODAL OVERLAY */}
      {showSubscriptionModal && (
        <div id="subscription-modal-wrapper" className="fixed inset-0 z-55 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div 
            id="subscription-modal-card" 
            className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 transition-all duration-300 relative flex flex-col md:flex-row min-h-[500px]"
          >
            {/* Close Modal Button */}
            <button
              id="btn-close-sub-modal"
              onClick={() => {
                setShowSubscriptionModal(false);
                setSelectedPlanForBilling(null);
                setBillingStep('plan_select');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 p-2 rounded-full cursor-pointer transition-colors z-10 font-bold"
            >
              ✕
            </button>

            {billingStep === 'plan_select' && (
              <div className="w-full p-8 flex flex-col justify-between">
                <div>
                  <div className="text-center mb-8">
                    <span className="bg-[#009B54]/10 text-[#009B54] text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full">Ledger Mind Plans</span>
                    <h2 className="text-2xl font-extrabold text-slate-900 mt-2 font-sans">Flexible Subscription Tiers</h2>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">Select the Student or Professional license to fit your double-entry compliance and syllabus needs in West Africa.</p>
                  </div>

                  {new Date() < new Date('2026-07-07T00:44:32Z') && (
                    <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-extrabold text-[#002B6D] uppercase tracking-wider">🎉 Subscription Plans Suspended (30-Day Open Access)</h4>
                        <p className="text-[11px] text-slate-600 mt-1 leading-normal">
                          All standard paywalls and limits are suspended for 30 days! Professional plan benefits (unlimited questions, full financial statement generators, and custom evaluation quizzes) are completely <strong>unlocked for free</strong> for all accounts until July 7, 2026. Enjoy!
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* PLAN A: FREE ACCOUNT */}
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-between relative overflow-hidden group">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-sm font-extrabold text-slate-800 font-sans uppercase">Free Account</h3>
                          <span className="bg-slate-200 text-slate-700 text-[8px] font-extrabold font-mono px-1.5 py-0.5 rounded">Active</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">Standard practice level</p>
                        <div className="my-4">
                          <span className="text-2xl font-black text-slate-900">₦0</span>
                          <span className="text-xs text-slate-400 font-medium"> / Month</span>
                        </div>
                        
                        <div className="h-px bg-slate-200 my-4" />
                        
                        <ul className="space-y-3 text-[11px] text-slate-500">
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-slate-400 stroke-[3]" />
                            <span><strong>5</strong> Daily solving limits</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-slate-400 stroke-[3]" />
                            <span>Pre-seeded practice quizzes</span>
                          </li>
                          <li className="flex items-center gap-2 text-slate-400 line-through">
                            <span>IFRS statement visualizer Gated</span>
                          </li>
                          <li className="flex items-center gap-2 text-slate-400 line-through">
                            <span>Priority RAG assistance Gated</span>
                          </li>
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          handleUpdateProfileField({ subscription: 'Free', dailyLimitMax: 5 });
                          setAlertNotification("Switched back to Free Account. Premium statement features and custom quiz generation have been gated.");
                          setTimeout(() => setAlertNotification(null), 6000);
                          setShowSubscriptionModal(false);
                        }}
                        className="w-full mt-6 py-2 bg-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-300 transition-all cursor-pointer text-center"
                      >
                        {profile.subscription === 'Free' ? 'Current Tier' : 'Downgrade to Free'}
                      </button>
                    </div>

                    {/* PLAN B: STUDENT PLAN */}
                    <div className="bg-blue-50/50 p-6 rounded-2xl border-2 border-[#002B6D] flex flex-col justify-between relative overflow-hidden group">
                      <div className="absolute top-0 right-0 bg-[#002B6D] text-white text-[8px] uppercase font-bold px-3 py-1 rounded-bl-xl tracking-wide">
                        Syllabus Special
                      </div>
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-sm font-extrabold text-[#002B6D] font-sans uppercase">Student Plan</h3>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">Perfect for ICAN / ACCA / CPA</p>
                        <div className="my-4">
                          <span className="text-2xl font-black text-slate-900 font-mono">₦4,500</span>
                          <span className="text-xs text-slate-400 font-medium"> / Month</span>
                        </div>
                        
                        <div className="h-px bg-slate-200 my-4" />
                        
                        <ul className="space-y-3 text-[11px] text-slate-600">
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span><strong>30</strong> Daily solving questions</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span>AI dynamic custom quiz generator</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span>Full Financial Statement builder</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span>West African corporate tax formulas</span>
                          </li>
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanForBilling('Student Plan');
                          setBillingStep('payment_card');
                          setBillingCardNumber("");
                          setBillingExpiry("");
                          setBillingCvv("");
                          setBillingCardName("");
                        }}
                        className="w-full mt-6 py-2.5 bg-[#002B6D] text-white font-bold text-xs rounded-xl hover:bg-[#001D4B] transition-all shadow-md cursor-pointer text-center group-hover:scale-[1.02]"
                      >
                        {profile.subscription === 'Student Plan' ? 'Keep Subscription' : 'Subscribe for ₦4,500'}
                      </button>
                    </div>

                    {/* PLAN C: PROFESSIONAL PLAN */}
                    <div className="bg-emerald-50/20 p-6 rounded-2xl border border-emerald-200 flex flex-col justify-between relative overflow-hidden group">
                      <div className="absolute top-0 right-0 bg-[#009B54] text-white text-[8px] uppercase font-bold px-3 py-1 rounded-bl-xl tracking-wide">
                        Unlimited Power
                      </div>
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-sm font-extrabold text-[#009B54] font-sans uppercase">Pro Plan</h3>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">For Auditors, CFOs & Analysts</p>
                        <div className="my-4">
                          <span className="text-2xl font-black text-slate-900 font-mono">₦10,000</span>
                          <span className="text-xs text-slate-400 font-medium"> / Month</span>
                        </div>
                        
                        <div className="h-px bg-slate-200 my-4" />
                        
                        <ul className="space-y-3 text-[11px] text-slate-600">
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span><strong>Unlimited</strong> daily questions</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span>Advanced IFRS compliance RAG</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span>Consolidated accounting wizards</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#009B54] stroke-[3]" />
                            <span>Custom trial balance adjustments</span>
                          </li>
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanForBilling('Professional Plan');
                          setBillingStep('payment_card');
                          setBillingCardNumber("");
                          setBillingExpiry("");
                          setBillingCvv("");
                          setBillingCardName("");
                        }}
                        className="w-full mt-6 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all shadow-md cursor-pointer text-center group-hover:scale-[1.02]"
                      >
                        {profile.subscription === 'Professional Plan' ? 'Keep Subscription' : 'Subscribe for ₦10,000'}
                      </button>
                    </div>

                  </div>
                </div>

                <div className="mt-8 text-center text-[10px] text-slate-400 font-mono flex items-center justify-center gap-2">
                  <span>🔒 Sandbox SSL Compliant</span>
                  <span>▪</span>
                  <span>Supported payment methods: Mastercard, Visa, Verve (Nigeria)</span>
                </div>
              </div>
            )}

            {/* MOCK BILLING FLOW: CARD DETAILS ENTRY VIEW */}
            {billingStep === 'payment_card' && selectedPlanForBilling && (
              <div className="w-full p-8 flex flex-col md:flex-row gap-6">
                
                {/* Billing Summary Box */}
                <div className="w-full md:w-2/5 bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transaction Summary</h3>
                    <div className="mt-4">
                      <span className="text-xs font-mono font-bold bg-[#002B6D]/10 text-[#002B6D] px-2 py-1 rounded">LEDGER MIND PAY</span>
                      <h4 className="text-base font-extrabold text-slate-900 mt-3 font-sans uppercase">{selectedPlanForBilling}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Automated trial accounting & mock ICAN testing tools</p>
                    </div>

                    <div className="h-px bg-slate-200 my-4" />

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Plan Rate:</span>
                        <span className="font-bold">{selectedPlanForBilling === 'Student Plan' ? '₦4,500.00' : '₦10,000.00'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Duration:</span>
                        <span className="font-bold">30 Days (Renewable)</span>
                      </div>
                      <div className="flex justify-between text-emerald-700 font-semibold bg-emerald-50 p-2 rounded-lg">
                        <span>VAT Adjustments (0%):</span>
                        <span>₦0.00</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-slate-800">TOTAL DUE:</span>
                      <span className="text-xl font-black text-slate-900">{selectedPlanForBilling === 'Student Plan' ? '₦4,500.00' : '₦10,000.00'}</span>
                    </div>
                  </div>
                </div>

                {/* Mastercard / Visa Details input */}
                <div className="w-full md:w-3/5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4 justify-between">
                      <h3 className="text-sm font-bold text-slate-900 font-sans">Payment Details (Secure Gateway)</h3>
                      <div className="flex gap-1.5 opacity-80 scale-90">
                        <div className="bg-white border border-slate-200 p-0.5 px-1.5 rounded font-mono text-[8px] font-extrabold text-blue-900">VISA</div>
                        <div className="bg-white border border-slate-200 p-0.5 px-1.5 rounded font-mono text-[8px] font-extrabold text-red-700">MC</div>
                        <div className="bg-[#009B54] text-white p-0.5 px-1.5 rounded font-mono text-[8px] font-extrabold">VERVE</div>
                      </div>
                    </div>

                    <div className="bg-[#002B6D] text-white p-5 rounded-2xl mb-4 relative overflow-hidden shadow-md font-mono text-xs max-w-sm mx-auto">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-[#009B54]/20 rounded-full translate-x-8 -translate-y-8" />
                      <div className="flex justify-between items-center z-10 relative">
                        <span className="font-bold text-[9px] tracking-widest text-[#009B54]">SANDBOX SIMULATOR</span>
                        <span className="text-sm tracking-tighter italic">LedgerCard</span>
                      </div>
                      <div className="mt-8 text-sm tracking-wider font-semibold z-10 relative">
                        {billingCardNumber ? billingCardNumber : "•••• •••• •••• ••••"}
                      </div>
                      <div className="flex justify-between mt-4 text-[9px] font-medium z-10 relative">
                        <div>
                          <p className="text-blue-200 uppercase">Cardholder</p>
                          <p className="font-bold text-white uppercase mt-0.5">{billingCardName ? billingCardName : "e.g. Bolaji Idris"}</p>
                        </div>
                        <div>
                          <p className="text-blue-200 uppercase">Expiry</p>
                          <p className="font-bold text-white mt-0.5">{billingExpiry ? billingExpiry : "MM/YY"}</p>
                        </div>
                        <div>
                          <p className="text-blue-200 uppercase">CVV</p>
                          <p className="font-bold text-white mt-0.5">{billingCvv ? billingCvv : "•••"}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Bolaji Idris"
                          maxLength={32}
                          value={billingCardName}
                          onChange={(e) => setBillingCardName(e.target.value)}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-hidden font-medium text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Card Number</label>
                        <input
                          type="text"
                          placeholder="5061 0000 0000 0000"
                          maxLength={19}
                          value={billingCardNumber}
                          onChange={(e) => {
                            // Basic spacer formatting code helper
                            let v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                            let matches = v.match(/\d{4,16}/g);
                            let match = matches && matches[0] || v;
                            let parts = [];
                            for (let i = 0, len = match.length; i < len; i += 4) {
                              parts.push(match.substring(i, i + 4));
                            }
                            if (parts.length > 0) {
                              setBillingCardNumber(parts.join(' '));
                            } else {
                              setBillingCardNumber(v);
                            }
                          }}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-hidden font-mono text-slate-800"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Expiry Date</label>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            maxLength={5}
                            value={billingExpiry}
                            onChange={(e) => {
                              let v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                              if (v.length >= 2) {
                                setBillingExpiry(v.substring(0, 2) + '/' + v.substring(2, 4));
                              } else {
                                setBillingExpiry(v);
                              }
                            }}
                            className="w-full text-xs px-3 py-2 border border-[#002B6D]/20 hover:border-[#002B6D]/40 rounded-xl focus:outline-hidden font-mono text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">CVV Code</label>
                          <input
                            type="password"
                            placeholder="123"
                            maxLength={3}
                            value={billingCvv}
                            onChange={(e) => setBillingCvv(e.target.value.replace(/[^0-9]/g, ''))}
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-hidden font-mono text-slate-800"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setBillingStep('plan_select')}
                      className="w-1/3 py-2 border border-slate-200 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all text-center cursor-pointer text-slate-600 hover:text-slate-800"
                    >
                      Plans catalog
                    </button>
                    <button
                      type="button"
                      disabled={billingSubmitting || !billingCardNumber || !billingCardName || !billingExpiry || !billingCvv}
                      onClick={() => {
                        setBillingSubmitting(true);
                        setTimeout(() => {
                          setBillingSubmitting(false);
                          setBillingStep('payment_otp');
                          setBillingOtpCode("");
                        }, 2000);
                      }}
                      className="w-2/3 py-2.5 bg-[#009B54] hover:bg-[#007F43] active:scale-98 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
                    >
                      {billingSubmitting ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Contacting payment token server...</span>
                        </>
                      ) : (
                        <>
                          <span>Pay {selectedPlanForBilling === 'Student Plan' ? '₦4,500.00' : '₦10,000.00'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* OTP SECURE VERIFICATION STEP */}
            {billingStep === 'payment_otp' && selectedPlanForBilling && (
              <div className="w-full p-8 flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-800 border border-blue-200 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6 shrink-0" />
                </div>
                
                <h3 className="text-base font-bold text-slate-900 font-sans">Two-Factor Authentication</h3>
                <p className="text-xs text-slate-500 mt-2">To complete standard double-entry authorization, please input the 6-digit dynamic passcode (OTP) transmitted to your cell phone.</p>
                
                <div className="my-6 w-full">
                  <input
                    type="text"
                    placeholder="e.g. 556708"
                    maxLength={6}
                    value={billingOtpCode}
                    onChange={(e) => setBillingOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className="text-center w-full max-w-[200px] text-lg font-mono font-extrabold tracking-widest px-4 py-3 border-2 border-[#002B6D] rounded-xl focus:outline-hidden text-slate-900 bg-slate-50 shadow-inner"
                  />
                  <p className="text-[10px] text-slate-400 font-mono mt-2">Passcode is sandbox-authorized: type any 6 digits to verify.</p>
                </div>

                <div className="w-full flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setBillingStep('payment_card');
                      setBillingSubmitting(false);
                    }}
                    className="w-1/3 py-2 border border-slate-200 hover:bg-slate-100 text-xs text-slate-600 font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Go back
                  </button>
                  <button
                    type="button"
                    disabled={billingSubmitting || billingOtpCode.length < 4}
                    onClick={() => {
                      setBillingSubmitting(true);
                      setTimeout(() => {
                        setBillingSubmitting(false);
                        setBillingStep('payment_success');
                      }, 2000);
                    }}
                    className="w-2/3 py-2.5 bg-[#002B6D] hover:bg-[#001D4B] text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
                  >
                    {billingSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Authorizing dynamic sync...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Subscribe</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* TRANSACTION SUCCESS VIEWER CELEBRATION */}
            {billingStep === 'payment_success' && selectedPlanForBilling && (
              <div className="w-full p-8 flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-800 border-2 border-emerald-300 flex items-center justify-center mb-4 shadow-lg scale-110 animate-bounce">
                  <Check className="w-9 h-9 stroke-[4]" />
                </div>

                <div className="scale-95 space-y-1">
                  <span className="bg-[#009B54]/10 text-[#009B54] text-[10px] uppercase tracking-wider font-mono font-extrabold px-2.5 py-0.5 rounded-full">Payment Received</span>
                  <h3 className="text-xl font-extrabold text-slate-900 font-sans">WORKSPACE UPGRADED!</h3>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Your dynamic workspace has been upgraded to the <strong>{selectedPlanForBilling}</strong> tier. You are successfully synced!
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 my-6 w-full text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tier:</span>
                    <span className="font-extrabold text-slate-900 uppercase">{selectedPlanForBilling}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">Limits Assigned:</span>
                    <span className="font-bold text-[#009B54]">
                      {selectedPlanForBilling === 'Professional Plan' ? 'Unlimited Questions / Day' : '30 Questions / Day'}
                    </span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">Naira Charged:</span>
                    <span className="font-bold text-slate-950">
                      {selectedPlanForBilling === 'Student Plan' ? '₦4,500.00 NGN' : '₦10,000.00 NGN'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const finalLimitMax = selectedPlanForBilling === 'Professional Plan' ? 99999 : 30;
                    try {
                      await handleUpdateProfileField({
                        subscription: selectedPlanForBilling,
                        dailyLimitMax: finalLimitMax
                      });
                      setAlertNotification(`Completed upgrading to ${selectedPlanForBilling}! Wider daily limitations are unlocked!`);
                      setTimeout(() => setAlertNotification(null), 7000);
                    } catch (fErr) {
                      console.error("Firestore sync error: ", fErr);
                    } finally {
                      setShowSubscriptionModal(false);
                      setSelectedPlanForBilling(null);
                      setBillingStep('plan_select');
                    }
                  }}
                  className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all hover:scale-[1.01] active:scale-99"
                >
                  Return to Workspace
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FOOTER INFORMATIONAL MODALS */}
      {activeFooterModal && (
        <div id="footer-info-modal-wrapper" className="fixed inset-0 z-55 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div 
            id="footer-info-modal-card" 
            className="bg-[#001534] border border-[#009B54]/30 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden text-slate-200 relative flex flex-col max-h-[85vh]"
          >
            {/* Close Modal Button */}
            <button
              id="btn-close-footer-modal"
              onClick={() => setActiveFooterModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-700/80 w-8 h-8 rounded-full cursor-pointer transition-colors z-10 font-bold flex items-center justify-center"
            >
              ✕
            </button>

            {/* Header */}
            <div className="bg-gradient-to-r from-[#002B6D] to-[#001534] p-6 border-b border-[#009B54]/20">
              <div className="flex items-center gap-3">
                <LedgerMindLogo className="w-8 h-8" />
                <div>
                  <h2 className="text-xl font-extrabold text-white tracking-tight uppercase">
                    {activeFooterModal === 'about' && 'About LEDGER MIND'}
                    {activeFooterModal === 'privacy' && 'Privacy Policy'}
                    {activeFooterModal === 'terms' && 'Terms of Use'}
                    {activeFooterModal === 'contact' && 'Contact Us'}
                  </h2>
                  <p className="text-[10px] text-slate-400 tracking-wider uppercase font-mono">
                    Official Information & Compliance Registry
                  </p>
                </div>
              </div>
            </div>

            {/* Scrollable Content Body */}
            <div className="overflow-y-auto p-8 space-y-6 text-slate-300 text-xs sm:text-sm leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
              
              {/* 1. ABOUT LEDGER MIND CONTENT */}
              {activeFooterModal === 'about' && (
                <div className="space-y-4">
                  <p className="text-slate-200 text-sm font-medium">
                    LEDGER MIND is an AI-powered accounting education and compliance platform built for students, professionals, and organisations navigating the complexities of financial reporting standards across West Africa and beyond.
                  </p>

                  <div>
                    <h3 className="text-sm font-extrabold text-white uppercase border-b border-[#009B54]/20 pb-1 mb-2">
                      What We Do
                    </h3>
                    <p className="mb-2 text-slate-400">
                      LEDGER MIND combines the power of large language model AI with a curated, standards-aligned knowledge base to help users:
                    </p>
                    <ul className="space-y-2 list-disc pl-5">
                      <li>
                        <strong>Solve accounting problems</strong> with step-by-step journal entries, calculations, and cited standards
                      </li>

                      <li>
                        <strong>Prepare for professional examinations</strong> with AI-generated and curated quizzes mapped to ICAN, ACCA, CPA, and WAEC syllabuses
                      </li>
                      <li>
                        <strong>Reference authoritative standards</strong> across IFRS, IAS, ISA, IPSAS, and Nigerian regulatory frameworks including CITA and VAT Act
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-white uppercase border-b border-[#009B54]/20 pb-1 mb-2">
                      Who We Serve
                    </h3>
                    <p className="mb-2 text-slate-400">
                      LEDGER MIND is designed for:
                    </p>
                    <ul className="space-y-2 list-disc pl-5">
                      <li>
                        <strong>Students</strong> preparing for ICAN, ACCA, CPA, or WAEC professional and academic examinations
                      </li>
                      <li>
                        <strong>Finance professionals</strong> — including auditors, CFOs, financial analysts, and management accountants — who need fast, reliable standards compliance checks
                      </li>
                      <li>
                        <strong>Educators and institutions</strong> seeking structured, standard-referenced accounting practice tools
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-white uppercase border-b border-[#009B54]/20 pb-1 mb-2">
                      Our Standards Coverage
                    </h3>
                    <p className="mb-2 text-slate-400">
                      The platform covers international and regional frameworks, including:
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 list-disc pl-5 mt-1">
                      <li>IAS 1, IAS 2, IAS 16, IFRS 9, IFRS 15, IFRS 16</li>
                      <li>ISA 315 (Audit Risk Assessment)</li>
                      <li>IPSAS 1 (Public Sector)</li>
                      <li>Nigerian Regulatory: CITA, WHT & VAT Act</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-white uppercase border-b border-[#009B54]/20 pb-1 mb-2">
                      Technology
                    </h3>
                    <p className="text-slate-300">
                      LEDGER MIND is built on React with a Node.js/Express backend, powered by Google's Gemini AI API for dynamic problem-solving and quiz generation. User data and solved problem history are stored securely in Firebase Firestore, with role-based access control enforced at the database rules level.
                    </p>
                  </div>
                </div>
              )}

              {/* 2. PRIVACY POLICY CONTENT */}
              {activeFooterModal === 'privacy' && (
                <div className="space-y-4">
                  <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-1 mb-4">
                    <div className="text-xs text-slate-400 font-mono">EFFECTIVE DATE: June 2026</div>
                    <div className="text-xs text-slate-400 font-mono">LAST UPDATED: June 2026</div>
                  </div>

                  <p className="text-slate-200">
                    LEDGER MIND ("we", "us", or "our") is committed to protecting the privacy of our users. This Privacy Policy explains what data we collect, how we use it, and your rights as a user of our platform.
                  </p>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white">1. Information We Collect</h3>
                    
                    <div className="pl-3 space-y-2">
                      <h4 className="font-bold text-slate-200">a) Account Information</h4>
                      <p>When you register for LEDGER MIND, we collect:</p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>Your display name</li>
                        <li>Your email address</li>
                        <li>Your chosen role (Student or Professional)</li>
                        <li>Authentication credentials managed via Google Firebase Authentication (including optional Google Sign-In)</li>
                      </ul>

                      <h4 className="font-bold text-slate-200 mt-2">b) Usage Data</h4>
                      <p>To provide and improve the service, we collect:</p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>Accounting questions you submit to the AI solver</li>
                        <li>Saved solved problem records and trial balance entries stored in your personal workspace</li>
                        <li>Daily usage counts (questions solved per day)</li>
                        <li>Your subscription tier and billing status</li>
                      </ul>

                      <h4 className="font-bold text-slate-200 mt-2">c) Payment Information</h4>
                      <p>When you subscribe to a paid plan, payment details (card number, expiry, CVV) are processed in a sandboxed payment flow. We do not store raw card data on our servers. Payment records are limited to plan type and transaction confirmation.</p>

                      <h4 className="font-bold text-slate-200 mt-2">d) Technical Data</h4>
                      <p>Standard technical data may be collected, including browser type, device information, and session logs, for security and performance monitoring purposes.</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">2. How We Use Your Information</h3>
                    <p>We use your data to:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Create and manage your account</li>
                      <li>Deliver AI-powered accounting solutions and quiz content</li>
                      <li>Enforce daily usage limits based on your subscription plan</li>
                      <li>Maintain your problem history and trial balances across sessions</li>
                      <li>Process subscription upgrades and billing</li>
                      <li>Send important account-related notifications</li>
                      <li>Improve platform accuracy and AI performance</li>
                    </ul>
                    <p className="mt-1">We do not sell, rent, or share your personal data with third parties for marketing purposes.</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">3. Data Storage and Security</h3>
                    <p>
                      Your personal data is stored in Google Firebase Firestore, protected by server-side security rules that enforce strict user-level isolation. Key protections include:
                    </p>
                    <ul className="list-disc pl-5 space-y-1 block">
                      <li>Each user can only read and write their own profile, solved problems, and trial balances</li>
                      <li>User data paths are bound to authenticated user IDs and cannot be accessed by other users</li>
                      <li>Server-authoritative timestamps prevent history tampering</li>
                      <li>Input validation rules guard against data injection and abuse</li>
                    </ul>
                    <p className="mt-1">
                      Despite these measures, no system is completely invulnerable. We encourage users to protect their login credentials and report any suspected security issues promptly.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">4. Data Retention</h3>
                    <p>
                      Your account data is retained for as long as your account is active. Solved problems and trial balance records are stored indefinitely unless you delete them. If you close your account, we will delete your personal data within 30 days, except where retention is required by law.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">5. Third-Party Services</h3>
                    <p>LEDGER MIND uses the following third-party services which have their own privacy policies:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Google Firebase (authentication and database): <span className="text-[#009B54] underline break-all">https://firebase.google.com/support/privacy</span></li>
                      <li>Google Gemini API (AI inference): <span className="text-[#009B54] underline break-all">https://ai.google.dev/terms</span></li>
                    </ul>
                    <p className="mt-1">Submitted problem text may be processed by Google's AI infrastructure to generate responses.</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">6. Cookies and Sessions</h3>
                    <p>
                      LEDGER MIND uses session cookies to maintain your authenticated state. We do not use third-party tracking cookies or advertising cookies.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">7. Your Rights</h3>
                    <p>You have the right to:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Access the personal data we hold about you</li>
                      <li>Correct inaccurate data</li>
                      <li>Request deletion of your account and associated data</li>
                      <li>Withdraw consent to data processing (this will require account deletion)</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">8. Children's Privacy</h3>
                    <p>
                      LEDGER MIND is not intended for users under the age of 13. We do not knowingly collect data from children. If you believe a child has registered, please contact us and we will remove the account.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">9. Changes to This Policy</h3>
                    <p>
                      We may update this Privacy Policy from time to time. Material changes will be communicated via a notice on the platform. Continued use of LEDGER MIND after changes are published constitutes acceptance of the updated terms.
                    </p>
                  </div>
                </div>
              )}

              {/* 3. TERMS OF USE CONTENT */}
              {activeFooterModal === 'terms' && (
                <div className="space-y-4">
                  <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-1 mb-4">
                    <div className="text-xs text-slate-400 font-mono">EFFECTIVE DATE: June 2026</div>
                    <div className="text-xs text-slate-400 font-mono">LAST UPDATED: June 2026</div>
                  </div>

                  <p className="text-slate-200">
                    Please read these Terms of Use carefully before using LEDGER MIND. By accessing or using the platform, you agree to be bound by these terms.
                  </p>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">1. Acceptance of Terms</h3>
                    <p>By creating an account or using any feature of LEDGER MIND, you agree to these Terms of Use and our Privacy Policy. If you do not agree, do not use the platform.</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">2. Description of Service</h3>
                    <p>LEDGER MIND provides AI-assisted accounting education tools, including:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>An AI problem solver for accounting and financial reporting questions</li>
                      <li>A financial statement builder</li>
                      <li>A quiz and examination preparation module</li>
                      <li>A standards reference library</li>
                    </ul>
                    <p className="mt-1">The platform is intended for educational and professional development purposes only.</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">3. Account Registration</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>You must provide accurate, current information when registering</li>
                      <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                      <li>You must notify us immediately of any unauthorised use of your account</li>
                      <li>One account per user; creating duplicate or fraudulent accounts is prohibited</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">4. Subscription Plans and Payments</h3>
                    <p className="mb-2">LEDGER MIND offers the following subscription tiers:</p>
                    
                    <div className="overflow-x-auto border border-[#009B54]/20 rounded-xl">
                      <table className="min-w-full text-left text-xs divide-y divide-slate-800">
                        <thead className="bg-[#002B6D]/40 text-white font-extrabold uppercase font-mono">
                          <tr>
                            <th className="p-3">Plan</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Daily Limit</th>
                            <th className="p-3">Key Features</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 bg-slate-900/10">
                          <tr>
                            <td className="p-3 font-bold text-white">Free</td>
                            <td className="p-3">₦0 / month</td>
                            <td className="p-3">5 questions/day</td>
                            <td className="p-3">Pre-seeded quizzes, basic AI solver</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-bold text-emerald-400">Student Plan</td>
                            <td className="p-3">₦4,500 / month</td>
                            <td className="p-3">30 questions/day</td>
                            <td className="p-3">Dynamic AI quizzes, full financial statement builder, West African tax formulas</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-bold text-sky-400">Professional Plan</td>
                            <td className="p-3">₦10,000 / month</td>
                            <td className="p-3">Unlimited</td>
                            <td className="p-3">All Student features + advanced IFRS compliance tools, consolidated accounting wizards, custom trial balance adjustments</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <ul className="list-disc pl-5 space-y-1 mt-2 text-slate-400">
                      <li>Payments are processed via Mastercard, Visa, and Verve (Nigeria)</li>
                      <li>Subscriptions are billed monthly</li>
                      <li>Subscription tiers and access limits take effect immediately upon successful payment</li>
                      <li>We reserve the right to adjust pricing with reasonable notice</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">5. Acceptable Use</h3>
                    <p>You agree not to:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Attempt to bypass usage limits or subscription gates through technical manipulation</li>
                      <li>Submit false, misleading, or malicious inputs to the AI solver</li>
                      <li>Attempt to access other users' data or exploit database security rules</li>
                      <li>Reproduce, distribute, or sell platform content or AI-generated outputs commercially without permission</li>
                      <li>Use the platform for any unlawful purpose</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">6. Intellectual Property</h3>
                    <p>
                      All platform content — including the AI system, knowledge base, curated question sets, standards library, and user interface — is the property of LEDGER MIND or its licensors. You are granted a limited, non-transferable licence to use the platform for personal, non-commercial educational purposes.
                    </p>
                    <p className="mt-1">
                      AI-generated problem solutions produced in response to your queries are provided for your personal use. You may not commercialise or republish them without attribution and written permission.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">7. Accuracy and Disclaimers</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>AI outputs are for educational and reference purposes only and do not constitute professional accounting, legal, or tax advice</li>
                      <li>Standards interpretations may not reflect the most recent amendments or jurisdictional variations</li>
                      <li>Users should verify outputs against current official publications (IFRS Foundation, IASB, FIRS, etc.) before applying them in practice</li>
                      <li>LEDGER MIND accepts no liability for financial decisions made based on platform outputs</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">8. Limitation of Liability</h3>
                    <p>To the maximum extent permitted by law, LEDGER MIND and its operators shall not be liable for:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Any loss of profit, data, or revenue arising from use or inability to use the platform</li>
                      <li>Errors or inaccuracies in AI-generated content</li>
                      <li>Service interruptions or downtime</li>
                      <li>Unauthorised access to your account resulting from your failure to protect credentials</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">9. Termination</h3>
                    <p>
                      We reserve the right to suspend or terminate your account if you violate these Terms. You may delete your account at any time. Upon termination, your access to paid features ceases immediately; no refund is issued for the remaining subscription period unless required by applicable law.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">10. Governing Law</h3>
                    <p>
                      These Terms are governed by the laws of the Federal Republic of Nigeria. Any disputes shall be resolved in the courts of Lagos State, Nigeria.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white">11. Changes to These Terms</h3>
                    <p>
                      We may update these Terms of Use. Material changes will be communicated via the platform. Continued use after changes are published constitutes acceptance of the updated terms.
                    </p>
                  </div>
                </div>
              )}

              {/* 4. CONTACT US CONTENT */}
              {activeFooterModal === 'contact' && (
                <div className="p-4 sm:p-6 bg-slate-900/50 rounded-2xl border border-[#009B54]/20 space-y-4">
                  <p className="text-sm font-semibold text-white">
                    For legal enquiries:
                  </p>
                  
                  <div className="space-y-3 font-mono text-xs sm:text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 pb-2 border-b border-slate-800">
                      <span className="text-[#009B54] font-bold uppercase tracking-wider w-24">Legal:</span>
                      <a href="mailto:legal@ledgermind.ng" className="text-slate-200 hover:text-white underline transition-colors">
                        legal@ledgermind.ng
                      </a>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 pb-2 border-b border-slate-800">
                      <span className="text-[#009B54] font-bold uppercase tracking-wider w-24">Privacy:</span>
                      <a href="mailto:privacy@ledgermind.ng" className="text-slate-200 hover:text-white underline transition-colors">
                        privacy@ledgermind.ng
                      </a>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                      <span className="text-[#009B54] font-bold uppercase tracking-wider w-24">Platform:</span>
                      <a href="https://ledgermind.ng" target="_blank" rel="noopener noreferrer" className="text-slate-200 hover:text-white underline transition-colors">
                        ledgermind.ng
                      </a>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Footer Banner */}
            <div className="p-4 bg-[#000d21] border-t border-[#009B54]/10 text-center text-[10px] text-slate-500 font-mono tracking-tight uppercase">
              Secure Ledger Mind Portal Key Reference Standard info
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
