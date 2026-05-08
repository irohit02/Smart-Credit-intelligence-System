// src/pages/Training.jsx
import React, { useState } from 'react';
import axios from 'axios';
import { 
  Upload, Database, Play, CheckCircle2, AlertCircle, 
  BarChart, Table as TableIcon, Loader2, Download, FileText
} from 'lucide-react';

const Training = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [training, setTraining] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  const [activeTab, setActiveTab] = useState('train'); // 'train' or 'predict'

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      // For preview, we could send to a /preview endpoint, but for demo we just show filename
    }
  };

  const handleTrain = async () => {
    if (!file) return;
    setTraining(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:5000/train', formData);
      setMetrics(res.data.metrics);
      setPreview(res.data.data_preview);
    } catch (err) {
      console.error("Training error:", err);
    } finally {
      setTraining(false);
    }
  };

  const handleBatchPredict = async () => {
    if (!file) return;
    setTraining(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:5000/batch-predict', formData);
      setBatchResults(res.data);
    } catch (err) {
      console.error("Batch predict error:", err);
    } finally {
      setTraining(false);
    }
  };

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-white">Model <span className="text-brand-500">Lab</span></h1>
          <p className="text-gray-400 max-w-xl mx-auto">Upload datasets to retrain the core engine or perform bulk risk assessments on multiple applicants.</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-10">
          <div className="bg-surface-100 p-1 rounded-2xl border border-surface-300 flex">
            <button 
              onClick={() => setActiveTab('train')}
              className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'train' ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'text-gray-500 hover:text-white'}`}
            >
              Model Training
            </button>
            <button 
              onClick={() => setActiveTab('predict')}
              className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'predict' ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'text-gray-500 hover:text-white'}`}
            >
              Batch Inference
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Upload Section */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card p-8 rounded-3xl animate-fade-in">
              <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
                <Database className="text-brand-500" />
                Data Ingestion
              </h2>
              
              <div 
                className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${file ? 'border-brand-500 bg-brand-500/5' : 'border-surface-300 hover:border-brand-500/50'}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
                }}
              >
                <input 
                  type="file" 
                  id="file-upload" 
                  className="hidden" 
                  accept=".csv"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${file ? 'bg-brand-500 text-white' : 'bg-surface-200 text-gray-500'}`}>
                    <Upload size={32} />
                  </div>
                  <div>
                    <p className="text-white font-bold">{file ? file.name : 'Select CSV Dataset'}</p>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">Supports .csv up to 50MB</p>
                  </div>
                </label>
              </div>

              <div className="mt-8">
                <button 
                  onClick={activeTab === 'train' ? handleTrain : handleBatchPredict}
                  disabled={!file || training}
                  className="btn-primary w-full py-4 text-lg rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {training ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Processing Engine...
                    </>
                  ) : (
                    <>
                      <Play size={20} />
                      {activeTab === 'train' ? 'Execute Training' : 'Run Batch Inference'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-surface-100 border border-surface-300 p-6 rounded-2xl flex gap-4">
              <div className="w-10 h-10 rounded-full bg-surface-200 flex items-center justify-center shrink-0">
                <FileText className="text-brand-500" size={20} />
              </div>
              <div className="text-sm">
                <h4 className="text-white font-bold mb-1">Data Requirements</h4>
                <p className="text-gray-500 leading-relaxed">Ensure your CSV includes columns for <code className="text-brand-400">loan_amount</code>, <code className="text-brand-400">annual_income</code>, and <code className="text-brand-400">total_debt</code> for accurate results.</p>
              </div>
            </div>
          </div>

          {/* Visualization Section */}
          <div className="lg:col-span-7">
            {training ? (
              <div className="glass-card h-full min-h-[400px] flex flex-col items-center justify-center p-12 rounded-3xl animate-pulse">
                <Loader2 className="w-16 h-16 text-brand-500 animate-spin mb-6" />
                <h3 className="text-2xl font-bold text-white mb-2">Refining Parameters</h3>
                <p className="text-gray-500 text-center max-w-sm">Optimizing cost function and evaluating cross-validation folds...</p>
              </div>
            ) : metrics && activeTab === 'train' ? (
              <div className="space-y-6 animate-fade-in">
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <MetricCard label="Training Accuracy" value={`${(metrics.accuracy * 100).toFixed(1)}%`} icon={<BarChart />} color="text-emerald-400" />
                  <MetricCard label="F1-Score (Weighted)" value={metrics.f1_score.toFixed(3)} icon={<CheckCircle2 />} color="text-brand-400" />
                </div>

                {/* Data Preview */}
                <div className="glass-card rounded-3xl overflow-hidden border-surface-300">
                  <div className="p-6 border-b border-surface-300 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <TableIcon className="text-brand-500" size={18} />
                      Sample Observations
                    </h3>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Head (5 Rows)</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-surface-100 text-gray-500 uppercase tracking-widest">
                        <tr>
                          {Object.keys(preview[0]).map(key => (
                            <th key={key} className="px-6 py-4">{key.replace('_', ' ')}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-300">
                        {preview.map((row, i) => (
                          <tr key={i} className="hover:bg-white/5 transition-colors">
                            {Object.values(row).map((val, j) => (
                              <td key={j} className="px-6 py-4 text-gray-300">{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : batchResults && activeTab === 'predict' ? (
              <div className="glass-card rounded-3xl overflow-hidden border-surface-300 animate-fade-in h-full">
                <div className="p-6 border-b border-surface-300 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="text-brand-500" size={18} />
                    Inference Results
                  </h3>
                  <button className="btn-secondary py-1.5 px-4 text-xs rounded-lg">
                    <Download size={14} /> Export Results
                  </button>
                </div>
                <div className="overflow-y-auto max-h-[500px]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-100 text-gray-500 sticky top-0 uppercase tracking-widest">
                      <tr>
                        <th className="px-6 py-4">Applicant ID</th>
                        <th className="px-6 py-4 text-center">Score</th>
                        <th className="px-6 py-4">Verdict</th>
                        <th className="px-6 py-4 text-right">PD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-300">
                      {batchResults.map((res, i) => (
                        <tr key={i} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 font-mono text-brand-500">#{res.id}</td>
                          <td className="px-6 py-4 text-center font-bold text-white">{res.score}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${res.decision === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                              {res.decision}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right text-gray-500">{(res.probability * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="glass-card h-full min-h-[400px] flex flex-col items-center justify-center p-12 rounded-3xl border-dashed border-2 border-surface-300/50 text-center animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-surface-200 flex items-center justify-center mb-6 text-surface-400">
                  <Play size={40} />
                </div>
                <h3 className="text-xl font-bold text-gray-400">Lab Idle</h3>
                <p className="text-gray-500 mt-2 max-w-xs">Upload a dataset on the left and choose an operation to begin the AI workflow.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, icon, color }) => (
  <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border-surface-300">
    <div className={`p-3 rounded-xl bg-surface-200 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{label}</p>
      <p className="text-2xl font-black text-white">{value}</p>
    </div>
  </div>
);

export default Training;
