// src/pages/NotebookExplorer.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BookOpen, Code, PieChart, FlaskConical, 
  ArrowRight, CheckCircle, Database, ChevronDown,
  Terminal, Globe, Cpu, BarChart3
} from 'lucide-react';

const NotebookExplorer = () => {
  const [data, setData] = useState(null);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    axios.get('http://localhost:5000/notebook-data')
      .then(res => setData(res.data))
      .catch(err => console.error(err));
  }, []);

  const sections = [
    {
      title: "Exploratory Data Analysis",
      icon: <Globe className="text-brand-500" />,
      desc: "Analyzing the raw Indessa Dataset to identify key risk drivers and handle missing values.",
      findings: data?.eda_findings || []
    },
    {
      title: "Handling Imbalanced Data",
      icon: <PieChart className="text-brand-500" />,
      desc: "Utilizing SMOTE (Synthetic Minority Over-sampling Technique) to balance the target classes.",
      stats: data?.smote_stats || null
    },
    {
      title: "Model Selection Lab",
      icon: <FlaskConical className="text-brand-500" />,
      desc: "Benchmarking 4 high-performance algorithms to find the optimal predictive engine.",
      models: data?.model_comparison || []
    }
  ];

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Hero */}
        <div className="text-center mb-20 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-white">Research <span className="text-brand-500">Notebook</span></h1>
          <p className="text-gray-400 max-w-xl mx-auto">An interactive walk-through of the experimental process, from raw data ingestion to the final production model.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Vertical Timeline Navigation */}
          <div className="lg:col-span-4 space-y-4">
            {sections.map((sec, i) => (
              <button
                key={i}
                onClick={() => setActiveSection(i)}
                className={`w-full text-left p-6 rounded-2xl border transition-all ${activeSection === i ? 'bg-brand-500/10 border-brand-500 shadow-lg shadow-brand-500/5' : 'bg-surface-100 border-white/5 opacity-50 hover:opacity-100'}`}
              >
                <div className="flex items-center gap-4 mb-2">
                  <div className={`p-2 rounded-lg ${activeSection === i ? 'bg-brand-500 text-white' : 'bg-surface-200 text-gray-500'}`}>
                    {sec.icon}
                  </div>
                  <span className={`text-xs font-black uppercase tracking-widest ${activeSection === i ? 'text-brand-500' : 'text-gray-500'}`}>Phase 0{i+1}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{sec.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{sec.desc}</p>
              </button>
            ))}

            <div className="pt-6">
              <div className="p-6 bg-surface-200/50 rounded-2xl border border-white/5">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                  <Terminal size={16} className="text-brand-500" />
                  Code Snapshot
                </h4>
                <div className="bg-black/40 p-4 rounded-xl font-mono text-[10px] text-gray-400 overflow-hidden relative">
                  <pre>
                    {`# Feature Engineering\n`}
                    {`df['income_ratio'] = \\\n`}
                    {`  df['annual_inc'] / df['loan']\n`}
                    {`smote = SMOTE(k=1)\n`}
                    {`X_res, y_res = smote.fit()`}
                  </pre>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Content View */}
          <div className="lg:col-span-8">
            <div className="glass-card p-10 rounded-[40px] h-full min-h-[500px] border-surface-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-10 opacity-5">
                {sections[activeSection].icon}
              </div>
              
              <div className="relative z-10 space-y-10 animate-fade-in" key={activeSection}>
                <div>
                  <h2 className="text-3xl font-black text-white mb-4">{sections[activeSection].title}</h2>
                  <p className="text-gray-400 leading-relaxed max-w-xl">{sections[activeSection].desc}</p>
                </div>

                {/* Conditional Content Rendering */}
                {activeSection === 0 && (
                  <div className="grid grid-cols-2 gap-6">
                    {sections[0].findings.map((f, i) => (
                      <div key={i} className="p-6 bg-surface-100 rounded-3xl border border-white/5 group hover:border-brand-500/30 transition-all">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{f.label}</p>
                        <p className="text-2xl font-black text-white group-hover:text-brand-500 transition-colors">{f.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeSection === 1 && (
                  <div className="space-y-8">
                    <div className="flex gap-4 items-end h-40">
                      <div className="flex-grow flex flex-col items-center gap-2">
                        <div className="w-full bg-surface-200 rounded-t-xl relative overflow-hidden" style={{height: '100%'}}>
                          <div className="absolute bottom-0 w-full bg-brand-500/20 h-[25%]"></div>
                          <div className="absolute bottom-0 w-full bg-brand-500 h-[75%] flex items-center justify-center text-xs font-black text-white">75%</div>
                        </div>
                        <span className="text-[10px] font-black text-gray-500 uppercase">Class 0</span>
                      </div>
                      <div className="flex-grow flex flex-col items-center gap-2">
                        <div className="w-full bg-surface-200 rounded-t-xl relative overflow-hidden" style={{height: '100%'}}>
                          <div className="absolute bottom-0 w-full bg-rose-500 h-[25%] flex items-center justify-center text-xs font-black text-white">25%</div>
                        </div>
                        <span className="text-[10px] font-black text-gray-500 uppercase">Class 1</span>
                      </div>
                      <div className="px-6 flex items-center justify-center pb-8">
                         <ArrowRight className="text-brand-500" />
                      </div>
                      <div className="flex-grow flex flex-col items-center gap-2">
                        <div className="w-full bg-surface-200 rounded-t-xl relative overflow-hidden" style={{height: '100%'}}>
                          <div className="absolute bottom-0 w-full bg-brand-500 h-[50%] flex items-center justify-center text-xs font-black text-white">50%</div>
                        </div>
                        <span className="text-[10px] font-black text-gray-500 uppercase">Class 0</span>
                      </div>
                      <div className="flex-grow flex flex-col items-center gap-2">
                        <div className="w-full bg-surface-200 rounded-t-xl relative overflow-hidden" style={{height: '100%'}}>
                          <div className="absolute bottom-0 w-full bg-rose-500 h-[50%] flex items-center justify-center text-xs font-black text-white">50%</div>
                        </div>
                        <span className="text-[10px] font-black text-gray-500 uppercase">Class 1 (SMOTE)</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 italic text-center">"Oversampling the minority class prevents the model from ignoring risky applicants in the majority-heavy data."</p>
                  </div>
                )}

                {activeSection === 2 && (
                  <div className="glass-card rounded-2xl overflow-hidden border-surface-300">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-surface-200 text-gray-500 text-[10px] font-black uppercase tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Algorithm</th>
                          <th className="px-6 py-4">Accuracy</th>
                          <th className="px-6 py-4">F1 Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {sections[2].models.map((m, i) => (
                          <tr key={i} className={`group ${m.best ? 'bg-brand-500/5' : ''}`}>
                            <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                              {m.name}
                              {m.best && <span className="px-2 py-0.5 rounded-full bg-brand-500 text-[8px] uppercase font-black">Winner</span>}
                            </td>
                            <td className="px-6 py-4 text-gray-400 group-hover:text-white transition-colors">{(m.accuracy * 100).toFixed(1)}%</td>
                            <td className="px-6 py-4 text-gray-400 group-hover:text-white transition-colors">{m.f1.toFixed(3)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default NotebookExplorer;
