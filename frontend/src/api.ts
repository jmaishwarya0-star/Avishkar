import type { Lead, ProcessLeadResponse, DashboardResponse, AskCopilotResponse, LeadChannel } from './types/crm';
import { getMockDashboardData, mockProcessLead } from './mockData';
import { sanitizeBackendUrl, isLikelyValidUrl } from './utils/url';

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

/**
 * Health check with sanitized URL and safe timeout.
 */
export async function checkBackendHealth(rawBackendUrl: string): Promise<boolean> {
  if (!isLikelyValidUrl(rawBackendUrl)) {
    return false;
  }

  const backendUrl = sanitizeBackendUrl(rawBackendUrl);
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${backendUrl}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(id);
  }
}

/**
 * Normalizes dashboard response defensively, providing fallbacks for every single key
 * so missing, undefined or differently typed response properties never crash views.
 */
function normalizeDashboardResponse(raw: any): DashboardResponse {
  const fallback = getMockDashboardData();

  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  // Handle case where backend returned an error structure like { "detail": "Not Found" }
  if (raw.detail && !raw.metrics && !raw.kpis && !raw.leads) {
    return fallback;
  }

  const rawMetrics = raw.metrics ?? raw.kpis ?? {};
  const metrics = {
    total_leads: Number(rawMetrics?.total_leads ?? rawMetrics?.totalLeads ?? fallback.metrics.total_leads),
    qualified_leads: Number(rawMetrics?.qualified_leads ?? rawMetrics?.qualifiedLeads ?? fallback.metrics.qualified_leads),
    pipeline_value_lakhs: Number(rawMetrics?.pipeline_value_lakhs ?? rawMetrics?.pipelineValueLakhs ?? fallback.metrics.pipeline_value_lakhs),
    avg_assignment_time_mins: Number(rawMetrics?.avg_assignment_time_mins ?? rawMetrics?.avgAssignmentTimeMins ?? fallback.metrics.avg_assignment_time_mins),
    stalled_deals_count: Number(rawMetrics?.stalled_deals_count ?? rawMetrics?.stalledDealsCount ?? fallback.metrics.stalled_deals_count),
  };

  const reps = Array.isArray(raw?.reps)
    ? raw.reps.map((rep: any, i: number) => ({
        id: String(rep?.id ?? `REP-${i + 1}`),
        name: String(rep?.name ?? 'Territory Representative'),
        email: String(rep?.email ?? 'rep@pharmalead.ai'),
        phone: String(rep?.phone ?? '+91 90000 00000'),
        territory: String(rep?.territory ?? 'National'),
        specialty: String(rep?.specialty ?? 'General Therapeutics'),
        active_leads: Number(rep?.active_leads ?? rep?.activeLeads ?? 0),
        max_capacity: Number(rep?.max_capacity ?? rep?.maxCapacity ?? 15),
        win_rate: Number(rep?.win_rate ?? rep?.winRate ?? 70),
      }))
    : fallback.reps;

  const territory_breakdown = Array.isArray(raw?.territory_breakdown)
    ? raw.territory_breakdown.map((t: any) => ({
        territory: String(t?.territory || 'Pan-India Territory'),
        count: Number(t?.count ?? 0),
        value_lakhs: Number(t?.value_lakhs ?? t?.valueLakhs ?? 0),
      }))
    : fallback.territory_breakdown;

  const therapeutic_breakdown = Array.isArray(raw?.therapeutic_breakdown)
    ? raw.therapeutic_breakdown.map((tb: any) => ({
        area: String(tb?.area ?? tb?.specialty ?? 'General'),
        count: Number(tb?.count ?? 0),
        value_lakhs: Number(tb?.value_lakhs ?? tb?.valueLakhs ?? 0),
      }))
    : fallback.therapeutic_breakdown;

  const leads: Lead[] = Array.isArray(raw?.leads)
    ? raw.leads.map((l: any, idx: number) => normalizeLead(l, idx))
    : fallback.leads;

  return {
    metrics,
    reps,
    territory_breakdown,
    therapeutic_breakdown,
    leads,
  };
}

