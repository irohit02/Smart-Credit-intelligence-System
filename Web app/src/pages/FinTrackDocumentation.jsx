// src/pages/FinTrackDocumentation.jsx
import React from 'react';
import { Book, Code, Calculator, FileText, ChevronRight, Info, CheckCircle2 } from 'lucide-react';

const SmartCreditIntelligenceSystemDocumentation = () => {
  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-5xl mx-auto space-y-20">
        
        {/* Hero Section */}
        <div className="space-y-6 flex flex-col items-center text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
            System <span className="text-brand-500">Architecture</span> & <br />
            Methodology
          </h1>
          <p className="text-lg text-gray-400 max-w-3xl leading-relaxed">
            The Smart Credit Intelligence System (SCIS) is an advanced loan default prediction engine. 
            It leverages gradient boosted decision trees and explainable machine learning to provide transparent financial risk assessments.
          </p>
        </div>

        {/* Core Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <DocFeature 
            icon={<Calculator className="text-brand-500" />}
            title="Risk Assessment"
            desc="Deep analysis of cumulative debt obligations and income liquidity."
          />
          <DocFeature 
            icon={<Code className="text-brand-500" />}
            title="Explainable ML"
            desc="Model transparency using feature importance and local explanations."
          />
          <DocFeature 
            icon={<FileText className="text-brand-500" />}
            title="Unified Scoring"
            desc="Standardized 300-900 credit scoring for consistent evaluation."
          />
        </div>

        {/* Input Parameters */}
        <section className="space-y-10">
          <div className="flex items-center gap-4 border-l-4 border-brand-500 pl-6">
            <h2 className="text-3xl font-black text-white">System Parameters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { title: 'Loan Requested', desc: 'Principal amount requested for underwriting.', type: 'Float' },
              { title: 'Existing Debt', desc: 'Current monthly debt service obligations.', type: 'Float' },
              { title: 'Annual Income', desc: 'Gross annual income from all verified sources.', type: 'Float' },
              { title: 'Credit Limit', desc: 'Aggregate revolving credit capacity available.', type: 'Float' },
              { title: 'Employment Length', desc: 'Validated tenure at current organization.', type: 'Integer' },
              { title: 'Current Balance', desc: 'Real-time liquid asset balance across accounts.', type: 'Float' },
            ].map((p, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl flex justify-between items-start group hover:border-brand-500/30 transition-all duration-300">
                <div className="space-y-1">
                  <h3 className="font-bold text-white group-hover:text-brand-500 transition-colors">{p.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
                </div>
                <span className="text-[10px] font-black uppercase text-surface-400 bg-surface-200 px-2 py-1 rounded-md">{p.type}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Engineering */}
        <section className="space-y-10">
          <div className="flex items-center gap-4 border-l-4 border-brand-500 pl-6">
            <h2 className="text-3xl font-black text-white">Engineered Features</h2>
          </div>
          <div className="glass-card rounded-3xl overflow-hidden divide-y divide-surface-300">
            <DerivedField 
              title="DTI (Debt-to-Income)" 
              formula="total_outstanding_debt / monthly_income" 
              meaning="Primary indicator of borrower repayment capacity." 
            />
            <DerivedField 
              title="Income Liquidity" 
              formula="annual_income / loan_amount_requested" 
              meaning="Safety margin between income and requested credit." 
            />
            <DerivedField 
              title="Utilization Index" 
              formula="total_current_balance / total_credit_limit" 
              meaning="Measures percentage of available credit currently utilized." 
            />
          </div>
        </section>

        {/* Operational Workflow */}
        <section className="space-y-10">
          <div className="flex items-center gap-4 border-l-4 border-brand-500 pl-6">
            <h2 className="text-3xl font-black text-white">Operational Workflow</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StepCard number="01" title="Data Ingestion" text="Financial parameters are collected via API or manual entry." />
            <StepCard number="02" title="Featurization" text="Raw data is normalized and derived features are calculated." />
            <StepCard number="03" title="Inference" text="ML model generates default probability and credit score." />
            <StepCard number="04" title="Explanation" text="SHAP values determine feature influence for transparent reporting." />
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-20 border-t border-surface-300/30 text-center space-y-6">
          <div className="flex justify-center items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white">
              <Book size={16} />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Smart<span className="text-brand-500">Credit</span></span>
          </div>
          <p className="text-sm text-gray-500">© 2026 Smart Credit Intelligence System. All rights reserved.</p>
          <div className="flex justify-center gap-4">
             <div className="flex items-center gap-2 px-4 py-2 bg-surface-200 border border-surface-300 rounded-xl">
               <CheckCircle2 size={14} className="text-emerald-500" />
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Validated by AI Experts</span>
             </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

const DocFeature = ({ icon, title, desc }) => (
  <div className="glass-card p-8 rounded-3xl border-brand-500/10 hover:border-brand-500/30 transition-all duration-300 group">
    <div className="w-12 h-12 bg-brand-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
  </div>
);

const DerivedField = ({ title, formula, meaning }) => (
  <div className="p-8 flex flex-col md:flex-row md:items-center gap-6 hover:bg-white/5 transition-colors group">
    <div className="md:w-1/3">
      <h4 className="font-bold text-white group-hover:text-brand-500 transition-colors">{title}</h4>
      <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mt-1">Metric ID</p>
    </div>
    <div className="md:w-1/3">
      <code className="bg-surface-300 px-3 py-1 rounded-lg text-brand-400 text-xs font-mono">{formula}</code>
      <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mt-1">Calculation</p>
    </div>
    <div className="md:w-1/3">
      <p className="text-sm text-gray-400 leading-relaxed">{meaning}</p>
      <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mt-1">Clinical Significance</p>
    </div>
  </div>
);

const StepCard = ({ number, title, text }) => (
  <div className="glass-card p-6 rounded-2xl space-y-4 border-surface-300 hover:border-brand-500/30 transition-all duration-300 group">
    <div className="text-4xl font-black text-brand-500/20 group-hover:text-brand-500/40 transition-colors">{number}</div>
    <h4 className="font-bold text-white">{title}</h4>
    <p className="text-xs text-gray-500 leading-relaxed">{text}</p>
  </div>
);

export default SmartCreditIntelligenceSystemDocumentation;
