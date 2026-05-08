// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  Users, CreditCard, AlertTriangle, CheckCircle, 
  TrendingUp, Search, Calendar, Shield, LayoutDashboard, Filter, Download
} from 'lucide-react';

const COLORS = ['#10b981', '#f59e0b', '#ef4444']; 

const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    try {
      const [statsRes, appsRes] = await Promise.all([
        axios.get('http://localhost:5000/stats'),
        axios.get('http://localhost:5000/applications')
      ]);
      setStats(statsRes.data);
      setApplications(appsRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching admin data:", err);
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'admin123') {
      setIsAuthenticated(true);
    } else {
      alert("Invalid Admin Password");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <div className="glass-card p-10 rounded-3xl w-full max-w-md animate-fade-in shadow-2xl">
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 bg-brand-500/10 rounded-2xl flex items-center justify-center border border-brand-500/20 shadow-inner">
              <Shield className="w-10 h-10 text-brand-500" />
            </div>
          </div>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2">Admin Access</h2>
            <p className="text-gray-500 text-sm font-medium uppercase tracking-widest">Internal Control Systems Only</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Access Token</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field py-4"
                placeholder="••••••••"
                required
              />
            </div>
            <button 
              type="submit"
              className="btn-primary w-full py-4 text-lg rounded-xl"
            >
              Authenticate Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const distributionData = stats ? [
    { name: 'Approved', value: stats.risk_distribution['Approved'] || 0 },
    { name: 'Manual Review', value: stats.risk_distribution['Manual Review'] || 0 },
    { name: 'Rejected', value: stats.risk_distribution['Rejected'] || 0 },
  ] : [];

  const filteredApps = applications.filter(app => 
    app.id.toString().includes(searchTerm) || 
    app.decision.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-[1600px] mx-auto">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-brand-500 font-bold text-sm uppercase tracking-widest">
              <LayoutDashboard size={16} />
              System Overview
            </div>
            <h1 className="text-4xl font-black text-white">Advanced Analytics</h1>
            <p className="text-gray-500 max-w-md">Real-time monitoring of credit applications, risk trends, and platform health metrics.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-surface-100 border border-surface-300 rounded-xl flex items-center gap-3">
              <Calendar className="w-4 h-4 text-brand-500" />
              <span className="text-sm font-bold text-gray-300 uppercase tracking-widest">{new Date().toLocaleDateString()}</span>
            </div>
            <button className="p-2.5 bg-surface-200 border border-surface-300 rounded-xl text-gray-400 hover:text-white transition-colors">
              <Download size={20} />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard 
            title="Total Influx" 
            value={stats?.total_applications || 0} 
            icon={<Users className="w-5 h-5" />}
            color="text-blue-400"
            trend="+12% from last week"
          />
          <StatCard 
            title="Avg Credit Score" 
            value={stats?.average_credit_score || 0} 
            icon={<TrendingUp className="w-5 h-5" />}
            color="text-emerald-400"
            trend="Stable baseline"
          />
          <StatCard 
            title="Active Reviews" 
            value={stats?.risk_distribution['Manual Review'] || 0} 
            icon={<AlertTriangle className="w-5 h-5" />}
            color="text-amber-400"
            trend="Needs attention"
          />
          <StatCard 
            title="Success Rate" 
            value={stats ? `${Math.round((stats.risk_distribution['Approved'] || 0) / stats.total_applications * 100)}%` : '0%'} 
            icon={<CheckCircle className="w-5 h-5" />}
            color="text-indigo-400"
            trend="+3.4% Optimization"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-10">
          <div className="xl:col-span-1 glass-card p-8 rounded-3xl h-[450px]">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-500" />
                Risk Profile
              </h3>
            </div>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#13131a', border: '1px solid #22222e', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-6 px-4">
              {distributionData.map((d, i) => (
                <div key={i} className="text-center">
                  <div className="text-[10px] font-black uppercase text-gray-500 mb-1">{d.name}</div>
                  <div className="text-lg font-bold text-white">{d.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-2 glass-card p-8 rounded-3xl h-[450px]">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-500" />
                Volume Projection
              </h3>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-surface-200 border border-surface-300 rounded-lg text-[10px] font-bold text-white uppercase tracking-widest">7 Days</button>
                <button className="px-3 py-1 text-[10px] font-bold text-gray-500 uppercase tracking-widest">30 Days</button>
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats?.trend || []}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a24" vertical={false} />
                  <XAxis dataKey="date" stroke="#4a4a5a" fontSize={10} axisLine={false} tickLine={false} tickMargin={10} />
                  <YAxis stroke="#4a4a5a" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#13131a', border: '1px solid #22222e', borderRadius: '12px' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#f97316" strokeWidth={4} dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#0a0a0f' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="glass-card rounded-3xl overflow-hidden border-surface-300">
          <div className="p-8 border-b border-surface-300 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <h3 className="text-xl font-bold text-white">Application Ledger</h3>
              <span className="px-3 py-1 bg-surface-200 text-brand-500 text-[10px] font-black uppercase tracking-widest rounded-full">Live Log</span>
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                  type="text"
                  placeholder="Filter by ID or status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field py-2.5 pl-12 pr-4 text-xs"
                />
              </div>
              <button className="px-4 py-2 bg-surface-200 border border-surface-300 rounded-xl text-gray-400 hover:text-white transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-100 text-gray-500 text-[10px] font-black uppercase tracking-widest">
                  <th className="px-8 py-5 border-b border-surface-300">Reference ID</th>
                  <th className="px-8 py-5 border-b border-surface-300">Timestamp</th>
                  <th className="px-8 py-5 border-b border-surface-300 text-center">Engine Score</th>
                  <th className="px-8 py-5 border-b border-surface-300">Status</th>
                  <th className="px-8 py-5 border-b border-surface-300 text-right">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-300">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-white/5 transition-all duration-300 group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-surface-200 flex items-center justify-center font-mono text-[10px] text-brand-500 font-bold border border-surface-300">#</div>
                        <span className="font-mono text-xs text-white font-medium">{app.id}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-sm text-gray-400">
                      {new Date(app.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-sm font-black text-white bg-surface-200 px-3 py-1 rounded-lg border border-surface-300">{app.credit_score}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                        app.decision === 'Approved' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        app.decision === 'Manual Review' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                      }`}>
                        {app.decision}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-16 h-1 bg-surface-300 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(1 - app.probability) * 100}%` }}></div>
                        </div>
                        <span className="text-xs font-bold text-gray-300">{((1 - app.probability) * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, trend }) => (
  <div className="glass-card p-8 rounded-3xl hover:border-brand-500/30 transition-all duration-500 relative overflow-hidden group">
    <div className="flex justify-between items-start relative z-10">
      <div className={`p-4 rounded-2xl bg-surface-200 border border-surface-300 ${color} group-hover:scale-110 transition-transform duration-500`}>
        {icon}
      </div>
    </div>
    <div className="mt-8 relative z-10">
      <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-3xl font-black text-white tracking-tighter">{value}</h4>
      <p className="text-[10px] font-bold text-brand-500 mt-2 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-500">{trend}</p>
    </div>
    {/* Background Pattern */}
    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-brand-500/5 rounded-full blur-2xl group-hover:bg-brand-500/10 transition-all duration-500"></div>
  </div>
);

export default AdminDashboard;
