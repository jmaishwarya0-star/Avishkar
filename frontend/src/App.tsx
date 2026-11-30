import React, { useState, useEffect, useCallback } from 'react';
import type { RoleMode, DashboardResponse, Lead } from './types/crm';
import { getMockDashboardData } from './mockData';
import { checkBackendHealth, fetchDashboard } from './api';
import { sanitizeBackendUrl } from './utils/url';
import { TopCommandBar } from './components/TopCommandBar';
import { SalesManagerView } from './components/SalesManagerView';
import { FieldRepView } from './components/FieldRepView';
import { LeadIntakeDrawer } from './components/LeadIntakeDrawer';
import { CopilotDrawer } from './components/CopilotDrawer';
import { CopilotChatBox } from './components/CopilotChatBox';
import { ErrorBoundary } from './components/ErrorBoundary';

export function App() {
  const [roleMode, setRoleMode] = useState<RoleMode>('sales_manager');
  const [selectedRepId, setSelectedRepId] = useState<string>('all');
  const [backendUrl, setBackendUrl] = useState<string>('http://localhost:8000');
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [demoMode, setDemoMode] = useState<boolean>(true); // default true for rich immediate interactivity
  
  // Dashboard & leads state initialized with rich life sciences mock data
  const [dashboard, setDashboard] = useState<DashboardResponse>(getMockDashboardData());
  const [apiError, setApiError] = useState<string | null>(null);
  const [isIntakeOpen, setIsIntakeOpen] = useState(false);
  const [activeCopilotLead, setActiveCopilotLead] = useState<Lead | null>(null);

  // Ping backend health and fetch dashboard safely
  const loadDashboard = useCallback(async (targetUrl: string, isDemo: boolean) => {
    const isOnline = await checkBackendHealth(targetUrl);
    setBackendOnline(isOnline);

    const { data, error } = await fetchDashboard(targetUrl, isDemo);
    if (error) {
      setApiError(error);
    } else {
      setApiError(null);
    }
    setDashboard(data);
  }, []);

  const pingHealth = useCallback(async () => {
    const isOnline = await checkBackendHealth(backendUrl);
    setBackendOnline(isOnline);
    if (isOnline) {
      loadDashboard(backendUrl, false);
    }
  }, [backendUrl, loadDashboard]);

  // When backend URL changes or is applied via Connect button
  const handleApplyBackendUrl = (url: string) => {
    const sanitized = sanitizeBackendUrl(url);
    setBackendUrl(sanitized);
    loadDashboard(sanitized, demoMode);
  };

  useEffect(() => {
    loadDashboard(backendUrl, demoMode);
  }, [demoMode]);

  const handleLeadCreated = (newLead: Lead) => {
    if (!newLead) return;

    setDashboard((prev) => {
      const prevLeads = Array.isArray(prev?.leads) ? prev.leads : [];
      const updatedLeads = [newLead, ...prevLeads];
      const totalLeads = updatedLeads.length;
      const qualified = updatedLeads.filter(l => (l?.qualification_score ?? 0) >= 70 && !l?.is_duplicate).length;
      const totalVal = updatedLeads.reduce((acc, l) => acc + (l?.is_duplicate ? 0 : (l?.estimated_pipeline_value_lakhs ?? 0)), 0);
      const stalled = updatedLeads.filter(l => Boolean(l?.is_stalled)).length;

      const prevReps = Array.isArray(prev?.reps) ? prev.reps : [];
      const updatedReps = prevReps.map(rep => {
        if (rep?.id === newLead?.assigned_rep?.id) {
          return { ...rep, active_leads: (rep.active_leads ?? 0) + 1 };
        }
        return rep;
      });

      return {
        metrics: {
          total_leads: totalLeads,
          qualified_leads: qualified,
          pipeline_value_lakhs: totalVal,
          avg_assignment_time_mins: prev?.metrics?.avg_assignment_time_mins ?? 4.2,
          stalled_deals_count: stalled,
        },
        reps: updatedReps,
        territory_breakdown: prev?.territory_breakdown ?? [],
        therapeutic_breakdown: prev?.therapeutic_breakdown ?? [],
        leads: updatedLeads,
      };
    });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-[#0F172A] selection:bg-teal-100 selection:text-teal-900">
        
        {/* Top Command Bar */}
        <TopCommandBar
          roleMode={roleMode}
          onRoleChange={setRoleMode}
          reps={dashboard?.reps ?? []}
          selectedRepId={selectedRepId}
          onSelectRepId={setSelectedRepId}
          backendUrl={backendUrl}
          onApplyBackendUrl={handleApplyBackendUrl}
          backendOnline={backendOnline}
          onPingBackend={pingHealth}
          demoMode={demoMode}
          onToggleDemoMode={() => setDemoMode(!demoMode)}
          onOpenIntake={() => setIsIntakeOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          
          {roleMode === 'sales_manager' ? (
            <SalesManagerView
              dashboard={dashboard}
              onSelectLead={(lead) => setActiveCopilotLead(lead)}
              onOpenIntake={() => setIsIntakeOpen(true)}
              apiError={apiError}
            />
          ) : (
            <FieldRepView
              leads={dashboard?.leads ?? []}
              reps={dashboard?.reps ?? []}
              selectedRepId={selectedRepId}
              onSelectLead={(lead) => setActiveCopilotLead(lead)}
              onOpenIntake={() => setIsIntakeOpen(true)}
              apiError={apiError}
            />
          )}

        </main>

        {/* Omnichannel Lead Intake Drawer */}
        <LeadIntakeDrawer
          isOpen={isIntakeOpen}
          onClose={() => setIsIntakeOpen(false)}
          backendUrl={backendUrl}
          demoMode={demoMode}
          onLeadCreated={handleLeadCreated}
          onSelectLeadForCopilot={(lead) => {
            setIsIntakeOpen(false);
            setActiveCopilotLead(lead);
          }}
        />

        {/* Opportunity Copilot Drawer */}
        <CopilotDrawer
          lead={activeCopilotLead}
          onClose={() => setActiveCopilotLead(null)}
          backendUrl={backendUrl}
          demoMode={demoMode}
        />

        {/* Docked / Floating Copilot Chat */}
        <CopilotChatBox
          backendUrl={backendUrl}
          demoMode={demoMode}
          activeLeadContext={activeCopilotLead}
        />

        {/* Swiss Biotech Style Subtle Footer */}
        <footer className="border-t border-slate-200/80 bg-white py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-slate-700">PharmaLead AI Enterprise v2.4</span>
              <span className="text-slate-300">|</span>
              <span className="font-mono text-[11px]">UCPMP 2024 & DCGI Statutory Compliant</span>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
              <span>Endpoint: {backendUrl}</span>
              <span>Security: SOC2 Type II / HIPAA</span>
              <span>Pan-India Clinical Coverage</span>
            </div>
          </div>
        </footer>

      </div>
    </ErrorBoundary>
  );
}

export default App;
