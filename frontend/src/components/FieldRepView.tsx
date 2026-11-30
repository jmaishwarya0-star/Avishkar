import React from 'react';
import { 
  Building2, 
  ArrowRight, 
  ShieldAlert, 
  AlertTriangle,
  FileCheck2,
  Sparkles
} from 'lucide-react';
import type { Lead, RepSummary } from '../types/crm';

interface FieldRepViewProps {
  leads: Lead[];
  reps: RepSummary[];
  selectedRepId: string;
  onSelectLead: (lead: Lead) => void;
  onOpenIntake: () => void;
  apiError?: string | null;
}

export const FieldRepView: React.FC<FieldRepViewProps> = ({
  leads,
  reps,
  selectedRepId,
  onSelectLead,
  apiError,
}) => {
  const safeReps = Array.isArray(reps) ? reps : [];
  const safeLeads = Array.isArray(leads) ? leads : [];

  const currentRep = safeReps.find((r) => r.id === selectedRepId);

  // Filter leads assigned to current rep if not "all"
  const repLeads = safeLeads
    .filter((l) => (selectedRepId === 'all' ? true : l?.assigned_rep?.id === selectedRepId))
    .sort((a, b) => (b?.qualification_score ?? 0) - (a?.qualification_score ?? 0));

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Inline API warning banner if backend is not reachable */}
      {apiError && (
        <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Notice:</strong> {apiError}
            </span>
          </div>
          <span className="font-mono text-[10px] text-amber-800 uppercase px-2 py-0.5 rounded bg-amber-100 font-semibold">
            Cached Mode
          </span>
        </div>
      )}

      {/* Rep Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-800 text-white flex items-center justify-center font-bold text-lg font-mono">
            {currentRep ? (currentRep.name || 'RP').split(' ').map((n) => n[0]).join('').slice(0, 2) : 'ALL'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                {currentRep ? currentRep.name : 'All Active Territory Representatives'}
              </h2>
              {currentRep && (
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                  {currentRep.id}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {currentRep 
                ? `${currentRep.territory} • ${currentRep.specialty} • ${currentRep.email}`
                : 'Showing prioritized lead streams across all field medical key account reps.'
              }
            </p>
          </div>
        </div>

        {currentRep && (
          <div className="flex items-center gap-6 text-xs">
            <div className="text-right">
              <div className="font-mono text-base font-bold text-slate-900">
                {currentRep.active_leads ?? 0} / {currentRep.max_capacity ?? 15}
              </div>
              <div className="text-slate-400 font-mono text-[10px] uppercase">Active Load</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-base font-bold text-emerald-700">
                {currentRep.win_rate ?? 70}%
              </div>
              <div className="text-slate-400 font-mono text-[10px] uppercase">Formulary Win Rate</div>
            </div>
          </div>
        )}
      </div>

      {/* Prioritized Lead Stream Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Prioritized Field Opportunities ({repLeads.length})
          </h3>
          <p className="text-xs text-slate-500">Ordered by algorithmic qualification score and deal momentum</p>
        </div>
        <span className="text-xs font-mono text-slate-400">
          UCPMP Compliance Guardrails: <span className="text-emerald-700 font-semibold">Enforced</span>
        </span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {repLeads.map((lead) => {
          const isStalled = Boolean(lead?.is_stalled);
          const isDup = Boolean(lead?.is_duplicate);
          const consentOk = Boolean(lead?.consent_verified);
          const score = lead?.qualification_score ?? 0;
          const pipelineVal = lead?.estimated_pipeline_value_lakhs ?? 0;

          return (
            <div
              key={lead.id}
              onClick={() => onSelectLead(lead)}
              className={`bg-white rounded-xl border p-5 transition-all hover:shadow-md cursor-pointer flex flex-col justify-between group ${
                isDup 
                  ? 'border-rose-200 bg-rose-50/10' 
                  : isStalled 
                    ? 'border-amber-200 bg-amber-50/15' 
                    : 'border-slate-200 hover:border-teal-400'
              }`}
            >
              <div>
                
                {/* Top Badge Row */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      {lead.id}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-teal-50 text-teal-800 border border-teal-200">
                      {lead.therapeutic_area}
                    </span>
                    {isStalled && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-700" /> Stalled
                      </span>
                    )}
                    {isDup && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-900 border border-rose-300">
                        Duplicate
                      </span>
                    )}
                  </div>

                  {/* Qualification Score Tag */}
                  <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] text-slate-400 font-mono">Score:</span>
                    <span className={`font-mono text-xs font-extrabold ${
                      score >= 80 ? 'text-emerald-700' :
                      score >= 60 ? 'text-teal-700' : 'text-amber-700'
                    }`}>
                      {score}
                    </span>
                  </div>
                </div>

                {/* HCP & Institution */}
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-900 transition-colors">
                  {lead.hcp_name}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{lead.hcp_title}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="line-clamp-1">{lead.hospital_institution}</span>
                </div>

                {/* Next Best Action Callout Box */}
                <div className="mt-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-teal-900 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                    <span>NEXT BEST ACTION (AI)</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">
                    {lead.next_best_action || 'Review clinical trial protocol documentation.'}
                  </p>
                </div>

              </div>

              {/* Bottom Actions & Compliance Status */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                
                {/* Compliance Guardrail Indicator */}
                <div className="flex items-center gap-1.5">
                  {consentOk ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium font-mono">
                      <FileCheck2 className="w-3.5 h-3.5" /> UCPMP Consent On File
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-rose-700 font-bold font-mono bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                      <ShieldAlert className="w-3.5 h-3.5" /> Marketing Blocked
                    </span>
                  )}
                </div>

                {/* Pipeline Value and Arrow */}
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 text-xs">
                    ₹{pipelineVal.toFixed(1)} Lakhs
                  </span>
                  <div className="p-1 rounded bg-slate-100 group-hover:bg-teal-700 group-hover:text-white text-slate-600 transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>

              </div>

            </div>
          );
        })}
      </div>

      {repLeads.length === 0 && (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500 text-xs">
          No leads currently assigned.
        </div>
      )}

    </div>
  );
};
