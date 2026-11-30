import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  Activity, 
  Wifi, 
  WifiOff, 
  RotateCw, 
  Sparkles, 
  Users, 
  UserCheck, 
  ChevronDown,
  SlidersHorizontal,
  Check,
  AlertCircle
} from 'lucide-react';
import type { RoleMode, RepSummary } from '../types/crm';
import { sanitizeBackendUrl, isLikelyValidUrl } from '../utils/url';

interface TopCommandBarProps {
  roleMode: RoleMode;
  onRoleChange: (role: RoleMode) => void;
  reps: RepSummary[];
  selectedRepId: string;
  onSelectRepId: (repId: string) => void;
  backendUrl: string;
  onApplyBackendUrl: (url: string) => void;
  backendOnline: boolean | null;
  onPingBackend: () => void;
  demoMode: boolean;
  onToggleDemoMode: () => void;
  onOpenIntake: () => void;
}

export const TopCommandBar: React.FC<TopCommandBarProps> = ({
  roleMode,
  onRoleChange,
  reps,
  selectedRepId,
  onSelectRepId,
  backendUrl,
  onApplyBackendUrl,
  backendOnline,
  onPingBackend,
  demoMode,
  onToggleDemoMode,
  onOpenIntake,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [inputUrl, setInputUrl] = useState(backendUrl);
  const [isTyping, setIsTyping] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);

  // Sync internal input when external prop changes
  useEffect(() => {
    setInputUrl(backendUrl);
  }, [backendUrl]);

  // Handle URL change with 600ms debounce
  const handleUrlInputChange = (val: string) => {
    setInputUrl(val);
    setIsTyping(true);

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      if (isLikelyValidUrl(val)) {
        const sanitized = sanitizeBackendUrl(val);
        onApplyBackendUrl(sanitized);
      }
    }, 600);
  };

  // Explicit Connect button click
  const handleExplicitConnect = () => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    setIsTyping(false);
    const sanitized = sanitizeBackendUrl(inputUrl);
    setInputUrl(sanitized);
    onApplyBackendUrl(sanitized);
  };

  const safeReps = Array.isArray(reps) ? reps : [];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Mark */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-800 text-white flex items-center justify-center font-bold tracking-tight shadow-sm ring-1 ring-teal-900/10">
              <span className="font-mono text-base font-extrabold text-teal-200">PL</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">PharmaLead<span className="text-teal-700">AI</span></span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-200/60">
                  LIFE SCIENCES CRM ENGINE
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal">Enterprise Clinical & Commercial Intelligence</p>
            </div>
          </div>

          {/* Role Switcher Pill & Actions */}
          <div className="flex items-center gap-3">
            
            {/* Lead Intake Button */}
            <button
              onClick={onOpenIntake}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-all shadow-sm active:scale-[0.98] ring-1 ring-teal-800/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-200" />
              <span>+ Lead Intake AI</span>
            </button>

            {/* Role Switcher Pill */}
            <div className="bg-slate-100 p-1 rounded-lg border border-slate-200/80 flex items-center gap-1">
              <button
                onClick={() => onRoleChange('sales_manager')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  roleMode === 'sales_manager'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/70'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-teal-700" />
                <span>Sales Manager View</span>
              </button>
              
              <button
                onClick={() => onRoleChange('field_rep')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  roleMode === 'field_rep'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/70'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                <span>Field Rep View</span>
              </button>
            </div>

            {/* Rep Selector Dropdown (When in Field Rep View) */}
            {roleMode === 'field_rep' && (
              <div className="relative">
                <select
                  value={selectedRepId}
                  onChange={(e) => onSelectRepId(e.target.value)}
                  className="appearance-none pl-3 pr-8 py-1.5 text-xs font-medium bg-white text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 shadow-sm font-sans"
                >
                  <option value="all">All Field Representatives</option>
                  {safeReps.map((rep) => (
                    <option key={rep.id} value={rep.id}>
                      {rep.name} ({(rep.specialty || '').split('&')[0]})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}

            {/* Backend Connection Bar Toggle */}
            <div className="border-l border-slate-200 pl-3">
              <button
                onClick={() => setShowConfig(!showConfig)}
                className={`p-2 rounded-lg border text-xs flex items-center gap-2 transition-colors ${
                  showConfig 
                    ? 'bg-slate-100 border-slate-300 text-slate-900' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
                title="Backend & Demo Configuration"
              >
                <span className={`w-2 h-2 rounded-full ${
                  demoMode 
                    ? 'bg-amber-500' 
                    : backendOnline === true 
                      ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' 
                      : backendOnline === false 
                        ? 'bg-rose-500' 
                        : 'bg-slate-400'
                }`} />
                <span className="font-mono text-[11px] font-semibold text-slate-700">
                  {demoMode ? 'Demo Mode' : (backendOnline ? 'API Connected' : 'Offline / Mock')}
                </span>
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>

          </div>
        </div>

        {/* Expandable Backend Settings Tray */}
        {showConfig && (
          <div className="py-3 px-4 my-2 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-medium text-slate-700 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-700" />
                Backend Endpoint:
              </span>
              <div className="relative flex items-center gap-1.5">
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => handleUrlInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleExplicitConnect();
                  }}
                  placeholder="http://localhost:8000"
                  className="font-mono text-xs px-2.5 py-1 bg-white border border-slate-300 rounded-md w-64 focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-800 shadow-2xs"
                />
                
                {/* Explicit Connect Button */}
                <button
                  type="button"
                  onClick={handleExplicitConnect}
                  className="px-2.5 py-1 rounded bg-teal-800 hover:bg-teal-900 text-white font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-2xs"
                >
                  <Check className="w-3 h-3" />
                  <span>Connect</span>
                </button>

                <button
                  type="button"
                  onClick={onPingBackend}
                  title="Ping /health"
                  className="p-1 text-slate-500 hover:text-teal-700 hover:bg-white rounded border border-transparent hover:border-slate-200 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 pl-2">
                {isTyping ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[11px]">
                    Debouncing...
                  </span>
                ) : backendOnline === true ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[11px]">
                    <Wifi className="w-3 h-3" /> Live (200 OK)
                  </span>
                ) : backendOnline === false ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono text-[11px]">
                    <WifiOff className="w-3 h-3" /> Unreachable
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-mono text-[11px]">
                    Checking...
                  </span>
                )}
              </div>
            </div>

            {/* Demo Fallback Mode Toggle */}
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-slate-600 font-medium">Demo Fallback Engine:</span>
                <button
                  type="button"
                  onClick={onToggleDemoMode}
                  className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    demoMode ? 'bg-teal-700' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      demoMode ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
                <span className="font-mono text-[11px] font-semibold text-slate-700">
                  {demoMode ? 'Active (Internal Models)' : 'Direct Backend HTTP'}
                </span>
              </label>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
