// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, CreditCard, ChevronRight, Bell, Zap, ShieldAlert, Info } from "lucide-react";
import axios from "axios";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const location = useLocation();

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('http://localhost:5000/logs');
      setNotifications(res.data.slice(0, 5));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Predictor", path: "/predictor" },
    { name: "Docs", path: "/docs" },
    { name: "Model Lab", path: "/lab" },
    { name: "Insights", path: "/insights" },
    { name: "Notebook", path: "/notebook" },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? "bg-surface/80 backdrop-blur-md border-b border-surface-300/50 py-3" 
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group transition-all duration-300"
        >
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-110 transition-transform">
            <CreditCard className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight text-white group-hover:text-brand-400 transition-colors">
            Smart<span className="text-brand-500">Credit</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1 bg-surface-200/50 p-1 rounded-2xl border border-white/5 backdrop-blur-xl">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                location.pathname === link.path
                  ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-4">
          
          <div className="relative group cursor-pointer">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 group-hover:text-white group-hover:bg-white/10 transition-all relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-500 rounded-full border-2 border-surface shadow-[0_0_10px_#f97316]"></span>
            </div>
            
            {/* Tooltip/Dropdown Preview */}
            <div className="absolute top-full right-0 mt-4 w-72 glass-card p-4 rounded-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all z-50">
               <div className="space-y-3">
                 {notifications.length > 0 ? notifications.map((notif, i) => (
                   <div key={i} className="flex gap-3 items-start animate-fade-in">
                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                       notif.level === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500' :
                       notif.level === 'WARNING' ? 'bg-amber-500/10 text-amber-500' :
                       'bg-blue-500/10 text-blue-500'
                     }`}>
                       {notif.level === 'SUCCESS' ? <Zap size={14} /> : 
                        notif.level === 'WARNING' ? <ShieldAlert size={14} /> : 
                        <Info size={14} />}
                     </div>
                     <div className="text-[10px]">
                       <p className="text-white font-bold leading-tight">{notif.msg}</p>
                       <p className="text-gray-500 mt-0.5">{notif.time}</p>
                     </div>
                   </div>
                 )) : (
                   <div className="py-4 text-center text-xs text-gray-500">No recent messages</div>
                 )}
               </div>
            </div>
          </div>

          <Link 
            to="/admin"
            className="btn-primary py-2.5 px-6 rounded-xl text-sm font-bold shadow-lg shadow-brand-500/20"
          >
            Admin Dashboard
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div 
        className={`fixed inset-x-0 top-[72px] bg-surface-100 border-b border-surface-300 md:hidden transition-all duration-300 overflow-hidden ${
          isOpen ? "max-h-96 opacity-100 py-6" : "max-h-0 opacity-0 py-0"
        }`}
      >
        <div className="container mx-auto px-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`text-lg font-medium transition-colors ${
                location.pathname === link.path ? "text-brand-500" : "text-gray-400 hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          ))}
          <Link 
            to="/predictor" 
            onClick={() => setIsOpen(false)}
            className="btn-primary mt-2"
          >
            Start Predicting
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
