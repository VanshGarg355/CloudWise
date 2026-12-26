import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { GitCompareArrows, Sparkles } from 'lucide-react';
import { fetchScenarios, formatINR } from '../api.js';

export default function ComparePage() {
  const [scenarios, setScenarios] = useState([]);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScenarios()
      .then((data) => {
        setScenarios(data);
        if (data.length >= 1) setLeftId(data[0].id);
        if (data.length >= 2) setRightId(data[1].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const left = scenarios.find((s) => s.id === leftId);
  const right = scenarios.find((s) => s.id === rightId);

  const chartData =
    left && right
      ? left.costs.map((c, idx) => ({
          option: c.name,
          [left.name]: c.total,
          [right.name]: right.costs[idx]?.total ?? 0,
        }))
      : [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-1">
          Side-by-Side Analytics
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Compare Lab
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Contrast any two saved workloads across service model, scaling efficiency, and monthly cost.
        </p>
      </div>

      {loading ? (
        <div className="glass-card h-40 animate-pulse bg-white/5" />
      ) : scenarios.length < 2 ? (
        <div className="glass-card p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center mx-auto mb-4">
            <GitCompareArrows className="w-7 h-7 text-indigo-400" />
          </div>
          <h2 className="text-lg font-bold text-white mb-1">Need at least two scenarios</h2>
          <p className="text-sm text-slate-400 mb-6">
            Save two or more workloads from Workload Studio to unlock side-by-side comparison.
          </p>
          <Link to="/" className="btn-primary">
            <Sparkles className="w-4 h-4" />
            Create a Scenario
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 glass-card p-5">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Baseline Scenario (A)
              </span>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="input-dark mt-2"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.serviceModel} · {s.deploymentModel})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Challenger Scenario (B)
              </span>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="input-dark mt-2"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.serviceModel} · {s.deploymentModel})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {left && right && (
            <>
              <div className="glass-card p-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-400">
                      <th className="py-3 pr-4">Metric</th>
                      <th className="py-3 px-4 text-indigo-300">{left.name}</th>
                      <th className="py-3 px-4 text-emerald-300">{right.name}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-400">Service Model</td>
                      <td className="py-3 px-4 font-bold text-white">{left.serviceModel}</td>
                      <td className="py-3 px-4 font-bold text-white">{right.serviceModel}</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-400">Deployment Model</td>
                      <td className="py-3 px-4 text-slate-200">{left.deploymentModel} Cloud</td>
                      <td className="py-3 px-4 text-slate-200">{right.deploymentModel} Cloud</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-400">Over-Provisioning Waste</td>
                      <td className="py-3 px-4 font-mono text-amber-300">{left.overProvisioningPct}%</td>
                      <td className="py-3 px-4 font-mono text-amber-300">{right.overProvisioningPct}%</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-400">Est. Monthly Savings</td>
                      <td className="py-3 px-4 font-mono text-emerald-300 font-semibold">
                        {formatINR(left.estimatedMonthlySavings)}
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-300 font-semibold">
                        {formatINR(right.estimatedMonthlySavings)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-400">SLA Breach Hours</td>
                      <td className="py-3 px-4 font-mono text-slate-200">{left.slaBreachHours.length}</td>
                      <td className="py-3 px-4 font-mono text-slate-200">{right.slaBreachHours.length}</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-400">Peak Instances</td>
                      <td className="py-3 px-4 font-mono text-slate-200">{left.scaling.peakInstances}</td>
                      <td className="py-3 px-4 font-mono text-slate-200">{right.scaling.peakInstances}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4">
                  Monthly Cost Side-by-Side
                </h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="option" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <Tooltip
                        formatter={(val) => formatINR(val)}
                        contentStyle={{
                          backgroundColor: '#0b101b',
                          borderColor: 'rgba(255,255,255,0.12)',
                          borderRadius: '12px',
                          color: '#f1f5f9',
                        }}
                      />
                      <Legend wrapperStyle={{ color: '#cbd5e1', fontSize: 12 }} />
                      <Bar dataKey={left.name} fill="#6366f1" radius={[6, 6, 0, 0]} />
                      <Bar dataKey={right.name} fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
