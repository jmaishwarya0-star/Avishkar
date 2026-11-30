import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  UserCheck, 
  FileBadge,
  ArrowRight,
  RefreshCw,
  Building,
  Info
} from 'lucide-react';
import type { LeadChannel, ProcessLeadResponse, Lead } from '../types/crm';
import { processLeadIntake } from '../api';

interface LeadIntakeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  backendUrl: string;
  demoMode: boolean;
  onLeadCreated: (newLead: Lead) => void;
  onSelectLeadForCopilot?: (lead: Lead) => void;
}

export const LeadIntakeDrawer: React.FC<LeadIntakeDrawerProps> = ({
  isOpen,
  onClose,
  backendUrl,
  demoMode,
  onLeadCreated,
  onSelectLeadForCopilot
}) => {
  const [channel, setChannel] = useState<LeadChannel>('Medical Conference');
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<ProcessLeadResponse | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const sampleHighValueOncology = `DR. RAJESHWARI SENGUPTA, MD, DM (Medical Oncology)
Tata Memorial Centre, Advanced Centre for Treatment, Research and Education in Cancer (ACTREC), Mumbai.
Direct Office: Sector 22, Kharghar, Navi Mumbai - 410210.
Phone: +91 22 2740 5000 | Email: r.sengupta@tmc.gov.in
Inquiry: Looking for clinical evaluation data and Phase III comparative progression-free survival (PFS) statistics for new targeted EGFR Exon 20 kinase inhibitors. We are expanding our molecular oncology protocol for refractory NSCLC cases starting Q1 2027. Request institutional formulary dossier and clinical supply mechanism.`;

  const sampleDuplicateTest = `Dr. Rajeshwari Sengupta
Chief of Medical Oncology, Tata Memorial Hospital Mumbai
Dr. E Borges Road, Parel, Mumbai - 400012
Inquiry: Requesting hospital pricing list and drug monograph for oncology clinical trial inclusion. Urgent P&T meeting next month.`;

  const handleFillSample = (text: string, chan: LeadChannel) => {
    setRawText(text);
    setChannel(chan);
    setResult(null);
    setInlineNotice(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim() && !selectedFile) {
      setInlineNotice('Please supply either raw business card / inquiry text or attach a file.');
      return;
    }

    setIsSubmitting(true);
    setInlineNotice(null);

    const { result: res, error } = await processLeadIntake(backendUrl, demoMode, {
      raw_text: rawText,
      channel,
      file: selectedFile,
    });

    if (error) {
      setInlineNotice(error);
    }

    if (res?.lead) {
      setResult(res);
      onLeadCreated(res.lead);
    }

    setIsSubmitting(false);
  };

  const lead = result?.lead;
  const scoreBreakdown = Array.isArray(lead?.score_breakdown) ? lead.score_breakdown : [];
  const assignedRep = lead?.assigned_rep;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-[2px] flex justify-end transition-opacity">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-teal-800 text-white shadow-sm">
              <Sparkles className="w-4 h-4 text-teal-200" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Omnichannel Lead Intake & AI Enrichment</h2>
              <p className="text-xs text-slate-500">Autonomous OCR, Entity Resolution, Scoring & Rep Allocation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body Scroll */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Quick Pre-fill Samples */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                One-Click Test Scenarios
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleFillSample(sampleHighValueOncology, 'Medical Conference')}
                className="px-2.5 py-1.5 text-xs font-medium bg-white hover:bg-teal-50 hover:text-teal-900 text-slate-700 rounded border border-slate-200 hover:border-teal-300 transition-colors shadow-2xs text-left"
              >
                ⚡ Load High-Value Oncology Hospital Inquiry
              </button>
              <button
                type="button"
                onClick={() => handleFillSample(sampleDuplicateTest, 'Hospital Website Inquiry')}
                className="px-2.5 py-1.5 text-xs font-medium bg-white hover:bg-amber-50 hover:text-amber-900 text-slate-700 rounded border border-slate-200 hover:border-amber-300 transition-colors shadow-2xs text-left"
              >
                ⚠️ Load Duplicate Lead Test
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Channel Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Inbound Acquisition Channel
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as LeadChannel)}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 font-sans"
              >
                <option value="Medical Conference">Medical Conference (Booth / CME Badge Scan)</option>
                <option value="Hospital Website Inquiry">Hospital Website Inquiry (Clinical Portal)</option>
                <option value="Diagnostic Lab Portal">Diagnostic Lab Portal (Biomarker Test Request)</option>
                <option value="Distributor Network">Distributor Network (Consignment Lead)</option>
                <option value="Field Rep Note">Field Rep Note (In-person Doctor Visit)</option>
              </select>
            </div>

            {/* Drag & Drop File Zone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Business Card / Event Registration Document (PDF, PNG, JPG)
              </label>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                  selectedFile
                    ? 'border-teal-500 bg-teal-50/30'
                    : 'border-slate-200 hover:border-teal-400 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <Upload className="w-5 h-5 text-slate-400" />
                  {selectedFile ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
                      <FileBadge className="w-4 h-4 text-teal-700" />
                      <span>{selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-slate-600 font-medium">
                        Drag and drop business card scan or event PDF here, or <span className="text-teal-700 underline">browse files</span>
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">Supported: .pdf, .png, .jpg up to 10MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Raw Text Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Raw Inquiry / Business Card OCR Text
              </label>
              <textarea
                rows={5}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste verbatim inquiry text, doctor notes, institution address, or OCR dump..."
                className="w-full text-xs font-mono p-3 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-800 leading-relaxed"
              />
            </div>

            {inlineNotice && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>{inlineNotice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || (!rawText.trim() && !selectedFile)}
              className="w-full py-2.5 px-4 rounded-lg bg-teal-800 hover:bg-teal-900 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-teal-200" />
                  <span>Enriching via Life Sciences Knowledge Engine...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-teal-300" />
                  <span>Execute AI Intake & Rep Matching</span>
                </>
              )}
            </button>
          </form>

          {/* Live AI Result Section */}
          {lead && (
            <div className="space-y-4 pt-4 border-t border-slate-200 animate-in fade-in duration-200">
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Lead Processed: <span className="font-mono text-teal-700">{lead.id}</span>
                  </span>
                </div>
                {onSelectLeadForCopilot && (
                  <button
                    onClick={() => onSelectLeadForCopilot(lead)}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                  >
                    <span>Open Copilot</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Duplicate Warning Banner */}
              {result?.is_duplicate && (
                <div className="p-3.5 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-900">Duplicate Entity Conflict Detected</h4>
                      <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                        {result.duplicate_note || 'Existing HCP or hospital account was matched with high confidence.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* HCP Identification Summary */}
              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{lead.hcp_name}</h3>
                    <p className="text-xs text-slate-600">{lead.hcp_title}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      <span>{lead.hospital_institution}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      ₹{(lead.estimated_pipeline_value_lakhs ?? 0).toFixed(1)} L
                    </span>
                    <p className="text-[10px] text-slate-400 font-mono">PIPELINE VALUE</p>
                  </div>
                </div>
              </div>

              {/* Explainable Score Gauge (0-100) & Point Breakdown */}
              <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Explainable Qualification Score
                  </span>
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className={`text-xl font-extrabold ${
                      (lead.qualification_score ?? 0) >= 80 ? 'text-emerald-700' :
                      (lead.qualification_score ?? 0) >= 60 ? 'text-teal-700' : 'text-amber-700'
                    }`}>
                      {lead.qualification_score ?? 0}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">/ 100</span>
                  </div>
                </div>

                {/* Score Progress Bar */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      (lead.qualification_score ?? 0) >= 80 ? 'bg-emerald-600' :
                      (lead.qualification_score ?? 0) >= 60 ? 'bg-teal-600' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, lead.qualification_score ?? 0)}%` }}
                  />
                </div>

                {/* Breakdown Bars */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {scoreBreakdown.map((item, idx) => {
                    const factorTitle = item.factor || item.criterion || item.label || item.category || 'Qualification Factor';
                    const factorPoints = item.points ?? item.score ?? item.value ?? 0;
                    const maxPoints = item.max_score ?? item.max_points ?? 25;
                    const subtitle = item.description || item.explanation;

                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700 truncate">{factorTitle}</span>
                          <span className="font-mono text-slate-600 text-[11px] font-semibold">
                            {factorPoints} / {maxPoints} pts
                          </span>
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

              {/* Smart Rep Assignment Card */}
              {assignedRep && (
                <div className="p-4 bg-teal-50/50 border border-teal-200/80 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-teal-700" />
                      <span className="text-xs font-bold text-teal-900 uppercase tracking-wide">
                        Optimal Territory Rep Assignment
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-teal-800 bg-white px-2 py-0.5 rounded border border-teal-200">
                      Match: {assignedRep.match_score ?? 90}%
                    </span>
                  </div>

                  <div className="pt-1">
                    <div className="text-sm font-bold text-slate-900">{assignedRep.name}</div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {assignedRep.territory} • {assignedRep.specialty}
                    </div>
                    <p className="text-xs text-slate-700 mt-2 bg-white/70 p-2.5 rounded border border-teal-100 leading-relaxed font-sans">
                      <span className="font-semibold text-teal-950">Reasoning: </span>
                      {assignedRep.assignment_reason}
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-mono">
            {demoMode ? 'Engine: In-Memory Client Simulator' : `Endpoint: ${backendUrl}`}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
          >
            Close Panel
          </button>
        </div>

      </div>
    </div>
  );
};