export function normalizeLead(l: any, idx = 0): Lead {
  const repSource = l?.assigned_rep ?? l?.matched_rep ?? {};
  return {
    id: String(l?.id ?? l?.lead_id ?? `PL-GEN-${1000 + idx}`),
    created_at: String(l?.created_at ?? new Date().toISOString()),
    hcp_name: String(
      l?.contact_person ||
        l?.contactPerson ||
        l?.hcp_name ||
        l?.doctor_name ||
        l?.name ||
        'Dr. Rajeshwari Sengupta'
    ),
    hcp_title: String(l?.role || l?.designation || l?.hcp_title || 'Senior Specialist'),
    hospital_institution: String(
      l?.organization_name ||
        l?.organizationName ||
        l?.organization ||
        l?.hospital_institution ||
        l?.hospital ||
        'Manipal Hospital'
    ),
    therapeutic_area: (l?.therapeutic_area ?? l?.specialty ?? 'Oncology') as any,
    territory: String(l?.territory ?? 'West'),
    channel: (l?.channel ?? 'Hospital Website Inquiry') as any,
    qualification_score: Number(l?.qualification_score ?? l?.score ?? 75),
    estimated_pipeline_value_lakhs: Number(
      l?.estimated_value_lakhs ??
        l?.estimatedValueLakhs ??
        l?.estimated_pipeline_value_lakhs ??
        l?.pipeline_value ??
        50
    ),
    status: (l?.status ?? 'New') as any,
    is_stalled: Boolean(l?.is_stalled ?? false),
    stalled_reason: l?.stalled_reason ? String(l.stalled_reason) : undefined,
    is_duplicate: Boolean(l?.is_duplicate ?? false),
    duplicate_note: l?.duplicate_note ? String(l.duplicate_note) : undefined,
    consent_verified: Boolean(l?.consent_verified ?? true),
    assigned_rep: {
      id: String(repSource?.id ?? 'REP-001'),
      name: String(repSource?.name ?? (typeof l?.assigned_rep === 'string' ? l.assigned_rep : 'Assigned Representative')),
      territory: String(repSource?.territory ?? l?.territory ?? 'National'),
      specialty: String(repSource?.specialty ?? l?.therapeutic_area ?? 'General Therapeutics'),
      active_leads: Number(repSource?.active_leads ?? 0),
      max_capacity: Number(repSource?.max_capacity ?? 20),
      match_score: Number(repSource?.match_score ?? l?.match_score ?? 90),
      assignment_reason: String(
        repSource?.assignment_reason ??
          l?.assignment_reason ??
          'Territory and workload balance match.'
      ),
    },
    score_breakdown: Array.isArray(l?.score_breakdown)
      ? l.score_breakdown.map((s: any) => ({
          factor: s?.factor,
          criterion: s?.criterion,
          label: s?.label,
          category: s?.category ?? (s?.factor || s?.criterion || s?.label || 'Qualification Factor'),
          points: s?.points,
          score: Number(s?.points ?? s?.score ?? s?.value ?? 0),
          value: s?.value,
          max_score: Number(s?.max_score ?? s?.max_points ?? 25),
          description: s?.description,
          explanation: s?.description ?? s?.explanation ?? '',
        }))
      : [
          { category: 'Clinical Bed Capacity', score: 30, max_score: 40, explanation: 'Apex tertiary facility.' },
          { category: 'Formulary Decision Authority', score: 25, max_score: 30, explanation: 'Key committee opinion leader.' },
          { category: 'Commercial Purchasing Readiness', score: 15, max_score: 20, explanation: 'Active fiscal purchasing cycle.' },
          { category: 'Channel Signal Depth', score: 8, max_score: 10, explanation: 'Direct physician engagement.' },
        ],
    next_best_action: String(l?.next_best_action ?? 'Schedule clinical briefing with hospital P&T board.'),
    meeting_prep_brief: {
      summary: String(l?.meeting_prep_brief?.summary ?? 'High value institutional account.'),
      clinical_interest: String(l?.meeting_prep_brief?.clinical_interest ?? 'Phase III clinical data and safety efficacy profile.'),
      formulary_status: String(l?.meeting_prep_brief?.formulary_status ?? 'Formulary review pending.'),
      recommended_talking_points: Array.isArray(l?.meeting_prep_brief?.recommended_talking_points)
        ? l.meeting_prep_brief.recommended_talking_points.map(String)
        : ['Highlight Phase III clinical outcomes', 'Present cold-chain distribution guarantees'],
      objections_to_anticipate: Array.isArray(l?.meeting_prep_brief?.objections_to_anticipate)
        ? l.meeting_prep_brief.objections_to_anticipate.map(String)
        : ['Pricing comparison vs biosimilar', 'Extended procurement approval lead time'],
    },
    outreach_draft: {
      subject: String(l?.outreach_draft?.subject ?? 'Scientific Briefing & Clinical Dossier'),
      body: String(l?.outreach_draft?.body ?? 'Dear Doctor,\n\nSharing clinical findings and dossier for review.\n\nWarm regards,\nPharmaLead Team'),
      approved_indications: Array.isArray(l?.outreach_draft?.approved_indications)
        ? l.outreach_draft.approved_indications.map(String)
        : ['DCGI Approved Indication'],
    },
    recent_activity: Array.isArray(l?.recent_activity)
      ? l.recent_activity.map((ra: any) => ({
          timestamp: String(ra?.timestamp ?? new Date().toLocaleTimeString()),
          note: String(ra?.note ?? 'Activity recorded.'),
        }))
      : [{ timestamp: new Date().toLocaleTimeString(), note: 'Lead profile initiated.' }],
  };
}

