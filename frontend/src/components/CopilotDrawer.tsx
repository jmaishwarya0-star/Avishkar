import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Sparkles, 
  FileText, 
  Copy, 
  Check, 
  Send,
  Mail
} from 'lucide-react';
import type { Lead } from '../types/crm';

interface CopilotDrawerProps {
  lead: Lead | null;
  onClose: () => void;
  backendUrl: string;
  demoMode: boolean;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  lead,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'prep' | 'email' | 'score'>('prep');
  
  // Email state
  const [emailSubject, setEmailSubject] = useState(lead?.outreach_draft?.subject ?? '');
  const [emailBody, setEmailBody] = useState(lead?.outreach_draft?.body ?? '');
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);

  // Sync state if lead changes
  React.useEffect(() => {
    if (lead) {
      setEmailSubject(lead?.outreach_draft?.subject ?? 'Clinical Portfolio Review');
      setEmailBody(lead?.outreach_draft?.body ?? '');
      setEmailSent(false);
      setCopied(false);
    }
  }, [lead]);

  if (!lead) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(`Subject: ${emailSubject}\n\n${emailBody}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendEmail = () => {
    if (!lead.consent_verified) return;
    setEmailSent(true);
  };

  const meetingPrep = lead.meeting_prep_brief ?? {
    summary: 'Clinical trial evaluation for tertiary healthcare institution.',
    clinical_interest: 'Efficacy, dosing, and safety profile.',
    formulary_status: 'Under P&T committee review.',
    recommended_talking_points: ['Discuss clinical trial data', 'Detail distribution logistics'],
    objections_to_anticipate: ['Formulary price budget constraints'],
  };

  const talkingPoints = Array.isArray(meetingPrep.recommended_talking_points)
    ? meetingPrep.recommended_talking_points
    : [];

  const objections = Array.isArray(meetingPrep.objections_to_anticipate)
    ? meetingPrep.objections_to_anticipate
    : [];

  const scoreBreakdown = Array.isArray(lead.score_breakdown) ? lead.score_breakdown : [];
  const approvedIndications = Array.isArray(lead.outreach_draft?.approved_indications)
    ? lead.outreach_draft.approved_indications
    : [];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-[2px] flex justify-end transition-opacity">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                {lead.id}
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-200 text-slate-800">
                {lead.therapeutic_area}
              </span>
              {lead.is_stalled && (
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
                  Stalled Deal
                </span>
              )}
            </div>
            <h2 className="text-base font-bold text-slate-900">{lead.hcp_name}</h2>
            <p className="text-xs text-slate-600">{lead.hcp_title} • {lead.hospital_institution}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 px-5 text-xs font-semibold bg-white">
          <button
            onClick={() => setActiveTab('prep')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'prep'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Meeting Prep Brief</span>
          </button>
          
          <button
            onClick={() => setActiveTab('email')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'email'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Compliant Outreach Email</span>
          </button>

          <button
            onClick={() => setActiveTab('score')}
            className={`py-3 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'score'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Explainable Scoring</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* TAB 1: MEETING PREP BRIEF */}
          {activeTab === 'prep' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Stalled deal alert banner if applicable */}
              {lead.is_stalled && lead.stalled_reason && (
                <div className="p-3.5 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-900">Bottleneck Escalation Notice</h4>
                      <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                        {lead.stalled_reason}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Next Best Action Card */}
              <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-lg">
                <div className="flex items-center gap-1.5 text-xs font-bold text-teal-950 uppercase tracking-wide mb-1">
                  <Sparkles className="w-4 h-4 text-teal-700" />
                  <span>GenAI Recommended Next Best Action</span>
                </div>
                <p className="text-xs text-teal-900 font-medium leading-relaxed">
                  {lead.next_best_action || 'Review hospital clinical protocols.'}
                </p>
              </div>

              {/* Account Strategic Overview */}
              <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Strategic Account & Clinical Context
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {meetingPrep.summary}
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">Clinical Interest Area</span>
                    <span className="font-medium text-slate-800">{meetingPrep.clinical_interest}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">Hospital Formulary Status</span>
                    <span className="font-medium text-slate-800">{meetingPrep.formulary_status}</span>
                  </div>
                </div>
              </div>

              {/* Recommended Talking Points */}
              <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Recommended Scientific Talking Points
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {talkingPoints.map((tp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-700 mt-1.5 flex-shrink-0" />
                      <span>{tp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Anticipated Objections & Counters */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Anticipated Objections & Formulary Barriers
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {objections.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          )}

          {/* TAB 2: COMPLIANT OUTREACH EMAIL COMPOSER */}
          {activeTab === 'email' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Compliance Guardrail Warning Banner */}
              {!lead.consent_verified ? (
                <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-rose-800 font-bold text-xs uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-rose-700" />
                    <span>Promotional Outreach Blocked: HCP Marketing Consent Not Verified</span>
                  </div>
                  <p className="text-xs text-rose-700 leading-relaxed font-sans">
                    Under Indian UCPMP 2024 regulations and National Health Authority guidelines, commercial pharmaceutical marketing or unsolicited product literature cannot be dispatched without signed Form HCP-C1 on file.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => alert(`Triggered digital UCPMP Form C-1 SMS link dispatch to ${lead.hcp_name}`)}
                      className="text-xs font-semibold px-3 py-1.5 rounded bg-rose-700 text-white hover:bg-rose-800 transition-colors shadow-2xs"
                    >
                      Dispatch Form C-1 Digital Consent Request
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>UCPMP 2024 Compliance Check: <strong>PASSED</strong> (HCP Consent active)</span>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-700 uppercase font-bold">DCGI Cleared</span>
                </div>
              )}

              {/* Composer Form */}
              <div className="space-y-3 bg-white p-4 border border-slate-200 rounded-lg">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Line</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Message Body (Tailored for Clinical Efficacy)
                  </label>
                  <textarea
                    rows={8}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-800 font-sans leading-relaxed"
                  />
                </div>

                {/* Approved Indications Tagging */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-mono font-semibold uppercase text-slate-400 block mb-1">
                    Mandatory Regulatory Citations Appended
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {approvedIndications.map((ind, i) => (
                      <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied to Clipboard' : 'Copy Text'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!lead.consent_verified || emailSent}
                    onClick={handleSendEmail}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all ${
                      !lead.consent_verified
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : emailSent
                          ? 'bg-emerald-700 text-white'
                          : 'bg-teal-800 hover:bg-teal-900 text-white'
                    }`}
                  >
                    {emailSent ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                        <span>Email Sent & Logged</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5 text-teal-200" />
                        <span>Send Promotional Email</span>
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB 3: EXPLAINABLE SCORING */}
          {activeTab === 'score' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-white border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Qualification Score Breakdown
                    </h3>
                    <p className="text-xs text-slate-500">Multifactorial institutional scoring rubric</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-2xl font-extrabold text-teal-900">
                      {lead.qualification_score ?? 0}
                    </span>
                    <span className="text-slate-400 text-xs"> / 100</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {scoreBreakdown.map((item, idx) => {
                    const factorTitle = item.factor || item.criterion || item.label || item.category || 'Qualification Factor';
                    const factorPoints = item.points ?? item.score ?? item.value ?? 0;
                    const maxPoints = item.max_score ?? item.max_points ?? 25;
                    const subtitle = item.description || item.explanation;

                    return (
                      <div key={idx} className="space-y-1 pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{factorTitle}</span>
                          <span className="font-mono font-bold text-slate-700">{factorPoints} / {maxPoints}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-700 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, (factorPoints / Math.max(1, maxPoints)) * 100))}%` }}
                          />
                        </div>
                        {subtitle && (
                          <p className="text-[11px] text-slate-500 leading-snug">{subtitle}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Assignment Rationale */}
              {lead.assigned_rep && (
                <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Rep Assignment Rationale
                  </h4>
                  <div className="text-xs text-slate-700 space-y-1">
                    <div>Assigned Specialist: <strong>{lead.assigned_rep.name}</strong></div>
                    <div>Territory: <strong>{lead.assigned_rep.territory}</strong></div>
                    <div>Specialty Focus: <strong>{lead.assigned_rep.specialty}</strong></div>
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-200 mt-2">
                      {lead.assigned_rep.assignment_reason}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400">
              Pipeline: ₹{(lead.estimated_pipeline_value_lakhs ?? 0).toFixed(1)} Lakhs
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
          >
            Close Copilot
          </button>
        </div>

      </div>
    </div>
  );
};
