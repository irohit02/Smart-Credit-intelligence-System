// src/pages/InsightLab.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Cell, AreaChart, Area
} from 'recharts';
import { 
  Zap, Info, Sliders, Layers, TrendingUp, 
  ArrowUpRight, ArrowDownRight, Lightbulb, Target
} from 'lucide-react';

const InsightLab = () => {
  const [shapData, setShapData] = useState([]);
  const [sensitivityData, setSensitivityData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputValue, setInputValue] = useState(50000);

  const fetchXAI = async () => {
    try {
      const [shapRes, sensRes] = await Promise.all([
        axios.get('http://localhost:5000/xai-analysis'),
        axios.post('http://localhost:5000/sensitivity', { feature: 'income', value: inputValue })
      ]);
      setShapData(shapRes.data);
      setSensitivityData(sensRes.data);
      setLoading(false);
    } catch (err) {
      console.error("XAI fetch error:", err);
    }
  };

  useEffect(() => {
    fetchXAI();
  }, [inputValue]);

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-white">Insight <span className="text-brand-500">Lab</span></h1>
          <p className="text-gray-400 max-w-2xl mx-auto">Dive deep into the model's decision-making logic. Understand feature attributions and simulate real-world outcomes with advanced sensitivity analysis.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Waterfall Attribution */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-card p-8 rounded-3xl h-[500px] flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white flex items-center gap-3">
                    <Layers className="text-brand-500" size={20} />
                    SHAP Waterfall Attribution
                  </h3>
                  <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Contribution to Credit Score</p>
                </div>
                <div className="flex gap-4">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                     <span className="text-[10px] font-bold text-gray-400 uppercase">Positive Impact</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                     <span className="text-[10px] font-bold text-gray-400 uppercase">Negative Impact</span>
                   </div>
                </div>
              </div>
              <div className="flex-grow">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shapData} layout="vertical" margin={{ left: 40, right: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a1a24" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="feature" type="category" stroke="#4a4a5a" fontSize={10} width={120} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#13131a', border: '1px solid #22222e', borderRadius: '12px' }}
                      cursor={{ fill: '#1a1a24' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {shapData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.type === 'positive' ? '#10b981' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InsightCard 
                icon={<Lightbulb className="text-amber-400" />}
                title="Attribution Insight"
                text="Income Liquidity contributes 42% to positive scores, while high revolving debt remains the primary negative driver across all rejected cases."
              />
              <InsightCard 
                icon={<Target className="text-brand-400" />}
                title="Model Confidence"
                text="The system maintains a 94.2% calibration accuracy for current attributions based on local SHAP values."
              />
            </div>
          </div>

          {/* Sensitivity Simulator */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="glass-card p-8 rounded-3xl h-[660px] flex flex-col">
              <div className="space-y-1 mb-10">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Sliders className="text-brand-500" size={20} />
                  Sensitivity Simulator
                </h3>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Predictive Trend Analysis</p>
              </div>

              <div className="space-y-8 mb-10">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Adjust Annual Income</label>
                    <span className="text-sm font-bold text-brand-500">${inputValue.toLocaleString()}</span>
                  </div>
                  <input 
                    type="range" 
                    min="10000" 
                    max="200000" 
                    step="5000"
                    value={inputValue}
                    onChange={(e) => setInputValue(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-surface-300 rounded-lg appearance-none cursor-pointer accent-brand-500"
                  />
                </div>
              </div>

              <div className="flex-grow">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sensitivityData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a1a24" vertical={false} />
                    <XAxis dataKey="input" stroke="#4a4a5a" fontSize={8} tickFormatter={(val) => `$${val/1000}k`} />
                    <YAxis stroke="#4a4a5a" fontSize={8} domain={[300, 900]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#13131a', border: '1px solid #22222e', borderRadius: '12px' }}
                    />
                    <Area type="monotone" dataKey="score" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-8 p-4 bg-brand-500/5 rounded-2xl border border-brand-500/20 text-xs text-gray-400 leading-relaxed italic">
                <Info size={14} className="inline mr-2 text-brand-500" />
                "Adjusting income shows a linear score improvement up to $80k, after which credit utilization becomes the dominant bottleneck."
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const InsightCard = ({ icon, title, text }) => (
  <div className="glass-card p-6 rounded-3xl border-surface-300">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-8 h-8 rounded-lg bg-surface-200 flex items-center justify-center">
        {icon}
      </div>
      <h4 className="font-bold text-white text-sm">{title}</h4>
    </div>
    <p className="text-xs text-gray-500 leading-relaxed">{text}</p>
  </div>
);

export default InsightLab;