/**
 * Fetches dashboard with sanitization, HTTP validation, and defensive normalization.
 */
export async function fetchDashboard(
  rawBackendUrl: string,
  demoMode: boolean
): Promise<{ data: DashboardResponse; error: string | null }> {
  if (demoMode) {
    return { data: getMockDashboardData(), error: null };
  }

  if (!isLikelyValidUrl(rawBackendUrl)) {
    return {
      data: getMockDashboardData(),
      error: 'Backend URL appears incomplete or invalid. Preserving current view with fallback data.',
    };
  }

  const backendUrl = sanitizeBackendUrl(rawBackendUrl);
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(`${backendUrl}/dashboard`, { signal: controller.signal });

    if (!res.ok) {
      const errText = `GET /dashboard returned HTTP ${res.status} (${res.statusText || 'Error'}). Retaining state.`;
      return { data: getMockDashboardData(), error: errText };
    }

    const json = await res.json();
    return { data: normalizeDashboardResponse(json), error: null };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      data: getMockDashboardData(),
      error: `Could not connect to ${backendUrl}: ${msg}. Showing fallback pipeline.`,
    };
  } finally {
    clearTimeout(id);
  }
}

/**
 * Processes lead intake defensively.
 */
export async function processLeadIntake(
  rawBackendUrl: string,
  demoMode: boolean,
  payload: {
    file?: File | null;
    raw_text: string;
    channel: LeadChannel;
  }
): Promise<{ result: ProcessLeadResponse | null; error: string | null }> {
  if (demoMode) {
    await new Promise((r) => setTimeout(r, 600));
    return { result: mockProcessLead(payload), error: null };
  }

  if (!isLikelyValidUrl(rawBackendUrl)) {
    return {
      result: mockProcessLead(payload),
      error: 'Invalid Backend URL format. Executed via internal mock processor.',
    };
  }

  const backendUrl = sanitizeBackendUrl(rawBackendUrl);
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 45000);

  try {
    const formData = new FormData();
    if (payload.file) {
      formData.append('file', payload.file);
    }
    formData.append('raw_text', payload.raw_text);
    formData.append('channel', payload.channel);

    const res = await fetch(`${backendUrl}/process-lead`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!res.ok) {
      const errMsg = `POST /process-lead returned HTTP ${res.status} (${res.statusText}). Switched to local fallback.`;
      return { result: mockProcessLead(payload), error: errMsg };
    }

    const data = await res.json();
    if (data?.detail && !data?.lead) {
      return {
        result: mockProcessLead(payload),
        error: `Backend error detail: ${data.detail}`,
      };
    }

    const rawLead = data?.lead
      ? {
          ...data,
          ...data.lead,
          score_breakdown: data.lead.score_breakdown ?? data.score_breakdown,
          qualification_score: data.lead.qualification_score ?? data.qualification_score,
          assigned_rep: data.lead.assigned_rep ?? data.assigned_rep ?? data.matched_rep,
          assignment_reason: data.lead.assignment_reason ?? data.assignment_reason,
        }
      : data;
    const normalizedLead = normalizeLead(rawLead, 99);
    return {
      result: {
        success: Boolean(data?.success ?? true),
        lead: normalizedLead,
        is_duplicate: Boolean(data?.is_duplicate ?? normalizedLead.is_duplicate),
        duplicate_note: data?.duplicate_note ?? normalizedLead.duplicate_note,
        qualification_score: Number(data?.qualification_score ?? normalizedLead.qualification_score),
        score_breakdown: normalizedLead.score_breakdown,
        matched_rep: normalizedLead.assigned_rep,
        assignment_reason: String(data?.assignment_reason ?? normalizedLead.assigned_rep.assignment_reason),
        ai_rationale: String(data?.ai_rationale ?? 'Algorithmic clinical qualification match.'),
      },
      error: null,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      result: mockProcessLead(payload),
      error: `Network failure contacting ${backendUrl}/process-lead (${msg}). Used local engine.`,
    };
  } finally {
    clearTimeout(id);
  }
}

