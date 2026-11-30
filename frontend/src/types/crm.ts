export type RoleMode = 'sales_manager' | 'field_rep';

export type LeadChannel = 
  | 'Medical Conference' 
  | 'Hospital Website Inquiry' 
  | 'Diagnostic Lab Portal' 
  | 'Distributor Network' 
  | 'Field Rep Note';

export interface ScoreBreakdownItem {
  category?: string;
  factor?: string;
  criterion?: string;
  label?: string;
  score?: number;
  points?: number;
  value?: number;
  max_score?: number;
  max_points?: number;
  explanation?: string;
  description?: string;
}

export interface AssignedRep {
  id: string;
  name: string;
  territory: string;
  specialty: string;
  active_leads: number;
  max_capacity: number;
  match_score: number;
  assignment_reason: string;
}

export interface Lead {
  id: string;
  created_at: string;
  hcp_name: string;
  hcp_title: string;
  hospital_institution: string;
  therapeutic_area: 'Oncology' | 'Cardiology' | 'Neurology' | 'Rare Diseases' | 'Immunology' | 'Endocrinology';
  territory: string;
  channel: LeadChannel;
  qualification_score: number; // 0 - 100
  estimated_pipeline_value_lakhs: number; // in INR Lakhs
  status: 'New' | 'Assigned' | 'Contacted' | 'Demo / Scientific Pitch' | 'Procurement Review' | 'Won' | 'Stalled';
  is_stalled: boolean;
  stalled_reason?: string;
  is_duplicate: boolean;
  duplicate_note?: string;
  consent_verified: boolean;
  assigned_rep: AssignedRep;
  score_breakdown: ScoreBreakdownItem[];
  next_best_action: string;
  meeting_prep_brief: {
    summary: string;
    clinical_interest: string;
    formulary_status: string;
    recommended_talking_points: string[];
    objections_to_anticipate: string[];
  };
  outreach_draft: {
    subject: string;
    body: string;
    approved_indications: string[];
  };
  recent_activity: {
    timestamp: string;
    note: string;
  }[];
}

export interface RepSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  territory: string;
  specialty: string;
  active_leads: number;
  max_capacity: number;
  win_rate: number;
}

export interface DashboardResponse {
  metrics: {
    total_leads: number;
    qualified_leads: number;
    pipeline_value_lakhs: number;
    avg_assignment_time_mins: number;
    stalled_deals_count: number;
  };
  reps: RepSummary[];
  territory_breakdown: { territory: string; count: number; value_lakhs: number }[];
  therapeutic_breakdown: { area: string; count: number; value_lakhs: number }[];
  leads: Lead[];
}

export interface ProcessLeadResponse {
  success: boolean;
  lead: Lead;
  is_duplicate: boolean;
  duplicate_note?: string;
  qualification_score: number;
  score_breakdown: ScoreBreakdownItem[];
  matched_rep: AssignedRep;
  assignment_reason: string;
  ai_rationale: string;
}

export interface AskCopilotResponse {
  answer: string;
  suggested_action?: string;
  citations?: string[];
  confidence_score?: number;
}
