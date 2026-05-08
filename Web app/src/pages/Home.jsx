// src/pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, BarChart3, Users, ChevronRight, Play } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: <BarChart3 className="text-brand-500" />,
      title: "Real-time Analysis",
      desc: "Instant credit scoring using state-of-the-art machine learning models."
    },
    {
      icon: <ShieldCheck className="text-brand-500" />,
      title: "Explainable AI",
      desc: "Understand the 'why' behind every decision with detailed risk factor analysis."
    },
    {
      icon: <Zap className="text-brand-500" />,
      title: "Predictive Insights",
      desc: "Assess loan repayment feasibility and default risk before taking action."
    }
  ];

  const stats = [
    { label: "Model Precision", value: "94.8%" },
    { label: "Training Epochs", value: "250+" },
    { label: "Feature Vectors", value: "42" }
  ];

  return (
    <div className="bg-surface selection:bg-brand-500/30">
      {/* Hero Section */}
      <section className="relative pt-12 pb-12 md:pt-20 md:pb-20 overflow-hidden gradient-mesh">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
            
            <h1 className="text-5xl md:text-7xl font-black tracking-tight animate-fade-in-up">
              <span className="text-gradient">Smart Credit</span> <br />
              <span className="text-brand-gradient">Intelligence System</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl animate-fade-in-up [animation-delay:200ms]">
              Unlock precise loan risk evaluations with our high-performance AI. 
              Built for transparency, designed for financial accuracy.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 animate-fade-in-up [animation-delay:400ms]">
              <Link to="/predictor" className="btn-primary py-4 px-8 text-lg rounded-xl w-full sm:w-auto">
                Launch Predictor <ChevronRight size={20} />
              </Link>
              <Link to="/docs" className="btn-secondary py-4 px-8 text-lg rounded-xl w-full sm:w-auto">
                <Play size={20} className="fill-white" /> How it Works
              </Link>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-8 md:gap-16 pt-16 animate-fade-in [animation-delay:600ms]">
              {stats.map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">{s.value}</div>
                  <div className="text-sm text-gray-500 font-medium uppercase tracking-widest">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Abstract Background Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-500/5 blur-[120px] rounded-full -z-0"></div>
      </section>

      {/* Features Grid */}
      <section className="py-24 border-t border-surface-300/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-8 rounded-3xl hover:border-brand-500/50 transition-all duration-500 group">
                <div className="w-14 h-14 rounded-2xl bg-surface-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                <p className="text-gray-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-surface-100/30">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16 text-gradient">Trusted by Professionals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Testimonial 
              quote="This system transformed my financial planning. Knowing my risk before applying saved me from potential setbacks!"
              name="Rohit"
              role="Financial Analyst"
            />
            <Testimonial 
              quote="The insights from this system are clear and help me make smarter financial choices. Highly recommended."
              name="Rudransh"
              role="Investment Lead"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-surface-300/30">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <CreditCard className="text-brand-500" size={24} />
              <span className="text-xl font-bold tracking-tight text-white">Smart<span className="text-brand-500">Credit</span></span>
            </div>
            <div className="text-sm text-gray-500">
              © 2026 Smart Credit Intelligence. Developed by <span className="text-brand-500 font-semibold">Diya Yadav</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-400">
              <a href="#" className="hover:text-brand-500 transition-colors">Privacy</a>
              <a href="#" className="hover:text-brand-500 transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const Testimonial = ({ quote, name, role }) => (
  <div className="glass-card p-8 rounded-3xl relative">
    <div className="text-brand-500 mb-4 text-4xl font-serif">"</div>
    <p className="text-gray-300 italic mb-6 relative z-10 leading-relaxed">
      {quote}
    </p>
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-surface-300 flex items-center justify-center font-bold text-brand-500 uppercase">
        {name[0]}
      </div>
      <div>
        <div className="font-bold text-white">{name}</div>
        <div className="text-xs text-gray-500 uppercase tracking-widest">{role}</div>
      </div>
    </div>
  </div>
);

const CreditCard = ({ className, size }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <rect width="20" height="14" x="2" y="5" rx="2"/>
    <line x1="2" x2="22" y1="10" y2="10"/>
  </svg>
);

export default Home;
