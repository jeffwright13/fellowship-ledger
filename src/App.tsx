
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  FileText,
  Trash2,
  Download,
  Upload,
  LayoutDashboard,
  PieChart as LucidePieChart,
  HelpCircle,
  Database,
  Save,
  AlertTriangle,
  ShieldCheck,
  Calendar,
  User,
  Tag,
  CreditCard,
  History
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Transaction, TransactionType, PaymentMethod, Category } from './types';

// Helper functions to get categories by transaction type
const getDonationCategories = () => [
  Category.WEEKLY_DONATION,
  Category.MONTHLY_DONATION,
  Category.SPECIAL_DONATION,
  Category.EVENT_DONATION,
  Category.HOLIDAY_DONATION,
  Category.OTHER
];

const getExpenseCategories = () => [
  Category.ZOOM_LICENSE,
  Category.WEBSITE_HOSTING,
  Category.OFFICE_SUPPLIES,
  Category.EVENT_SPACE_RENTAL,
  Category.SOFTWARE_LICENSE,
  Category.MARKETING_MATERIALS,
  Category.UTILITIES,
  Category.BANK_FEES,
  Category.INSURANCE,
  Category.TRAINING_MATERIALS,
  Category.OTHER
];

// --- Utility: CSV Parsing and Serialization ---
const CSV_HEADERS = 'Date,Type,Amount,Person,Method,Category,Notes';

// Robust ID generator for environments without crypto.randomUUID
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const parseCsvToTransactions = (csv: string): Transaction[] => {
  if (!csv) return [];
  const lines = csv.split('\n');
  const transactions: Transaction[] = [];
  
  // Skip header, but validate it exists
  if (lines.length === 0 || !lines[0].includes('Date,Type,Amount')) {
    console.warn('Invalid CSV format: missing headers');
    return [];
  }
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Simple comma split - improved to handle empty fields
    const parts = line.split(',');
    
    // Validate we have enough fields
    if (parts.length < 7) {
      console.warn(`Skipping malformed line ${i + 1}: ${line}`);
      continue;
    }
    
    const [date, type, amount, person, method, category, notes] = parts;
    
    // Validate and parse amount
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum < 0) {
      console.warn(`Skipping invalid amount on line ${i + 1}: ${amount}`);
      continue;
    }
    
    // Validate transaction type
    if (type && !Object.values(TransactionType).includes(type as TransactionType)) {
      console.warn(`Invalid transaction type on line ${i + 1}: ${type}`);
      continue;
    }
    
    // Validate payment method if present
    if (method && !Object.values(PaymentMethod).includes(method as PaymentMethod)) {
      console.warn(`Invalid payment method on line ${i + 1}: ${method}`);
    }
    
    // Validate and normalize category
    let normalizedCategory: Category;
    if (category && Object.values(Category).includes(category as Category)) {
      normalizedCategory = category as Category;
    } else if (category) {
      // Try to map legacy categories to new ones
      const normalized = category.trim();
      if (normalized.toLowerCase().includes('week')) {
        normalizedCategory = Category.WEEKLY_DONATION;
      } else if (normalized.toLowerCase().includes('month')) {
        normalizedCategory = Category.MONTHLY_DONATION;
      } else if (normalized.toLowerCase().includes('special')) {
        normalizedCategory = Category.SPECIAL_DONATION;
      } else if (normalized.toLowerCase().includes('zoom')) {
        normalizedCategory = Category.ZOOM_LICENSE;
      } else if (normalized.toLowerCase().includes('hosting')) {
        normalizedCategory = Category.WEBSITE_HOSTING;
      } else if (normalized.toLowerCase().includes('office')) {
        normalizedCategory = Category.OFFICE_SUPPLIES;
      } else if (normalized.toLowerCase().includes('event')) {
        normalizedCategory = Category.EVENT_SPACE_RENTAL;
      } else if (normalized.toLowerCase().includes('software')) {
        normalizedCategory = Category.SOFTWARE_LICENSE;
      } else if (normalized.toLowerCase().includes('marketing')) {
        normalizedCategory = Category.MARKETING_MATERIALS;
      } else if (normalized.toLowerCase().includes('util')) {
        normalizedCategory = Category.UTILITIES;
      } else if (normalized.toLowerCase().includes('bank')) {
        normalizedCategory = Category.BANK_FEES;
      } else if (normalized.toLowerCase().includes('insurance')) {
        normalizedCategory = Category.INSURANCE;
      } else if (normalized.toLowerCase().includes('training')) {
        normalizedCategory = Category.TRAINING_MATERIALS;
      } else {
        normalizedCategory = Category.OTHER;
      }
    } else {
      normalizedCategory = Category.OTHER;
    }
    
    transactions.push({
      id: generateId(), 
      date: date || '',
      type: (type as TransactionType) || TransactionType.DONATION,
      amount: amountNum,
      personName: person || undefined,
      method: (method && method.trim() ? method as PaymentMethod : undefined),
      category: normalizedCategory,
      notes: notes || undefined
    });
  }
  return transactions;
};

