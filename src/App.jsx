import React, { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import {
  Sparkles,
  FolderKanban,
  GitCompareArrows,
  BookOpenCheck,
  Menu,
  X,
  Activity,
  Cpu,
} from 'lucide-react';
import AnalyzerPage from './pages/AnalyzerPage.jsx';
import ScenariosPage from './pages/ScenariosPage.jsx';
import ScenarioDetailPage from './pages/ScenarioDetailPage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import HowWeDecidePage from './pages/HowWeDecidePage.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Workload Studio', icon: Sparkles, end: true },
  { to: '/scenarios', label: 'Saved Scenarios', icon: FolderKanban },
  { to: '/compare', label: 'Compare Lab', icon: GitCompareArrows },
  { to: '/how-we-decide', label: 'Methodology', icon: BookOpenCheck },
];

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-gradient-to-r from-indigo-500/20 to-violet-500/10 text-white border border-indigo-400/30 shadow-inner'
        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
    }`;

  return (
    <div className="min-h-screen flex bg-transparent text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0b101b]/95 backdrop-blur-xl border-r border-white/10 z-40">
        <div className="h-20 px-6 flex items-center gap-3 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-emerald-400 p-[1px] shadow-lg shadow-indigo-500/25">
            <div className="w-full h-full rounded-[11px] bg-[#0b101b] flex items-center justify-center">
              <Cpu className="w-5 h-5 text-indigo-300" />
            </div>
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-emerald-300 bg-clip-text text-transparent">
              NimbusIQ
            </div>
            <div className="text-[11px] font-medium text-slate-400 tracking-wide">
              FinOps &amp; Cloud Advisor
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="w-4 h-4 shrink-0 text-indigo-400 group-hover:text-indigo-300" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 m-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-emerald-500/5 border border-white/10">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>Engine Ready</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Deterministic 720-hour monthly FinOps model with ABES Cloud Rate Card.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-[#0b101b] border-r border-white/10 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5 font-extrabold text-white">
                <Cpu className="w-5 h-5 text-indigo-400" />
                <span>NimbusIQ</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1.5">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  <Icon className="w-4 h-4 text-indigo-400" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Mobile Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-16 px-4 flex items-center justify-between bg-[#0b101b]/90 backdrop-blur-xl border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <span className="font-extrabold tracking-tight text-white">NimbusIQ</span>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<AnalyzerPage />} />
            <Route path="/scenarios" element={<ScenariosPage />} />
            <Route path="/scenario/:id" element={<ScenarioDetailPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/how-we-decide" element={<HowWeDecidePage />} />
          </Routes>
        </main>

        <footer className="border-t border-white/5 py-5 px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>NimbusIQ · Intelligent Cloud Service-Model &amp; Cost Advisor</span>
            <span className="font-mono text-[11px] text-slate-500">
              30-day cycle · 720 hrs · IaaS / PaaS / SaaS
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
