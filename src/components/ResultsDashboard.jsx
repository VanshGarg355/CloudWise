import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  BarChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ShieldCheck,
  Server,
  AlertTriangle,
  TrendingDown,
  Zap,
  Layers,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { formatINR } from '../api.js';

const DONUT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#38bdf8'];

const DARK_TOOLTIP = {
  backgroundColor: '#0b101b',
  borderColor: 'rgba(255,255,255,0.14)',
  borderRadius: '12px',
  color: '#f1f5f9',
  fontSize: '12px',
};

export default function ResultsDashboard({ result }) {
  if (!result) return null;

  const {
    recommendation,
    costs = [],
    scaling,
    overProvisioningPct,
    estimatedMonthlySavings,
    slaBreachHours = [],
  } = result;

  const lowestCost = [...costs].sort((a, b) => a.total - b.total)[0];
  const hourlyData = (scaling?.hourlyResults || []).map((row) => ({
    ...row,
    capacity: (row.activeInstances ?? 0) * 100,
    instances: row.activeInstances ?? 0,
  }));
  const donutData = costs.map((c) => ({ name: c.name, value: c.total }));
  const sortedCosts = [...costs].sort((a, b) => a.total - b.total);

  return (
    <div className="space-y-6">
      {/* Recommendation Spotlight Bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card-hover animate-fade-up p-6 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-indigo-500/15 blur-2xl" />
          <div className="flex items-center justify-between mb-3 relative">
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
              Recommended Service Model
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-400/25">
              <Server className="w-4 h-4 text-indigo-300" />
            </div>
          </div>
          <div className="text-3xl font-extrabold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent mb-2 relative">
            {recommendation.serviceModel}
          </div>
          <p className="text-sm text-slate-300 leading-relaxed relative">
            {recommendation.serviceReason}
          </p>
        </div>

        <div className="glass-card-hover animate-fade-up animate-delay-1 p-6 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-emerald-500/15 blur-2xl" />
          <div className="flex items-center justify-between mb-3 relative">
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
              Recommended Deployment Model
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/25">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
            </div>
          </div>
          <div className="text-3xl font-extrabold bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent mb-2 relative">
            {recommendation.deploymentModel} Cloud
          </div>
          <p className="text-sm text-slate-300 leading-relaxed relative">
            {recommendation.deploymentReason}
          </p>
        </div>
      </div>

      {/* Conflict Alerts */}
      {recommendation.conflicts?.length > 0 && (
        <div className="animate-fade-up animate-delay-2 rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Requirement Priority &amp; Conflicts Resolved
          </div>
          {recommendation.conflicts.map((msg, i) => (
            <p key={i} className="text-sm text-amber-100/90">
              {msg}
            </p>
          ))}
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card-hover animate-fade-up animate-delay-1 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2">
            <TrendingDown className="w-4 h-4 text-amber-400" />
            Over-Provisioning Waste
          </div>
          <div className="text-2xl font-mono font-bold text-white">{overProvisioningPct}%</div>
          <div className="text-[11px] text-slate-400 mt-1">
            vs fixed peak ({scaling?.peakInstances ?? 0} inst)
          </div>
        </div>

        <div className="glass-card-hover animate-fade-up animate-delay-2 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2">
            <Zap className="w-4 h-4 text-emerald-400" />
            Est. Monthly Savings
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-300">
            {formatINR(estimatedMonthlySavings)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">elastic vs fixed peak</div>
        </div>

        <div className="glass-card-hover animate-fade-up animate-delay-3 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2">
            <AlertTriangle
              className={`w-4 h-4 ${slaBreachHours.length > 0 ? 'text-rose-400' : 'text-emerald-400'}`}
            />
            SLA Breach Hours
          </div>
          <div
            className={`text-2xl font-mono font-bold ${
              slaBreachHours.length > 0 ? 'text-rose-400' : 'text-emerald-300'
            }`}
          >
            {slaBreachHours.length} hr{slaBreachHours.length === 1 ? '' : 's'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {slaBreachHours.length > 0
              ? `At ${slaBreachHours.map((h) => `${String(h).padStart(2, '0')}:00`).slice(0, 3).join(', ')}${slaBreachHours.length > 3 ? '…' : ''}`
              : 'Zero SLA breaches'}
          </div>
        </div>

        <div className="glass-card-hover animate-fade-up animate-delay-4 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            Lowest Monthly Cost
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {lowestCost ? formatINR(lowestCost.total) : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{lowestCost?.name || ''}</div>
        </div>
      </div>

      {/* Composed Chart: Area (Demand) + Bar (Capacity) + Line (Instances) */}
      <div className="glass-card animate-fade-up animate-delay-2 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-bold text-white">
              24-Hour Elastic Scaling Telemetry
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Composed view: Traffic Demand (Area) · Provisioned Capacity (Bars) · Active Instances (Line)
            </p>
          </div>
          {slaBreachHours.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 text-xs font-semibold border border-rose-400/30">
              <AlertTriangle className="w-3.5 h-3.5" />
              SLA Alert: {slaBreachHours.length} hr(s)
            </span>
          )}
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={hourlyData}>
              <defs>
                <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="hour"
                tickFormatter={(h) => `${String(h).padStart(2, '0')}h`}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
              />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: '#34d399' }}
              />
              <Tooltip contentStyle={DARK_TOOLTIP} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#cbd5e1' }} />
              <Bar
                yAxisId="left"
                dataKey="capacity"
                name="Capacity (RPS)"
                fill="rgba(245, 158, 11, 0.35)"
                stroke="#f59e0b"
                radius={[4, 4, 0, 0]}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="rps"
                name="Demand (RPS)"
                stroke="#818cf8"
                strokeWidth={2.5}
                fill="url(#demandGrad)"
              />
              <Line
                yAxisId="right"
                type="stepAfter"
                dataKey="instances"
                name="Active Instances"
                stroke="#34d399"
                strokeWidth={2.5}
                dot={{ r: 2.5, fill: '#34d399' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Donut Chart + Horizontal Bar Chart (completely different from original vertical bars!) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card animate-fade-up animate-delay-3 p-6">
          <h3 className="text-base font-bold text-white mb-1">Cost Distribution Share</h3>
          <p className="text-xs text-slate-400 mb-4">Donut breakdown across deployment options</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={98}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="rgba(11,16,27,0.8)"
                  strokeWidth={2}
                >
                  {donutData.map((_, idx) => (
                    <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(val)} contentStyle={DARK_TOOLTIP} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#cbd5e1' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card animate-fade-up animate-delay-4 p-6">
          <h3 className="text-base font-bold text-white mb-1">Ranked Monthly Estimates</h3>
          <p className="text-xs text-slate-400 mb-4">Horizontal comparison from lowest to highest cost</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedCosts} layout="vertical" margin={{ left: 16, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fontSize: 11, fill: '#e2e8f0' }}
                />
                <Tooltip formatter={(val) => formatINR(val)} contentStyle={DARK_TOOLTIP} />
                <Bar dataKey="total" name="Monthly Cost" radius={[0, 8, 8, 0]}>
                  {sortedCosts.map((_, idx) => (
                    <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Cost Breakdown Table */}
      <div className="glass-card animate-fade-up p-6 overflow-x-auto">
        <h3 className="text-base font-bold text-white mb-4">Detailed Cost Ledger (INR / Month)</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-3 pr-4">Option</th>
              <th className="py-3 px-4">Compute</th>
              <th className="py-3 px-4">Storage</th>
              <th className="py-3 px-4">Egress</th>
              <th className="py-3 pl-4 text-right">Total / mo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sortedCosts.map((c, idx) => {
              const isBest = idx === 0;
              return (
                <tr key={c.name} className={isBest ? 'bg-emerald-500/5' : ''}>
                  <td className="py-3 pr-4 font-semibold text-white flex items-center gap-2">
                    {isBest && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {c.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">{formatINR(c.compute)}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{formatINR(c.storage)}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{formatINR(c.transfer ?? c.network ?? 0)}</td>
                  <td
                    className={`py-3 pl-4 text-right font-mono font-bold ${
                      isBest ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {formatINR(c.total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