const serializeTransactionsToCsv = (transactions: Transaction[]): string => {
  const rows = transactions.map(t => [
    t.date || '',
    t.type || TransactionType.DONATION,
    (t.amount || 0).toFixed(2),
    t.personName || '',
    t.method || '',
    t.category || '',
    t.notes || ''
  ].join(','));
  return [CSV_HEADERS, ...rows].join('\n');
};

// --- Helper Components ---

const NavItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
  >
    {icon}
    <span className="font-semibold text-sm">{label}</span>
  </button>
);

const MobileNavItem = ({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all ${active ? 'bg-indigo-600 text-white scale-110 shadow-lg' : 'text-slate-500'}`}
  >
    {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
  </button>
);

const StatCard = ({ title, value, type, icon }: { title: string, value: number, type: 'income' | 'expense' | 'neutral', icon: React.ReactNode }) => {
  const colorClass = type === 'income' ? 'text-emerald-600 bg-emerald-50' : type === 'expense' ? 'text-rose-600 bg-rose-50' : 'text-indigo-600 bg-indigo-50';
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
      <div className={`flex items-center gap-2 mb-3 w-fit px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${colorClass}`}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-4 h-4" })}
        {title}
      </div>
      <div className={`text-3xl font-black ${type === 'expense' ? 'text-rose-900' : 'text-slate-900'}`}>
        ${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </div>
    </div>
  );
};

const DocSection = ({ title, icon, children }: React.PropsWithChildren<{ title: string, icon: React.ReactNode }>) => (
  <section className="animate-in fade-in slide-in-from-left-4 duration-1000">
    <div className="flex items-center gap-4 mb-6">
      <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
    </div>
    <div className="text-slate-600 leading-relaxed font-medium">
      {children}
    </div>
  </section>
);

const EmptyState = ({ text }: { text: string }) => (
  <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
    <div className="p-6 bg-slate-50 rounded-full">
       <Database className="w-12 h-12" />
    </div>
    <p className="font-bold text-sm">{text}</p>
  </div>
);

type ViewType = 'overview' | 'transactions' | 'manage' | 'help';

const App: React.FC = () => {
  const [csvData, setCsvData] = useState<string>(() => {
    const saved = localStorage.getItem('fellowship_ledger_csv');
    return saved || CSV_HEADERS;
  });

  const transactions = useMemo(() => parseCsvToTransactions(csvData), [csvData]);
  const [view, setView] = useState<ViewType>('overview');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Helper function to get available categories based on transaction type
  const getAvailableCategories = () => {
    return formType === TransactionType.DONATION ? getDonationCategories() : getExpenseCategories();
  };

  // Reset category when transaction type changes
  const handleTypeChange = (type: TransactionType) => {
    setFormType(type);
    const categories = type === TransactionType.DONATION ? getDonationCategories() : getExpenseCategories();
    setFormCategory(categories[0]); // Set to first available category
  };

  // State for manual form
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formType, setFormType] = useState<TransactionType>(TransactionType.DONATION);
  const [formAmount, setFormAmount] = useState('');
  const [formPerson, setFormPerson] = useState('');
  const [formMethod, setFormMethod] = useState<PaymentMethod>(PaymentMethod.VENMO);
  const [formCategory, setFormCategory] = useState<Category>(Category.WEEKLY_DONATION);
  const [formNotes, setFormNotes] = useState('');

  // Local editor state for "Manage Data"
  const [editorCsv, setEditorCsv] = useState(csvData);

  useEffect(() => {
    localStorage.setItem('fellowship_ledger_csv', csvData);
    setEditorCsv(csvData);
  }, [csvData]);

  const stats = useMemo(() => {
    const totalDonations = transactions
      .filter(t => t.type === TransactionType.DONATION)
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const methodData = transactions
      .filter(t => t.type === TransactionType.DONATION)
      .reduce((acc, t) => {
        const method = t.method || 'Other';
        acc[method] = (acc[method] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const pieData = Object.entries(methodData).map(([name, value]) => ({ name, value }));
    
    interface MonthlyStats {
      month: string;
      donations: number;
      expenses: number;
    }

    const monthlyData = transactions.reduce((acc, t) => {
      const month = (t.date || '').substring(0, 7);
      if (!month) return acc;
      if (!acc[month]) acc[month] = { month, donations: 0, expenses: 0 };
      if (t.type === TransactionType.DONATION) acc[month].donations += t.amount;
      else acc[month].expenses += t.amount;
      return acc;
    }, {} as Record<string, MonthlyStats>);

    return {
      totalDonations,
      totalExpenses,
      balance: totalDonations - totalExpenses,
      pieData,
      chartData: (Object.values(monthlyData) as MonthlyStats[]).sort((a, b) => a.month.localeCompare(b.month))
    };
  }, [transactions]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(formAmount);
    
    // Validation checks
    const errors: string[] = [];
    
    if (!formAmount || isNaN(amountVal)) {
      errors.push("Please provide a valid amount");
    }
    
    if (amountVal <= 0) {
      errors.push("Amount must be greater than 0");
    }
    
    if (!formCategory) {
      errors.push("Category is required");
    }
    
    if (!formDate) {
      errors.push("Date is required");
    }
    
    // Validate date format and ensure it's not in the future for expenses
    const dateObj = new Date(formDate);
    if (isNaN(dateObj.getTime())) {
      errors.push("Please provide a valid date");
    } else if (formType === TransactionType.EXPENSE && dateObj > new Date()) {
      errors.push("Expense date cannot be in the future");
    }
    
    // Validate person name for donations
    if (formType === TransactionType.DONATION && !formPerson.trim()) {
      errors.push("Person name is required for donations");
    }
    
    if (errors.length > 0) {
      alert("Please fix the following errors:\n" + errors.join("\n"));
      return;
    }

    const newTx: Transaction = {
      id: generateId(),
      date: formDate,
      type: formType,
      amount: amountVal,
      personName: formPerson.trim() || undefined,
      method: formType === TransactionType.DONATION ? formMethod : undefined,
      category: formCategory,
      notes: formNotes.trim() || undefined
    };

    // Update state using previous transactions to ensure we don't lose data
    setCsvData(prevCsv => {
      const currentTransactions = parseCsvToTransactions(prevCsv);
      const updated = [newTx, ...currentTransactions];
      return serializeTransactionsToCsv(updated);
    });
    
    // Clear inputs
    setFormAmount('');
    setFormPerson('');
    setFormCategory(formType === TransactionType.DONATION ? Category.WEEKLY_DONATION : Category.OTHER);
    setFormNotes('');
  };

  const deleteTransactionByIndex = (index: number) => {
    if (window.confirm("Delete this entry?")) {
      const updated = [...transactions];
      updated.splice(index, 1);
      setCsvData(serializeTransactionsToCsv(updated));
    }
  };

  const saveEditorCsv = () => {
    setCsvData(editorCsv);
    alert("Ledger updated!");
  };

  const exportToCSV = () => {
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `fellowship_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert("Please select a CSV file.");
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large. Please select a file smaller than 5MB.");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text || text.trim().length === 0) {
          alert("File is empty.");
          return;
        }
        
        if (text.trim().startsWith(CSV_HEADERS)) {
           if (window.confirm("Append this data to your existing ledger? Click Cancel to overwrite instead.")) {
              const newLines = text.trim().split('\n').slice(1);
              const combined = csvData.trim() + '\n' + newLines.join('\n');
              setCsvData(combined);
           } else if (window.confirm("Overwrite existing ledger with this file?")) {
              setCsvData(text.trim());
           }
        } else {
           alert("Invalid CSV format. The header must exactly match: " + CSV_HEADERS);
        }
      } catch (error) {
        console.error('Error reading file:', error);
        alert("Error reading file. Please try again.");
      }
    };
    
    reader.onerror = () => {
      alert("Error reading file. Please try again.");
    };
    
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-64 flex flex-col bg-slate-50 text-slate-900">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-slate-900 text-white p-6 z-20 shadow-xl">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Ledger</h1>
        </div>
        
        <nav className="flex-1 space-y-1">
          <NavItem active={view === 'overview'} onClick={() => setView('overview')} icon={<LayoutDashboard className="w-5 h-5" />} label="Overview" />
          <NavItem active={view === 'transactions'} onClick={() => setView('transactions')} icon={<History className="w-5 h-5" />} label="Transactions" />
          <NavItem active={view === 'manage'} onClick={() => setView('manage')} icon={<Database className="w-5 h-5" />} label="System Data" />
          <NavItem active={view === 'help'} onClick={() => setView('help')} icon={<HelpCircle className="w-5 h-5" />} label="Privacy & Help" />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-900/30 text-emerald-400 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4" />
            Local CSV Mode
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-10">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Wallet className="w-6 h-6 text-indigo-600" />
            <span className="font-bold text-lg">Ledger</span>
          </div>
          <button onClick={() => setView('help')} className="p-2 text-slate-500">
            <HelpCircle className="w-6 h-6" />
          </button>
        </div>

        {view === 'overview' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <header className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Treasury Overview</h2>
                <p className="text-slate-500 mt-1 italic font-medium">Real-time financial status of the fellowship.</p>
              </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <StatCard title="Total Donations" value={stats.totalDonations} type="income" icon={<ArrowUpRight />} />
              <StatCard title="Total Expenses" value={stats.totalExpenses} type="expense" icon={<ArrowDownRight />} />
              <StatCard title="Net Balance" value={stats.balance} type="neutral" icon={<Wallet />} />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-[10px] text-slate-400">
                  <FileText className="w-4 h-4" />
                  Monthly Performance
                </h3>
                <div className="h-[300px] w-full">
                  {stats.chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.chartData} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <YAxis tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                        <Bar dataKey="donations" fill="#10b981" radius={[4, 4, 0, 0]} name="Donations" />
                        <Bar dataKey="expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Expenses" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState text="Add entries in Transactions to see trends" />
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-[10px] text-slate-400">
                  <LucidePieChart className="w-4 h-4" />
                  Payment Methods
                </h3>
                <div className="h-[300px] w-full flex flex-col items-center justify-center">
                  {stats.pieData.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height="80%">
                        <PieChart>
                          <Pie
                            data={stats.pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                          >
                            {stats.pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex flex-wrap justify-center gap-4 mt-2">
                        {stats.pieData.map((entry, index) => (
                          <div key={entry.name} className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{entry.name}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <EmptyState text="No method data available yet" />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'transactions' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Ledger Records</h2>
                <p className="text-slate-500 mt-1 font-medium italic">Record entries, import files, or export backups.</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleImportClick}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-all shadow-sm"
                >
                  <Upload className="w-4 h-4" />
                  Import CSV
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".csv" 
                  onChange={handleFileUpload} 
                />
                <button 
                  onClick={exportToCSV}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
              </div>
            </header>

            {/* Entry Form Card */}
            <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="flex items-center gap-2 mb-6 text-indigo-600">
                <Plus className="w-5 h-5" />
                <h3 className="font-bold uppercase tracking-wider text-xs">New Transaction</h3>
              </div>
              
              <form onSubmit={handleManualSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Entry Type</label>
                  <div className="flex p-1 bg-slate-100 rounded-xl">
                    <button 
                      type="button"
                      onClick={() => handleTypeChange(TransactionType.DONATION)}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${formType === TransactionType.DONATION ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Donation
                    </button>
                    <button 
                      type="button"
                      onClick={() => handleTypeChange(TransactionType.EXPENSE)}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${formType === TransactionType.EXPENSE ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Expense
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Effective Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="date" 
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Amount ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:outline-none font-bold"
                  />
                </div>

                {formType === TransactionType.DONATION && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Person (First + Init)</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="e.g., John D."
                          value={formPerson}
                          onChange={(e) => setFormPerson(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Payment Method</label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select 
                          value={formMethod}
                          onChange={(e) => setFormMethod(e.target.value as PaymentMethod)}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:outline-none appearance-none"
                        >
                          {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Category</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as Category)}
                      className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:outline-none appearance-none cursor-pointer"
                    >
                      {getAvailableCategories().map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Additional Notes</label>
                  <input 
                    type="text" 
                    placeholder="Brief description..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-3 pt-2">
                  <button 
                    type="submit"
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Add Transaction
                  </button>
                </div>
              </form>
            </section>

            {/* History Table Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/20">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Recent Activity</h3>
                <div className="px-4 py-1.5 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-500 shadow-sm uppercase tracking-tighter">
                  {transactions.length} Records
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                  <thead className="bg-white text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                    <tr>
                      <th className="px-4 md:px-8 py-5 text-xs md:text-sm">Date</th>
                      <th className="px-4 md:px-8 py-5 text-xs md:text-sm">Source / Member</th>
                      <th className="px-4 md:px-8 py-5 text-xs md:text-sm hidden sm:table-cell">Method</th>
                      <th className="px-4 md:px-8 py-5 text-xs md:text-sm text-right">Amount</th>
                      <th className="px-4 md:px-8 py-5 text-xs md:text-sm"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((t, index) => (
                      <tr key={t.id || index} className="group hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 md:px-8 py-4 md:py-6 whitespace-nowrap text-xs md:text-sm font-bold text-slate-400">
                          {t.date}
                        </td>
                        <td className="px-4 md:px-8 py-4 md:py-6">
                          <div className="text-sm font-bold text-slate-800">{t.category}</div>
                          {t.personName && <div className="text-[10px] font-bold text-indigo-500 mt-0.5">{t.personName}</div>}
                          {t.notes && <div className="text-[10px] text-slate-400 mt-1 italic">"{t.notes}"</div>}
                        </td>
                        <td className="px-4 md:px-8 py-4 md:py-6 whitespace-nowrap hidden sm:table-cell">
                          {t.method ? (
                            <span className="inline-flex items-center px-2 md:px-3 py-1 rounded-full text-[9px] font-black bg-slate-100 text-slate-600 uppercase tracking-widest">
                              {t.method}
                            </span>
                          ) : (
                            <span className="text-slate-200 text-xs">—</span>
                          )}
                        </td>
                        <td className={`px-4 md:px-8 py-4 md:py-6 whitespace-nowrap text-sm font-black text-right ${
                          t.type === TransactionType.DONATION ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {t.type === TransactionType.DONATION ? '+' : '-'}${t.amount.toFixed(2)}
                        </td>
                        <td className="px-4 md:px-8 py-4 md:py-6 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => deleteTransactionByIndex(index)}
                            className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 md:px-8 py-12 md:py-20 text-center">
                          <EmptyState text="No transactions found." />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === 'manage' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <header>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Data Lab</h2>
              <p className="text-slate-500 mt-1">Directly modify the browser's stored CSV string.</p>
            </header>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <div className="flex items-center gap-3 mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-800">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <div className="text-sm font-medium">
                  Be careful: manually editing this text changes the source data. Always backup with "Download CSV" before bulk changes.
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stored CSV Content</label>
                  <button 
                    onClick={saveEditorCsv}
                    className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 shadow-lg transition-all"
                  >
                    <Save className="w-4 h-4" />
                    Apply Changes
                  </button>
                </div>
                <textarea 
                  value={editorCsv}
                  onChange={(e) => setEditorCsv(e.target.value)}
                  className="w-full h-[400px] font-mono text-sm bg-slate-50 p-6 rounded-2xl border border-slate-200 focus:outline-none shadow-inner leading-relaxed"
                  placeholder="Date,Type,Amount,Person,Method,Category,Notes"
                />
              </div>
            </div>

            <div className="flex justify-between items-center p-8 bg-rose-50 border border-rose-100 rounded-3xl">
              <div>
                <h4 className="font-bold text-rose-900">Factory Reset</h4>
                <p className="text-xs text-rose-700 font-medium">Wipe all local records and return to a blank state.</p>
              </div>
              <button 
                onClick={() => {
                  if (window.confirm("This will permanently delete ALL data in this browser. Are you sure?")) {
                    setCsvData(CSV_HEADERS);
                    setView('overview');
                  }
                }}
                className="px-6 py-3 bg-rose-600 text-white rounded-xl font-bold text-xs hover:bg-rose-700 transition-all shadow-lg active:scale-95"
              >
                Reset Ledger
              </button>
            </div>
          </div>
        )}

        {view === 'help' && (
          <div className="max-w-3xl mx-auto py-10 animate-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-4xl font-black text-slate-900 mb-6 tracking-tight">Help & Documentation</h2>
            <p className="text-lg text-slate-600 mb-12 font-medium leading-relaxed">A treasurer's guide to using this secure, anonymity-focused ledger.</p>

            <div className="space-y-16">
              <DocSection title="1. Using Transactions" icon={<History className="w-8 h-8 text-indigo-500" />}>
                <p>The <strong>Transactions</strong> page is your main workspace. Here you can add new entries manually, see your chronological history, and use the <strong>Import</strong> button to restore from a file or the <strong>Export</strong> button to create a backup.</p>
              </DocSection>

              <DocSection title="2. Bulk Importing" icon={<Upload className="w-8 h-8 text-emerald-500" />}>
                <p>When you use the <strong>Import CSV</strong> button, the app checks if the file is compatible. You will be asked if you want to <strong>Append</strong> (add the file's data to your current list) or <strong>Overwrite</strong> (replace your current list with the file's data).</p>
              </DocSection>

              <DocSection title="3. Anonymity First" icon={<ShieldCheck className="w-8 h-8 text-amber-500" />}>
                <p>To preserve anonymity, only record first names and last initials (e.g., "Mary J."). No data is ever transmitted to a server. This app is a static page that runs entirely on your local machine.</p>
              </DocSection>

              <div className="pt-10 border-t border-slate-200">
                <button 
                  onClick={() => setView('overview')}
                  className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-xl active:scale-95"
                >
                  Go to Overview
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 flex items-center justify-around p-3 z-30 shadow-2xl">
        <MobileNavItem active={view === 'overview'} onClick={() => setView('overview')} icon={<LayoutDashboard />} />
        <MobileNavItem active={view === 'transactions'} onClick={() => setView('transactions')} icon={<History />} />
        <MobileNavItem active={view === 'manage'} onClick={() => setView('manage')} icon={<Database />} />
        <MobileNavItem active={view === 'help'} onClick={() => setView('help')} icon={<HelpCircle />} />
      </nav>
    </div>
  );
};

export default App;
