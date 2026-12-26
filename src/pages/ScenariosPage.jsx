import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Trash2,
  GitCompareArrows,
  FolderKanban,
  Users,
  TrendingDown,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { fetchScenarios, deleteScenario, formatINR } from '../api.js';

const MODEL_STYLE = {
  IaaS: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  PaaS: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
  SaaS: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
};

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchScenarios();
      setScenarios(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteScenario(id);
      setScenarios((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-1">
            Scenario Vault
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Saved Workloads
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Reopen shareable analyses or launch a side-by-side comparison in Compare Lab.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/" className="btn-secondary">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            New Analysis
          </Link>
          <Link to="/compare" className="btn-primary">
            <GitCompareArrows className="w-4 h-4" />
            Compare Lab
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-48 animate-pulse bg-white/5" />
          ))}
        </div>
      ) : scenarios.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-7 h-7 text-indigo-400" />
          </div>
          <h2 className="text-lg font-bold text-white mb-1">No scenarios saved yet</h2>
          <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">
            Run a workload simulation in Workload Studio and click &ldquo;Save Scenario&rdquo; to
            archive it here with a shareable link.
          </p>
          <Link to="/" className="btn-primary">
            <Sparkles className="w-4 h-4" />
            Open Workload Studio
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {scenarios.map((s) => {
            const lowest = [...(s.costs || [])].sort((a, b) => a.total - b.total)[0];
            const badgeStyle =
              MODEL_STYLE[s.serviceModel] || 'bg-slate-500/15 text-slate-300 border-white/10';
            return (
              <div
                key={s.id}
                className="glass-card p-5 flex flex-col justify-between gap-4 hover:border-indigo-400/40 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-white truncate">{s.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{s.category}</p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${badgeStyle}`}
                    >
                      {s.serviceModel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 my-3">
                    <div className="rounded-xl bg-[#0b101b] border border-white/5 p-3">
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3 text-indigo-400" />
                        Users
                      </div>
                      <div className="font-mono font-bold text-sm text-white mt-0.5">
                        {s.workload?.users ?? '—'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#0b101b] border border-white/5 p-3">
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <TrendingDown className="w-3 h-3 text-emerald-400" />
                        Savings
                      </div>
                      <div className="font-mono font-bold text-sm text-emerald-300 mt-0.5">
                        {formatINR(s.estimatedMonthlySavings)}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1.5">
                    <div className="flex justify-between">
                      <span>Deployment</span>
                      <span className="text-slate-200 font-medium">{s.deploymentModel} Cloud</span>
                    </div>
                    {lowest && (
                      <div className="flex justify-between">
                        <span>Lowest Plan</span>
                        <span className="font-mono text-emerald-300 font-semibold">
                          {formatINR(lowest.total)}/mo
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3 text-amber-400" />
                        SLA Breaches
                      </span>
                      <span className="font-mono text-slate-200">
                        {s.slaBreachHours?.length ?? 0} hrs
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <Link
                    to={`/scenario/${s.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Inspect Report
                  </Link>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
