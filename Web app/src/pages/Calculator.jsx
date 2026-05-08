// src/pages/Calculator.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  ShieldCheck, Calculator as CalcIcon, TrendingUp, Download, 
  Info, ArrowRight, CheckCircle2, AlertCircle, XCircle, RefreshCw,
  Wallet, PieChart, Activity, User
} from 'lucide-react';

const Calculator = () => {
  const [step, setStep] = useState(1); // 1: App, 2: Score, 3: Report
  const [input, setInput] = useState({
    loan_amount_requested: '5000',
    existing_debt_or_other_payments: '1200',
    annual_income: '45000',
    total_outstanding_debt: '15000',
    monthly_income: '3750',
    recoveries: '0',
    total_rec_int: '200',
    total_current_balance: '12000',
    total_credit_limit: '25000',
    batch_enrolled: '1',
    emp_length: '5'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const reportRef = useRef(null);

  useEffect(() => {
    if (isLive) {
      const timeoutId = setTimeout(() => {
        calculateRisk(false);
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [input]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (!isNaN(value) || value === '') {
      setInput(prev => ({ ...prev, [name]: value }));
    }
  };

  const calculateRisk = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    
    const data = {
      ...input,
      loan_amount_requested: parseFloat(input.loan_amount_requested) || 0,
      existing_debt_or_other_payments: parseFloat(input.existing_debt_or_other_payments) || 0,
      annual_income: parseFloat(input.annual_income) || 1,
      total_outstanding_debt: parseFloat(input.total_outstanding_debt) || 0,
      monthly_income: parseFloat(input.monthly_income) || 1,
      recoveries: parseFloat(input.recoveries) || 0,
      total_rec_int: parseFloat(input.total_rec_int) || 0,
      total_current_balance: parseFloat(input.total_current_balance) || 0,
      total_credit_limit: parseFloat(input.total_credit_limit) || 1,
      batch_enrolled: parseFloat(input.batch_enrolled) || 0,
      emp_length: input.emp_length
    };

    try {
      const res = await axios.post('http://localhost:5000/predict', data);
      setResult(res.data);
      if (showLoading) {
        setStep(2);
        setTimeout(() => setStep(3), 1500); 
      }
    } catch (err) {
      console.error("Risk calc error:", err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const downloadPDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { 
      scale: 2, 
      backgroundColor: '#0a0a0f',
      useCORS: true 
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Credit_Intelligence_Report_${Date.now()}.pdf`);
  };

  const getDecisionStyles = (decision) => {
    if (decision === 'Approved') return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
    if (decision === 'Manual Review') return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
    return { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20' };
  };

  const getScoreColor = (score) => {
    if (score >= 750) return '#10b981';
    if (score >= 600) return '#34d399';
    if (score >= 450) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-white">Credit <span className="text-brand-500">Analyzer</span></h1>
          <p className="text-gray-400 max-w-xl mx-auto">Input your financial profile to generate an instant risk assessment and credit score using our explainable machine learning engine.</p>
        </div>

        {/* Stepper */}
        <div className="flex justify-between items-center mb-16 max-w-2xl mx-auto relative">
          <div className="absolute top-[20px] left-0 w-full h-[2px] bg-surface-300 -z-0"></div>
          <StepItem active={step >= 1} done={step > 1} label="Financial Data" icon={<CalcIcon size={20}/>} />
          <StepItem active={step >= 2} done={step > 2} label="AI Processing" icon={<Activity size={20}/>} />
          <StepItem active={step >= 3} done={step > 3} label="Risk Report" icon={<ShieldCheck size={20}/>} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Input Form Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card p-8 rounded-3xl animate-fade-in">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <User className="text-brand-500" />
                  Applicant Profile
                </h2>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-200 border border-surface-300">
                  <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`}></div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    {isLive ? 'Real-time' : 'Manual'}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Loan Amount ($)" name="loan_amount_requested" value={input.loan_amount_requested} onChange={handleChange} icon={<Wallet size={16}/>} />
                <InputField label="Annual Income ($)" name="annual_income" value={input.annual_income} onChange={handleChange} icon={<TrendingUp size={16}/>} />
                <InputField label="Monthly Income ($)" name="monthly_income" value={input.monthly_income} onChange={handleChange} />
                <InputField label="Outstanding Debt ($)" name="total_outstanding_debt" value={input.total_outstanding_debt} onChange={handleChange} />
                <InputField label="Existing Payments" name="existing_debt_or_other_payments" value={input.existing_debt_or_other_payments} onChange={handleChange} />
                <InputField label="Exp (Years)" name="emp_length" value={input.emp_length} onChange={handleChange} />
              </div>

              <div className="mt-10">
                <button 
                  onClick={() => calculateRisk(true)}
                  disabled={loading}
                  className="btn-primary w-full py-4 text-lg rounded-xl shadow-brand-500/10"
                >
                  {loading ? <RefreshCw className="animate-spin" /> : 'Execute AI Assessment'}
                  {!loading && <ArrowRight size={20} />}
                </button>
              </div>
            </div>

            {/* Hint Card */}
            {result && (
              <div className="bg-brand-500/5 border border-brand-500/20 p-6 rounded-2xl flex gap-4 animate-fade-in-up">
                <div className="w-10 h-10 rounded-full bg-brand-500/10 flex items-center justify-center shrink-0">
                  <Info className="text-brand-500" size={20} />
                </div>
                <div>
                  <h4 className="text-brand-400 font-bold mb-1">What-If Analysis</h4>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Try decreasing your <strong>Loan Amount</strong> or increasing <strong>Income</strong> to see how your score of 
                    <span className="text-white font-bold ml-1">{result.credit_score}</span> improves instantly.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Visualization Column */}
          <div className="lg:col-span-7 h-full">
            {step === 2 ? (
              <div className="glass-card h-[600px] flex flex-col items-center justify-center p-12 rounded-3xl animate-fade-in">
                <div className="relative w-24 h-24 mb-8">
                  <div className="absolute inset-0 border-4 border-brand-500/20 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Analyzing Risk Parameters</h3>
                <p className="text-gray-500 text-center max-w-sm">Running gradient boosted trees algorithm to determine probability of default and feature importance...</p>
              </div>
            ) : result && step === 3 ? (
              <div ref={reportRef} className="glass-card rounded-3xl overflow-hidden animate-fade-in shadow-2xl">
                {/* Report Header */}
                <div className="bg-gradient-to-r from-surface-200 to-surface-100 p-8 flex justify-between items-center border-b border-surface-300">
                  <div>
                    <h3 className="text-2xl font-bold text-white uppercase tracking-tight">Credit Intelligence Report</h3>
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-1">Generated: {new Date().toLocaleDateString()}</p>
                  </div>
                  <button 
                    onClick={downloadPDF}
                    className="w-12 h-12 bg-white/5 hover:bg-brand-500 hover:text-white text-brand-400 rounded-full transition-all duration-300 flex items-center justify-center group"
                  >
                    <Download className="group-hover:scale-110 transition-transform" size={20} />
                  </button>
                </div>

                <div className="p-8 space-y-12">
                  {/* Score Gauge Row */}
                  <div className="flex flex-col items-center">
                    <div className="relative w-56 h-56">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="14" fill="transparent" className="text-surface-300" />
                        <circle cx="112" cy="112" r="100" stroke={getScoreColor(result.credit_score)} strokeWidth="14" fill="transparent" 
                          strokeDasharray={628} 
                          strokeDashoffset={628 - (628 * (result.credit_score - 300) / 600)}
                          strokeLinecap="round"
                          className="transition-all duration-[1.5s] ease-out shadow-[0_0_20px_rgba(249,115,22,0.3)]" 
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-6xl font-black text-white">{result.credit_score}</span>
                        <span className="text-[10px] text-gray-500 font-black uppercase tracking-[4px] mt-1">Score</span>
                      </div>
                    </div>
                    <div className="mt-8 flex gap-4 md:gap-8 justify-center">
                      <ScoreRange label="Poor" range="300-550" />
                      <ScoreRange label="Fair" range="550-650" />
                      <ScoreRange label="Good" range="650-750" />
                      <ScoreRange label="Excellent" range="750-900" />
                    </div>
                  </div>

                  {/* Decision Badge */}
                  <div className={`p-8 rounded-2xl border-2 text-center transition-all duration-500 ${getDecisionStyles(result.decision).bg} ${getDecisionStyles(result.decision).border}`}>
                    <span className="text-xs font-black uppercase tracking-[6px] text-gray-400 mb-4 block">Engine Conclusion</span>
                    <div className="flex items-center justify-center gap-4">
                      {result.decision === 'Approved' ? <CheckCircle2 className="text-emerald-400" size={40}/> : 
                       result.decision === 'Manual Review' ? <AlertCircle className="text-amber-400" size={40}/> : 
                       <XCircle className="text-rose-500" size={40}/>}
                      <span className={`text-5xl font-black uppercase tracking-tighter ${getDecisionStyles(result.decision).color}`}>
                        {result.decision}
                      </span>
                    </div>
                  </div>

                  {/* Insights Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <h4 className="text-white font-bold flex items-center gap-2">
                        <PieChart className="text-brand-500" size={18} />
                        Risk Drivers
                      </h4>
                      <div className="space-y-4">
                        {result.explanation.map((factor, idx) => (
                          <div key={idx} className="space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-400 font-medium">{factor.feature}</span>
                              <span className="text-white font-bold">{(factor.importance * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-1.5 bg-surface-300 rounded-full overflow-hidden">
                              <div className="h-full bg-brand-500 rounded-full" style={{ width: `${factor.importance * 100}%` }}></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="text-white font-bold flex items-center gap-2">
                        <CalcIcon className="text-brand-500" size={18} />
                        AI Advisor
                      </h4>
                      <div className="p-6 bg-surface-200/50 rounded-2xl border border-surface-300 text-sm text-gray-400 leading-relaxed relative">
                        <div className="absolute -top-3 -left-3 w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white shadow-lg">
                          <Info size={16} />
                        </div>
                        {result.credit_score > 750 
                          ? "Exceptional profile. Our model indicates very low default probability. You are eligible for Tier-1 interest rates."
                          : result.credit_score > 550 
                          ? "Moderate risk. Improving your debt-to-income ratio by paying off small outstanding balances could bump you into the 'Approved' category."
                          : "High risk profile. Significant outstanding debt and ratio imbalances detected. We recommend a co-signer or reducing requested amount."}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card h-full min-h-[500px] flex flex-col items-center justify-center p-12 rounded-3xl border-dashed border-2 border-surface-300/50 text-center animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-surface-200 flex items-center justify-center mb-6 text-surface-400">
                  <CalcIcon size={40} />
                </div>
                <h3 className="text-xl font-bold text-gray-400">Ready for Assessment</h3>
                <p className="text-gray-500 mt-2 max-w-xs">Fill in your details and click the button to see your personalized AI-driven credit report.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, name, value, onChange, icon }) => (
  <div className="space-y-2">
    <label className="text-gray-500 text-[10px] font-black uppercase tracking-[2px] ml-1">{label}</label>
    <div className="relative">
      <input 
        type="text" 
        name={name}
        value={value}
        onChange={onChange}
        className="input-field pl-11"
        placeholder="0.00"
      />
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
        {icon || <Info size={16} />}
      </div>
    </div>
  </div>
);

const StepItem = ({ active, done, label, icon }) => (
  <div className="flex flex-col items-center gap-3 relative z-10">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 border-2 ${
      done ? 'bg-brand-500 border-brand-500 text-white shadow-lg shadow-brand-500/30' : 
      active ? 'bg-surface-200 border-brand-500 text-brand-500 shadow-[0_0_20px_rgba(249,115,22,0.1)]' : 
      'bg-surface-100 border-surface-300 text-gray-600'
    }`}>
      {done ? <CheckCircle2 size={20} /> : icon}
    </div>
    <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors duration-500 ${active ? 'text-white' : 'text-gray-600'}`}>
      {label}
    </span>
  </div>
);

const ScoreRange = ({ label, range }) => (
  <div className="text-center">
    <div className="text-white text-xs font-bold mb-1">{label}</div>
    <div className="text-gray-600 text-[10px] font-medium">{range}</div>
  </div>
);

export default Calculator;
