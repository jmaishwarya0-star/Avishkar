import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  TrendingUp, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  Search, 
  ChevronRight, 
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import type { DashboardResponse, Lead } from '../types/crm';

interface SalesManagerViewProps {
  dashboard: DashboardResponse;
  onSelectLead: (lead: Lead) => void;
  onOpenIntake: () => void;
  apiError?: string | null;
}

export const SalesManagerView: React.FC<SalesManagerViewProps> = ({
  dashboard,
  onSelectLead,
  apiError,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTherapeutic, setFilterTherapeutic] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Defensive field unwrapping
  const metrics = dashboard?.metrics ?? {
    total_leads: 0,
    qualified_leads: 0,
    pipeline_value_lakhs: 0,
    avg_assignment_time_mins: 0,
    stalled_deals_count: 0,
  };

  const reps = Array.isArray(dashboard?.reps) ? dashboard.reps : [];
  const leads = Array.isArray(dashboard?.leads) ? dashboard.leads : [];
  const therapeuticBreakdown = Array.isArray(dashboard?.therapeutic_breakdown)
    ? dashboard.therapeutic_breakdown
    : [];

  const filteredLeads = leads.filter((lead) => {
    if (!lead) return false;
    const hcp = String(lead.hcp_name ?? '').toLowerCase();
    const hosp = String(lead.hospital_institution ?? '').toLowerCase();
    const id = String(lead.id ?? '').toLowerCase();
    const repName = String(lead.assigned_rep?.name ?? '').toLowerCase();
    const q = searchTerm.toLowerCase();

    const matchesSearch = hcp.includes(q) || hosp.includes(q) || id.includes(q) || repName.includes(q);
    const matchesArea = filterTherapeutic === 'all' || lead.therapeutic_area === filterTherapeutic;
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'stalled'
        ? lead.is_stalled
        : filterStatus === 'duplicate'
        ? lead.is_duplicate
        : lead.status === filterStatus);

    return matchesSearch && matchesArea && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Inline API warning banner if backend connection dropped or returned 404/500 */}
      {apiError && (
        <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Backend Notice:</strong> {apiError}
            </span>
          </div>
          <span className="font-mono text-[10px] text-amber-800 uppercase px-2 py-0.5 rounded bg-amber-100 font-semibold">
            Using Local Guard
          </span>
        </div>
      )}

      {/* 5 KPI Metric Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Total Leads */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Leads</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-slate-900">
              {metrics.total_leads ?? 0}
            </span>
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-mono">Omnichannel inbound intake</p>
        </div>

        {/* Qualified Leads */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Qualified Leads</span>
            <Sparkles className="w-4 h-4 text-teal-700" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-teal-900">
              {metrics.qualified_leads ?? 0}
            </span>
            <span className="text-xs font-mono text-slate-500">
              ({Math.round(((metrics.qualified_leads ?? 0) / Math.max(1, metrics.total_leads ?? 1)) * 100)}%)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Score ≥ 70 / 100 verified</p>
        </div>

        {/* Pipeline Value in Lakhs */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pipeline Value</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-slate-700">₹</span>
            <span className="font-mono text-2xl font-bold text-slate-900">
              {(metrics.pipeline_value_lakhs ?? 0).toFixed(1)}
            </span>
            <span className="text-xs font-semibold text-slate-500">Lakhs</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-mono">Weighted formulary target</p>
        </div>

        {/* Avg Assignment Time */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Assignment</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-slate-900">
              {metrics.avg_assignment_time_mins ?? 4.2}
            </span>
            <span className="text-xs font-medium text-slate-500">minutes</span>
          </div>
          <p className="text-[11px] text-emerald-700 mt-1 font-medium">98.4% automated dispatch</p>
        </div>

        {/* Stalled Deals Alert */}
        <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-2xs">
          <div className="flex items-center justify-between text-amber-800 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Stalled Deals</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-amber-800">
              {metrics.stalled_deals_count ?? 0}
            </span>
            <span className="text-xs font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
              Needs Escalation
            </span>
          </div>
          <p className="text-[11px] text-amber-800/80 mt-1">Pending procurement / P&T</p>
        </div>

      </div>

      {/* Middle Grid: Rep Workload & Capacity Bars + Territory/Therapeutic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Rep Workload & Capacity */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Field Representative Workload & Capacity
              </h3>
              <p className="text-xs text-slate-500">Active institutional leads vs max capacity quotas</p>
            </div>
            <span className="font-mono text-[11px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/50">
              {reps.length} Territory Specialists
            </span>
          </div>

          <div className="space-y-4">
            {reps.map((rep) => {
              const activeCount = rep.active_leads ?? 0;
              const maxCap = Math.max(1, rep.max_capacity ?? 15);
              const utilPct = Math.round((activeCount / maxCap) * 100);
              const isOverloaded = utilPct >= 85;
              return (
                <div key={rep.id} className="space-y-1.5 group">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{rep.name}</span>
                      <span className="text-slate-400 ml-2 font-mono text-[11px]">
                        {rep.territory} • {(rep.specialty || '').split('&')[0]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className={`text-[11px] font-bold ${isOverloaded ? 'text-amber-700' : 'text-slate-700'}`}>
                        {activeCount} / {maxCap} leads
                      </span>
                      <span className="text-slate-400 text-[10px]">({utilPct}%)</span>
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOverloaded ? 'bg-amber-500' : 'bg-teal-700'
                      }`}
                      style={{ width: `${Math.min(100, utilPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Therapeutic & Territory Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-1">
              Therapeutic Area Concentration
            </h3>
            <p className="text-xs text-slate-500 mb-4">Pipeline contribution by clinical discipline</p>

            <div className="space-y-3">
              {therapeuticBreakdown.map((item) => (
                <div key={item.area} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.area}</span>
                    <span className="font-mono font-bold text-slate-900">
                      ₹{(item.value_lakhs ?? 0).toFixed(1)} L
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-800 rounded-full"
                      style={{ width: `${Math.min(100, ((item.value_lakhs ?? 0) / 150) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>National Territory Coverage</span>
              <span className="font-mono font-semibold text-emerald-700">100% Active</span>
            </div>
          </div>
        </div>

      </div>

      {/* Filterable Master Lead Pipeline Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Master Life Sciences Lead Pipeline</h3>
            <p className="text-xs text-slate-500">Select any row to launch the GenAI Opportunity Copilot</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search HCP, hospital, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg w-52 focus:outline-none focus:ring-1 focus:ring-teal-700 font-sans"
              />
            </div>

            {/* Therapeutic Filter */}
            <select
              value={filterTherapeutic}
              onChange={(e) => setFilterTherapeutic(e.target.value)}
              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-700 font-sans"
            >
              <option value="all">All Specialties</option>
              <option value="Oncology">Oncology</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Rare Diseases">Rare Diseases</option>
              <option value="Endocrinology">Endocrinology</option>
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-700 font-sans"
            >
              <option value="all">All Statuses</option>
              <option value="stalled">⚠️ Stalled Deals</option>
              <option value="duplicate">🛑 Flagged Duplicates</option>
              <option value="Procurement Review">Procurement Review</option>
              <option value="Demo / Scientific Pitch">Demo / Scientific Pitch</option>
              <option value="Assigned">Assigned</option>
            </select>

          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Lead ID & HCP</th>
                <th className="py-3 px-4 font-semibold">Institution & Area</th>
                <th className="py-3 px-4 font-semibold">Channel</th>
                <th className="py-3 px-4 font-semibold text-center">Score</th>
                <th className="py-3 px-4 font-semibold text-right">Pipeline (₹ Lakhs)</th>
                <th className="py-3 px-4 font-semibold">Assigned Rep</th>
                <th className="py-3 px-4 font-semibold">Status / Alerts</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => {
                const isStalled = Boolean(lead?.is_stalled);
                const isDup = Boolean(lead?.is_duplicate);
                const score = lead?.qualification_score ?? 0;
                const valueLakhs = lead?.estimated_pipeline_value_lakhs ?? 0;
                const rep = lead?.assigned_rep;

                return (
                  <tr
                    key={lead.id}
                    onClick={() => onSelectLead(lead)}
                    className={`cursor-pointer transition-colors hover:bg-slate-50/80 ${
                      isDup ? 'bg-rose-50/30' : isStalled ? 'bg-amber-50/20' : ''
                    }`}
                  >
                    {/* ID & HCP */}
                    <td className="py-3 px-4">
                      <div className="font-mono text-[11px] font-bold text-slate-500">{lead.id}</div>
                      <div className="font-semibold text-slate-900 mt-0.5 text-xs">{lead.hcp_name}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs">{lead.hcp_title}</div>
                    </td>

                    {/* Institution */}
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800 line-clamp-1">{lead.hospital_institution}</div>
                      <span className="inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {lead.therapeutic_area}
                      </span>
                    </td>

                    {/* Channel */}
                    <td className="py-3 px-4 text-slate-600 font-sans">
                      {lead.channel}
                    </td>

                    {/* Score */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded font-mono font-bold text-xs ${
                        score >= 80 
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                          : score >= 60 
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {score}
                      </span>
                    </td>

                    {/* Pipeline Value */}
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      ₹{valueLakhs.toFixed(1)} L
                    </td>

                    {/* Rep */}
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{rep?.name ?? 'Assigned Rep'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{(rep?.territory ?? '').split(' ')[0]}</div>
                    </td>

                    {/* Status & Flags */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        {isDup ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-800 border border-rose-300">
                            <ShieldAlert className="w-3 h-3" /> Duplicate
                          </span>
                        ) : isStalled ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300">
                            <AlertCircle className="w-3 h-3 text-amber-700" /> Stalled Deal
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-800 border border-slate-200">
                            {lead.status}
                          </span>
                        )}
                        {!lead.consent_verified && (
                          <span className="text-[10px] font-mono text-rose-600 font-semibold">
                            ⚠️ Consent Pending
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLead(lead);
                        }}
                        className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-800 transition-colors"
                        title="Open Copilot"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredLeads.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-xs">
            No leads match current search or filters.
          </div>
        )}

      </div>

    </div>
  );
};
