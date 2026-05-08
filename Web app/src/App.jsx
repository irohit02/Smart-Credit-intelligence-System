// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Calculator from './pages/Calculator';
import Home from './pages/Home';
import Chatbot from './pages/Chatbot';
import SmartCreditIntelligenceSystemDocumentation from './pages/FinTrackDocumentation';
import AdminDashboard from './pages/AdminDashboard';
import Training from './pages/Training';
import Monitoring from './pages/Monitoring';
import InsightLab from './pages/InsightLab';
import NotebookExplorer from './pages/NotebookExplorer';
import CommandPalette from './components/CommandPalette';
import FloatingChat from './components/FloatingChat';

function App() {
  return (
    <Router>
      <div className="App flex flex-col h-screen">
        <Navbar />
        <CommandPalette />
        <FloatingChat />
        <main className="flex-grow overflow-hidden pt-20">
          <div className="scroll-free-container h-full">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/predictor" element={<Calculator />} />
              <Route path="/chatbot" element={<Chatbot />} />
              <Route path="/docs" element={<SmartCreditIntelligenceSystemDocumentation />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/lab" element={<Training />} />
              <Route path="/insights" element={<InsightLab />} />
              <Route path="/notebook" element={<NotebookExplorer />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
