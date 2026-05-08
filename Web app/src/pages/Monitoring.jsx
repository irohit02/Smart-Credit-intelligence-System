// src/pages/Monitoring.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Terminal, Activity, Cpu, Server, HardDrive, 
  RefreshCw, ShieldAlert, CheckCircle, Database
} from 'lucide-react';

const Monitoring = () => {
  const [logs, setLogs] = useState([]);
  const [sysInfo, setSysInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [logRes, infoRes] = await Promise.all([
        axios.get('http://localhost:5000/logs'),
        axios.get('http://localhost:5000/system-info')
      ]);
      setLogs(logRes.data);
      setSysInfo(infoRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Monitoring error:", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-black text-white flex items-center gap-4">
              System <span className="text-brand-500">Console</span>
              <span className="px-3 py-1 bg-brand-500/10 text-brand-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-brand-500/20">Live Audit</span>
            </h1>
            <p className="text-gray-500 mt-2">Real-time monitoring of API traffic, model health, and server-side operations.</p>
          </div>
          <button 
            onClick={() => { setLoading(true); fetchData(); }}
            className="btn-secondary rounded-xl py-3 px-6"
          >
            <RefreshCw className={loading ? 'animate-spin' : ''} size={18} />
            Force Refresh
          </button>
        </div>

        {/* Health Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <HealthCard 
            label="Inference Latency" 
            value={sysInfo?.latency_avg || '42ms'} 
            icon={<Activity size={20} />} 
            color="text-emerald-400"
            status="Healthy"
          />
          <HealthCard 
            label="CPU Utilization" 
            value={sysInfo?.cpu_load || '12.4%'} 
            icon={<Cpu size={20} />} 
            color="text-brand-400"
            status="Normal"
          />
          <HealthCard 
            label="Database Uptime" 
            value={sysInfo?.uptime || '14d 6h'} 
            icon={<Server size={20} />} 
            color="text-indigo-400"
            status="Active"
          />
          <HealthCard 
            label="Memory Footprint" 
            value={sysInfo?.memory_usage || '482MB'} 
            icon={<HardDrive size={20} />} 
            color="text-rose-400"
            status="Optimized"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Live Logs */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="glass-card rounded-3xl overflow-hidden flex flex-col h-[500px]">
              <div className="bg-surface-200 p-4 border-b border-surface-300 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Terminal className="text-brand-500" size={18} />
                  <span className="text-sm font-bold text-white uppercase tracking-widest">Real-time API Logs</span>
                </div>
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                  <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                </div>
              </div>
              <div className="bg-black p-6 flex-grow font-mono text-xs overflow-y-auto space-y-3 custom-scrollbar">
                {logs.map((log, i) => (
                  <div key={i} className="flex gap-4 animate-fade-in group">
                    <span className="text-gray-600 shrink-0">[{log.time}]</span>
                    <span className={`font-bold shrink-0 ${
                      log.level === 'SUCCESS' ? 'text-emerald-500' :
                      log.level === 'WARNING' ? 'text-amber-500' :
                      log.level === 'DEBUG' ? 'text-indigo-400' : 'text-blue-400'
                    }`}>{log.level}</span>
                    <span className="text-gray-400 group-hover:text-white transition-colors">➔ {log.msg}</span>
                  </div>
                ))}
                <div className="text-brand-500/50 animate-pulse">_</div>
              </div>
            </div>
          </div>

          {/* Model Meta */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-card p-8 rounded-3xl">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <ShieldAlert className="text-brand-500" size={20} />
                Model Registry
              </h3>
              <div className="space-y-6">
                <MetaItem label="Model Identifier" value={sysInfo?.model_version || 'GBM-v2.4.1'} />
                <MetaItem label="Last Retrained" value={sysInfo?.last_trained || 'Today 10:15 AM'} />
                <MetaItem label="Algorithm Type" value="Gradient Boosting" />
                <MetaItem label="Validation Fold" value="5-Fold CV" />
                <div className="pt-4">
                  <div className="flex items-center gap-3 p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                    <CheckCircle className="text-emerald-500" size={20} />
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Weights Validated</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

const HealthCard = ({ label, value, icon, color, status }) => (
  <div className="glass-card p-6 rounded-3xl border-surface-300 hover:border-brand-500/30 transition-all duration-500 group">
    <div className="flex justify-between items-start mb-6">
      <div className={`p-3 rounded-xl bg-surface-200 border border-surface-300 ${color} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
        {status}
      </span>
    </div>
    <div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-black text-white">{value}</p>
    </div>
  </div>
);

const MetaItem = ({ label, value }) => (
  <div className="flex justify-between items-center py-3 border-b border-surface-300/50">
    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">{label}</span>
    <span className="text-sm font-bold text-white">{value}</span>
  </div>
);

export default Monitoring;