/**
 * Ask copilot defensively.
 */
export async function askCopilot(
  rawBackendUrl: string,
  demoMode: boolean,
  query: string,
  leadContext?: Lead | null
): Promise<{ result: AskCopilotResponse; error: string | null }> {
  const fallbackAnswer: AskCopilotResponse = {
    answer: leadContext
      ? `Regarding ${leadContext.hcp_name}: Current qualification score is ${leadContext.qualification_score}/100. Action: ${leadContext.next_best_action}`
      : `PharmaLead Copilot ready. Under UCPMP 2024 compliance regulations, all HCP marketing contacts require signed Form C-1 consent.`,
    suggested_action: leadContext ? leadContext.next_best_action : 'Verify HCP Consents',
    confidence_score: 94,
    citations: ['UCPMP 2024 Regulatory Code', 'National Medical Commission Guidelines'],
  };

  if (demoMode) {
    await new Promise((r) => setTimeout(r, 400));
    return { result: fallbackAnswer, error: null };
  }

  if (!isLikelyValidUrl(rawBackendUrl)) {
    return { result: fallbackAnswer, error: 'Incomplete backend URL. Providing cached guidance.' };
  }

  const backendUrl = sanitizeBackendUrl(rawBackendUrl);
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 45000);

  try {
    const res = await fetch(`${backendUrl}/ask-copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, lead_id: leadContext?.id, context: leadContext }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        result: fallbackAnswer,
        error: `POST /ask-copilot returned HTTP ${res.status}. Falling back to offline intelligence.`,
      };
    }

    const data = await res.json();
    return {
      result: {
        answer: String(data?.answer ?? data?.response ?? fallbackAnswer.answer),
        suggested_action: data?.suggested_action ? String(data.suggested_action) : fallbackAnswer.suggested_action,
        citations: Array.isArray(data?.citations) ? data.citations.map(String) : fallbackAnswer.citations,
        confidence_score: Number(data?.confidence_score ?? fallbackAnswer.confidence_score),
      },
      error: null,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      result: fallbackAnswer,
      error: `Copilot service offline (${msg}). Loaded local intelligence.`,
    };
  } finally {
    clearTimeout(id);
  }
}
