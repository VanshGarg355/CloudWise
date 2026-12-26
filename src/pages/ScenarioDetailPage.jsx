import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, HardDrive, Network, Users } from 'lucide-react';
import { fetchScenarioById } from '../api.js';
import ResultsDashboard from '../components/ResultsDashboard.jsx';

export default function ScenarioDetailPage() {
  const { id } = useParams();
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchScenarioById(id)
      .then(setScenario)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <div className="glass-card h-40 animate-pulse bg-white/5" />;
  }

  if (error) {
    return (
      <div className="glass-card border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
        <div className="font-bold text-lg mb-1">Could not load scenario</div>
        <div className="text-sm text-rose-300 mb-4">{error}</div>
        <Link to="/scenarios" className="text-sm font-semibold text-indigo-300 underline">
          ← Back to Saved Scenarios
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/scenarios"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Scenario Vault
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {scenario.name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
            <span className="font-mono bg-[#0b101b] border border-white/10 px-2 py-1 rounded-lg text-slate-300">
              {scenario.id}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              {scenario.workload?.users} users
            </span>
            <span className="inline-flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
              {scenario.workload?.storageGB} GB
            </span>
            <span className="inline-flex items-center gap-1">
              <Network className="w-3.5 h-3.5 text-amber-400" />
              {scenario.workload?.transferGB} GB egress
            </span>
          </div>
        </div>

        <button onClick={copyUrl} className="btn-secondary self-start shrink-0">
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy Share Link'}
        </button>
      </div>

      <ResultsDashboard result={scenario} />
    </div>
  );
}
