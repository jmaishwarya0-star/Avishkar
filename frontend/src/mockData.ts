import type { DashboardResponse, Lead, RepSummary, ProcessLeadResponse, LeadChannel, AssignedRep } from './types/crm';

export const INITIAL_REPS: RepSummary[] = [
  {
    id: 'REP-001',
    name: 'Dr. Vikram Malhotra',
    email: 'vikram.m@pharmalead.ai',
    phone: '+91 98201 44521',
    territory: 'West (Mumbai & Pune)',
    specialty: 'Oncology & Immunotherapy',
    active_leads: 14,
    max_capacity: 18,
    win_rate: 68,
  },
  {
    id: 'REP-002',
    name: 'Ananya Sharma',
    email: 'ananya.s@pharmalead.ai',
    phone: '+91 98112 39012',
    territory: 'North (Delhi-NCR & Jaipur)',
    specialty: 'Cardiology & Critical Care',
    active_leads: 16,
    max_capacity: 20,
    win_rate: 74,
  },
  {
    id: 'REP-003',
    name: 'Kavita Sundaram',
    email: 'kavita.s@pharmalead.ai',
    phone: '+91 98450 11984',
    territory: 'South (Bengaluru & Hyderabad)',
    specialty: 'Rare Diseases & Gene Therapy',
    active_leads: 9,
    max_capacity: 15,
    win_rate: 81,
  },
  {
    id: 'REP-004',
    name: 'Rahul Sen Gupta',
    email: 'rahul.sg@pharmalead.ai',
    phone: '+91 98300 77621',
    territory: 'East (Kolkata & Bhubaneswar)',
    specialty: 'Endocrinology & Diabetes',
    active_leads: 18,
    max_capacity: 20,
    win_rate: 62,
  },
  {
    id: 'REP-005',
    name: 'Dr. Priya Nambiar',
    email: 'priya.n@pharmalead.ai',
    phone: '+91 97401 88204',
    territory: 'South (Chennai & Kochi)',
    specialty: 'Neurology & CNS',
    active_leads: 7,
    max_capacity: 15,
    win_rate: 79,
  },
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'PL-ONC-8921',
    created_at: '2026-11-29T10:15:00Z',
    hcp_name: 'Dr. Rajeshwari Sengupta, MD, DM',
    hcp_title: 'Chief of Medical Oncology & Clinical Trials',
    hospital_institution: 'Tata Memorial Centre Advanced Cancer Center, Mumbai',
    therapeutic_area: 'Oncology',
    territory: 'West (Mumbai & Pune)',
    channel: 'Medical Conference',
    qualification_score: 94,
    estimated_pipeline_value_lakhs: 85.0,
    status: 'Procurement Review',
    is_stalled: false,
    consent_verified: true,
    is_duplicate: false,
    assigned_rep: {
      id: 'REP-001',
      name: 'Dr. Vikram Malhotra',
      territory: 'West (Mumbai & Pune)',
      specialty: 'Oncology & Immunotherapy',
      active_leads: 14,
      max_capacity: 18,
      match_score: 98,
      assignment_reason: 'Highest institutional oncology tenure in Mumbai corridor; previous positive relationship during Phase III biomarker forum.',
    },
    score_breakdown: [
      { category: 'Clinical Trial Volume & Tier-1 Bed Count', score: 38, max_score: 40, explanation: '750-bed quaternary oncology setup running 12 active global clinical protocols.' },
      { category: 'HCP Formulary Decision Authority', score: 28, max_score: 30, explanation: 'Heads Pharmacy & Therapeutics (P&T) committee with sole signing authority.' },
      { category: 'Budget Cycle Alignment (Q4 FY27)', score: 18, max_score: 20, explanation: 'Special equipment & biopharma grant released for targeted immunotherapeutics.' },
      { category: 'Digital & Event Engagement Depth', score: 10, max_score: 10, explanation: 'Attended full session at ESMO Mumbai and requested complete clinical monograph.' },
    ],
    next_best_action: 'Schedule 20-min Scientific Review with P&T Board before next month formulary freeze date.',
    meeting_prep_brief: {
      summary: 'High-influence key opinion leader (KOL) evaluating targeted kinase inhibitor addition to standard-of-care protocol.',
      clinical_interest: 'Interested in progression-free survival (PFS) subgroup data for EGFR exon 20 insertion mutations.',
      formulary_status: 'Oncology Fast-Track review agenda pending institutional drug committee quorum on Dec 12.',
      recommended_talking_points: [
        'Highlight Phase III head-to-head tolerability vs conventional platinum doublets.',
        'Present cold-chain integrity assurance and local inventory hub in Bhiwandi (4-hr dispatch).',
        'Review compassionate access program guidelines for refractory cases.'
      ],
      objections_to_anticipate: [
        'Institutional price premium compared to biosimilar alternative.',
        'Infusion chair time limitations in day-care oncology unit.'
      ]
    },
    outreach_draft: {
      subject: 'Scientific Data Package: EGFR Exon 20 Tolerability & Form 12-A Compliance Dossier',
      body: 'Dear Dr. Sengupta,\n\nFollowing our discussion at the ESMO Immuno-Oncology Summit in Mumbai, I have prepared the updated peer-reviewed Phase III subgroup analysis regarding progression-free survival in refractory non-small cell lung carcinoma.\n\nOur Medical Science Liaison team is also prepared to supply the institutional bio-equivalence documentation required for your upcoming P&T Committee agenda.\n\nWould Thursday at 3:30 PM suit for a brief 15-minute clinical briefing?\n\nWarm regards,\nDr. Vikram Malhotra\nSenior Medical Key Account Manager',
      approved_indications: ['Approved by DCGI for second-line NSCLC exon 20 insertion mutations', 'Full GMP certified supply chain via Mumbai distribution node']
    },
    recent_activity: [
      { timestamp: '2026-11-29 14:30', note: 'Monograph PDF downloaded by HCP IP address at Tata Memorial internal subnet.' },
      { timestamp: '2026-11-28 17:15', note: 'Business card scanned via PharmaLead OCR at ESMO booth.' }
    ]
  },
  {
    id: 'PL-CRD-4512',
    created_at: '2026-11-25T08:20:00Z',
    hcp_name: 'Dr. Arvind V. Namboodiri, FACC',
    hcp_title: 'Director of Interventional Cardiology & Cath Lab',
    hospital_institution: 'Max Super Speciality Hospital, Saket, New Delhi',
    therapeutic_area: 'Cardiology',
    territory: 'North (Delhi-NCR & Jaipur)',
    channel: 'Hospital Website Inquiry',
    qualification_score: 88,
    estimated_pipeline_value_lakhs: 62.5,
    status: 'Demo / Scientific Pitch',
    is_stalled: false,
    consent_verified: true,
    is_duplicate: false,
    assigned_rep: {
      id: 'REP-002',
      name: 'Ananya Sharma',
      territory: 'North (Delhi-NCR & Jaipur)',
      specialty: 'Cardiology & Critical Care',
      active_leads: 16,
      max_capacity: 20,
      match_score: 95,
      assignment_reason: 'Assigned based on North territory boundary and specialized cardiology registry track record.',
    },
    score_breakdown: [
      { category: 'Cath Lab Procedure Load', score: 36, max_score: 40, explanation: 'Averages 180 angioplasty procedures monthly; high catheter lab utilization.' },
      { category: 'Formulary Decision Authority', score: 25, max_score: 30, explanation: 'Cath Lab committee chairman; primary recommender for drug-eluting platforms.' },
      { category: 'Budget Alignment', score: 17, max_score: 20, explanation: 'FY27 hospital cap-ex budget active.' },
      { category: 'Engagement Velocity', score: 10, max_score: 10, explanation: 'Submitted formal inquiry via Max institutional portal within 2 hours of seminar.' }
    ],
    next_best_action: 'Present registry retrospective outcome comparisons and dispatch physical sample unit to Cath Lab store.',
    meeting_prep_brief: {
      summary: 'Experienced cardiologist seeking non-thrombogenic DES with ultra-thin strut profile for bifurcation lesions.',
      clinical_interest: 'Long-term dual antiplatelet therapy (DAPT) duration reduction data.',
      formulary_status: 'Under standard vendor comparison grid alongside Boston Scientific & Abbott.',
      recommended_talking_points: [
        'Share 3-year target lesion revascularization (TLR) rates from European post-market registry.',
        'Demonstrate crossing profile in tortuous calcified anatomy.'
      ],
      objections_to_anticipate: [
        'Existing hospital consortium bulk consignment contract.'
      ]
    },
    outreach_draft: {
      subject: 'Clinical Evidence Monograph: 3-Year Bifurcation Lesion Clinical Registry Data',
      body: 'Dear Dr. Namboodiri,\n\nThank you for reaching out through the clinical inquiries portal regarding our next-generation polymer DES platform.\n\nAttached is the registry publication detailing 1-month DAPT safety outcomes in high bleeding risk cohorts. I would welcome the opportunity to drop off the sterile evaluation batch at your Cath Lab office at Max Saket.\n\nBest regards,\nAnanya Sharma',
      approved_indications: ['DCGI & CE mark approved for de novo coronary lesions']
    },
    recent_activity: [
      { timestamp: '2026-11-27 11:00', note: 'Introductory phone call completed; requested formal dossier.' }
    ]
  },
  {
    id: 'PL-NEU-3098',
    created_at: '2026-11-10T11:45:00Z',
    hcp_name: 'Dr. Sunita Kulkarni, DM (Neuro)',
    hcp_title: 'Senior Consultant Neurologist & Stroke Specialist',
    hospital_institution: 'Apollo Hospitals, Greams Road, Chennai',
    therapeutic_area: 'Neurology',
    territory: 'South (Chennai & Kochi)',
    channel: 'Diagnostic Lab Portal',
    qualification_score: 71,
    estimated_pipeline_value_lakhs: 42.0,
    status: 'Stalled',
    is_stalled: true,
    stalled_reason: '18 days without touchpoint; procurement officer awaiting revised institutional GST invoice draft.',
    consent_verified: true,
    is_duplicate: false,
    assigned_rep: {
      id: 'REP-005',
      name: 'Dr. Priya Nambiar',
      territory: 'South (Chennai & Kochi)',
      specialty: 'Neurology & CNS',
      active_leads: 7,
      max_capacity: 15,
      match_score: 92,
      assignment_reason: 'Territory coverage match and neuro specialty alignment.',
    },
    score_breakdown: [
      { category: 'Stroke Unit Bed Capacity', score: 28, max_score: 40, explanation: 'Moderate acute stroke bed capacity (18 dedicated ICU beds).' },
      { category: 'Formulary Decision Authority', score: 22, max_score: 30, explanation: 'Consultant level with prescribing autonomy.' },
      { category: 'Procurement Cycle Delay', score: 11, max_score: 20, explanation: 'Hospital financial audit delayed PO generation.' },
      { category: 'Portal Engagement', score: 10, max_score: 10, explanation: 'Regular access of neuro-imaging protocol guidelines.' }
    ],
    next_best_action: 'Escalate updated rate contract to Apollo Central Procurement Head to unlock stalled deal.',
    meeting_prep_brief: {
      summary: 'Stroke lead doctor interested in thrombolytic window extensions up to 4.5 hours.',
      clinical_interest: 'Tenecteplase vs Alteplase safety profile in ischemic stroke.',
      formulary_status: 'Blocked at commercial vendor validation stage.',
      recommended_talking_points: [
        'Single bolus administration savings in door-to-needle time.',
        'Direct reimbursement under Tamil Nadu Chief Minister Comprehensive Health Scheme.'
      ],
      objections_to_anticipate: [
        'Finance department demands 90-day extended credit cycle.'
      ]
    },
    outreach_draft: {
      subject: 'Revised Supply Terms & Apollo Centralized Billing Alignment',
      body: 'Dear Dr. Kulkarni,\n\nWe have coordinated with Apollo Health City purchase desk to align the GST schedules for your department.\n\nWe look forward to enabling the acute stroke protocol with immediate effect upon approval.\n\nSincerely,\nDr. Priya Nambiar',
      approved_indications: ['Thrombolysis in acute ischemic stroke']
    },
    recent_activity: [
      { timestamp: '2026-11-12 16:40', note: 'Commercial quote submitted to Apollo procurement desk.' }
    ]
  },
  {
    id: 'PL-RD-1102',
    created_at: '2026-11-28T16:10:00Z',
    hcp_name: 'Dr. Hemanth R. Rao, MD, DNB',
    hcp_title: 'Head of Pediatric Genetics & Lysosomal Storage Disorders',
    hospital_institution: 'Manipal Hospital & Institute of Rare Disorders, Bengaluru',
    therapeutic_area: 'Rare Diseases',
    territory: 'South (Bengaluru & Hyderabad)',
    channel: 'Distributor Network',
    qualification_score: 91,
    estimated_pipeline_value_lakhs: 140.0,
    status: 'Assigned',
    is_stalled: false,
    consent_verified: false, // Notice: Compliance Guardrail Trigger!
    is_duplicate: false,
    assigned_rep: {
      id: 'REP-003',
      name: 'Kavita Sundaram',
      territory: 'South (Bengaluru & Hyderabad)',
      specialty: 'Rare Diseases & Gene Therapy',
      active_leads: 9,
      max_capacity: 15,
      match_score: 99,
      assignment_reason: 'Highest institutional genetic expertise and unmatched hospital relationship depth in Karnataka.',
    },
    score_breakdown: [
      { category: 'Orphan Drug Patient Registry', score: 39, max_score: 40, explanation: 'Active registry of 28 confirmed Gaucher and MPS II patients.' },
      { category: 'CSR & National Rare Disease Policy Grant Access', score: 28, max_score: 30, explanation: 'Nodal center eligible for ₹50 Lakh national rare disease fund per patient.' },
      { category: 'Commercial Readiness', score: 16, max_score: 20, explanation: 'State genetic diagnosis subsidy verified.' },
      { category: 'Distributor Verification', score: 8, max_score: 10, explanation: 'Direct referral through regional cold chain partner.' }
    ],
    next_best_action: 'Secure Form HCP-C1 Marketing & Data Processing Consent before sending commercial product dossier.',
    meeting_prep_brief: {
      summary: 'Pioneering rare disease specialist treating patients from across South India and SAARC.',
      clinical_interest: 'Enzyme Replacement Therapy (ERT) long-term visceral and bone biomarker stability.',
      formulary_status: 'Requires National Health Authority patient-by-patient disbursement clearance.',
      recommended_talking_points: [
        'Explain compassionate use bridge mechanism pending government disbursement.',
        'Review patient advocacy co-support programs.'
      ],
      objections_to_anticipate: [
        'Payment lag from Central Government Rare Disease Fund.'
      ]
    },
    outreach_draft: {
      subject: 'COMPLIANCE NOTICE: Patient Registry Dossier Request',
      body: 'Dear Dr. Rao,\n\nWe received the clinical request regarding ERT access for pediatric Gaucher Type 1.\n\nNote: Promotional materials cannot be dispatched until HCP Consent Form C-1 is on file in accordance with Uniform Code for Pharmaceuticals Marketing Practices (UCPMP).\n\nRespectfully,\nKavita Sundaram',
      approved_indications: ['Enzyme Replacement for verified Gaucher Type 1']
    },
    recent_activity: [
      { timestamp: '2026-11-28 16:15', note: 'Distributor notification received via SAP interface.' }
    ]
  },
  {
    id: 'PL-END-7734',
    created_at: '2026-11-22T09:00:00Z',
    hcp_name: 'Dr. Alok Nath Mukherjee',
    hcp_title: 'Senior Diabetologist & Metabolic Clinic Lead',
    hospital_institution: 'AMRI Hospitals, Dhakuria, Kolkata',
    therapeutic_area: 'Endocrinology',
    territory: 'East (Kolkata & Bhubaneswar)',
    channel: 'Field Rep Note',
    qualification_score: 59,
    estimated_pipeline_value_lakhs: 24.0,
    status: 'Contacted',
    is_stalled: true,
    stalled_reason: 'HCP requested clinical trial head-to-head vs DPP-4 inhibitor; follow-up overdue by 9 days.',
    consent_verified: true,
    is_duplicate: false,
    assigned_rep: {
      id: 'REP-004',
      name: 'Rahul Sen Gupta',
      territory: 'East (Kolkata & Bhubaneswar)',
      specialty: 'Endocrinology & Diabetes',
      active_leads: 18,
      max_capacity: 20,
      match_score: 87,
      assignment_reason: 'East territory coverage and regular metabolic clinic route.',
    },
    score_breakdown: [
      { category: 'Outpatient Footfall', score: 24, max_score: 40, explanation: 'High patient footfall (600+ monthly T2D patients).' },
      { category: 'Prescribing Influence', score: 18, max_score: 30, explanation: 'High regional prescription generation.' },
      { category: 'Price Sensitivity Resistance', score: 9, max_score: 20, explanation: 'Predominantly out-of-pocket cash pay patient base.' },
      { category: 'Engagement', score: 8, max_score: 10, explanation: 'In-person meeting logged on field visit.' }
    ],
    next_best_action: 'Dispatch peer-reviewed CV safety meta-analysis comparing SGLT2i with sulfonylurea combination.',
    meeting_prep_brief: {
      summary: 'Respected diabetologist focusing on renal and heart protection in metabolic syndrome.',
      clinical_interest: 'eGFR preservation in diabetic kidney disease stage 3b.',
      formulary_status: 'Retail prescription driven with AMRI indoor pharmacy inclusion.',
      recommended_talking_points: [
        'EMPA-KIDNEY sub-cohort analysis on Indian patient population.',
        'Patient savings pack tier pricing.'
      ],
      objections_to_anticipate: [
        'Cost resistance compared to generic linagliptin.'
      ]
    },
    outreach_draft: {
      subject: 'Renal Outcome Monograph: eGFR Slope Protection in Diabetic Nephropathy',
      body: 'Dear Dr. Mukherjee,\n\nFollowing our discussion regarding renal protection in your T2D clinic, I am pleased to share the Indian patient subgroup findings from our renal outcome registry.\n\nI will visit your clinic next Tuesday with the sample starter kits.\n\nWarm regards,\nRahul Sen Gupta',
      approved_indications: ['Glycemic control and renal risk reduction in T2D']
    },
    recent_activity: [
      { timestamp: '2026-11-22 09:30', note: 'Field visit logged via mobile app.' }
    ]
  },
  {
    id: 'PL-ONC-8922',
    created_at: '2026-11-30T11:00:00Z',
    hcp_name: 'Dr. Rajeshwari Sengupta',
    hcp_title: 'Chief Oncologist',
    hospital_institution: 'Tata Memorial Hospital, Mumbai',
    therapeutic_area: 'Oncology',
    territory: 'West (Mumbai & Pune)',
    channel: 'Hospital Website Inquiry',
    qualification_score: 92,
    estimated_pipeline_value_lakhs: 85.0,
    status: 'New',
    is_stalled: false,
    consent_verified: true,
    is_duplicate: true, // Flagged duplicate of PL-ONC-8921
    duplicate_note: 'Duplicate Entity Detected: Exact match with existing active opportunity PL-ONC-8921 (Dr. Rajeshwari Sengupta, Tata Memorial Centre). Unified into existing account.',
    assigned_rep: {
      id: 'REP-001',
      name: 'Dr. Vikram Malhotra',
      territory: 'West (Mumbai & Pune)',
      specialty: 'Oncology & Immunotherapy',
      active_leads: 14,
      max_capacity: 18,
      match_score: 98,
      assignment_reason: 'Account already claimed by Dr. Vikram Malhotra under PL-ONC-8921.',
    },
    score_breakdown: [
      { category: 'Entity Resolution Confidence', score: 38, max_score: 40, explanation: 'NPI/Registration and hospital domain match 99.4%.' },
      { category: 'Institutional Bed Count', score: 28, max_score: 30, explanation: 'Tata Memorial Oncology Hub.' },
      { category: 'Budget Alignment', score: 18, max_score: 20, explanation: 'Active institutional RFQ.' },
      { category: 'Channel Engagement', score: 8, max_score: 10, explanation: 'Inquiry via Web form.' }
    ],
    next_best_action: 'Merge inquiry notes into existing deal PL-ONC-8921. Do not initiate duplicate sales cadence.',
    meeting_prep_brief: {
      summary: 'Web duplicate of Dr. Rajeshwari Sengupta lead.',
      clinical_interest: 'Identical to PL-ONC-8921.',
      formulary_status: 'Oncology Fast-Track review agenda pending.',
      recommended_talking_points: ['Reference earlier conference conversation at ESMO.'],
      objections_to_anticipate: ['Duplicate contact annoyance risk if uncoordinated.']
    },
    outreach_draft: {
      subject: 'Update Regarding Your Inquiry on Targeted Oncology Portfolio',
      body: 'Dear Dr. Sengupta,\n\nWe noted your website inquiry. Dr. Vikram Malhotra from our Mumbai oncology team is already managing your institutional dossier.\n\nWarm regards,\nPharmaLead Support Team',
      approved_indications: ['DCGI Oncology Indications']
    },
    recent_activity: [
      { timestamp: '2026-11-30 11:00', note: 'AI Entity Deduplication Engine flagged 99.4% match with PL-ONC-8921.' }
    ]
  }
];

export function getMockDashboardData(): DashboardResponse {
  const totalLeads = INITIAL_LEADS.length;
  const qualifiedLeads = INITIAL_LEADS.filter(l => l.qualification_score >= 70 && !l.is_duplicate).length;
  const pipelineValue = INITIAL_LEADS.reduce((acc, l) => acc + (l.is_duplicate ? 0 : l.estimated_pipeline_value_lakhs), 0);
  const stalledCount = INITIAL_LEADS.filter(l => l.is_stalled).length;

  return {
    metrics: {
      total_leads: totalLeads,
      qualified_leads: qualifiedLeads,
      pipeline_value_lakhs: pipelineValue,
      avg_assignment_time_mins: 4.2,
      stalled_deals_count: stalledCount,
    },
    reps: INITIAL_REPS,
    territory_breakdown: [
      { territory: 'West (Mumbai & Pune)', count: 2, value_lakhs: 85.0 },
      { territory: 'North (Delhi-NCR & Jaipur)', count: 1, value_lakhs: 62.5 },
      { territory: 'South (Bengaluru & Hyderabad)', count: 1, value_lakhs: 140.0 },
      { territory: 'East (Kolkata & Bhubaneswar)', count: 1, value_lakhs: 24.0 },
      { territory: 'South (Chennai & Kochi)', count: 1, value_lakhs: 42.0 },
    ],
    therapeutic_breakdown: [
      { area: 'Oncology', count: 2, value_lakhs: 85.0 },
      { area: 'Rare Diseases', count: 1, value_lakhs: 140.0 },
      { area: 'Cardiology', count: 1, value_lakhs: 62.5 },
      { area: 'Neurology', count: 1, value_lakhs: 42.0 },
      { area: 'Endocrinology', count: 1, value_lakhs: 24.0 },
    ],
    leads: INITIAL_LEADS,
  };
}

export function mockProcessLead(formData: {
  raw_text: string;
  channel: LeadChannel;
  file?: File | null;
}): ProcessLeadResponse {
  const text = (formData.raw_text || '').toLowerCase();
  const isDuplicate = text.includes('sengupta') || text.includes('tata memorial') || text.includes('duplicate');

  if (isDuplicate) {
    const dupLead: Lead = {
      id: `PL-DUP-${Math.floor(1000 + Math.random() * 9000)}`,
      created_at: new Date().toISOString(),
      hcp_name: 'Dr. Rajeshwari Sengupta',
      hcp_title: 'Chief of Medical Oncology',
      hospital_institution: 'Tata Memorial Centre, Mumbai',
      therapeutic_area: 'Oncology',
      territory: 'West (Mumbai & Pune)',
      channel: formData.channel,
      qualification_score: 93,
      estimated_pipeline_value_lakhs: 85.0,
      status: 'New',
      is_stalled: false,
      consent_verified: true,
      is_duplicate: true,
      duplicate_note: 'Duplicate Warning: Matched 99.2% with active HCP account Dr. Rajeshwari Sengupta (PL-ONC-8921, Tata Memorial Centre). Flagged for automated merge into existing pipeline.',
      assigned_rep: INITIAL_REPS[0] as unknown as AssignedRep,
      score_breakdown: [
        { category: 'Entity De-duplication Certainty', score: 40, max_score: 40, explanation: 'Medical Council registration #MCI-33418 matches existing profile.' },
        { category: 'Bed Capacity & Tier-1 Status', score: 28, max_score: 30, explanation: 'Apex tertiary cancer center.' },
        { category: 'Commercial Urgency', score: 17, max_score: 20, explanation: 'Quarterly institutional purchasing window active.' },
        { category: 'Channel Signal', score: 8, max_score: 10, explanation: `Inbound intake via ${formData.channel}` }
      ],
      next_best_action: 'Directly sync incoming notes with Dr. Vikram Malhotra to avoid uncoordinated repetitive sales pitches.',
      meeting_prep_brief: {
        summary: 'Existing primary lead at Tata Memorial evaluating targeted tyrosine kinase inhibitors.',
        clinical_interest: 'EGFR exon 20 insertion kinase inhibitors & compassionate access program.',
        formulary_status: 'P&T committee review slated for Dec 12.',
        recommended_talking_points: ['Acknowledge previous communication with Dr. Vikram Malhotra.'],
        objections_to_anticipate: ['Avoid multiple conflicting emails from sales reps.']
      },
      outreach_draft: {
        subject: 'Coordinated Response: Inbound Information Request',
        body: 'Dear Dr. Sengupta,\n\nWe have received your recent note. Dr. Vikram Malhotra has incorporated this into your institution’s pending clinical trial dossier.',
        approved_indications: ['DCGI Regulated NSCLC']
      },
      recent_activity: [{ timestamp: new Date().toLocaleTimeString(), note: 'Flagged as duplicate entity by AI intake pipeline.' }]
    };

    return {
      success: true,
      lead: dupLead,
      is_duplicate: true,
      duplicate_note: dupLead.duplicate_note,
      qualification_score: dupLead.qualification_score,
      score_breakdown: dupLead.score_breakdown,
      matched_rep: {
        id: INITIAL_REPS[0].id,
        name: INITIAL_REPS[0].name,
        territory: INITIAL_REPS[0].territory,
        specialty: INITIAL_REPS[0].specialty,
        active_leads: INITIAL_REPS[0].active_leads,
        max_capacity: INITIAL_REPS[0].max_capacity,
        match_score: 99,
        assignment_reason: 'Account already locked by Dr. Vikram Malhotra. Preserves customer relationship continuity.',
      },
      assignment_reason: 'Existing relationship & territory alignment (West - Mumbai Oncology corridor).',
      ai_rationale: 'Entity resolution cross-matched doctor name and hospital registration records with an existing active deal.'
    };
  }

  // Normal high-value or general lead
  const isCardio = text.includes('cardio') || text.includes('cath') || text.includes('angio') || text.includes('heart');
  const isNeuro = text.includes('neuro') || text.includes('stroke') || text.includes('cns') || text.includes('brain');
  const isRare = text.includes('rare') || text.includes('gene') || text.includes('gaucher') || text.includes('pediatric');

  let area: Lead['therapeutic_area'] = 'Oncology';
  let repIndex = 0;
  let pipelineVal = 95.0;
  let hcp = 'Dr. Anandita Verma, MD, DM';
  let hospital = 'Lilavati Hospital & Research Centre, Bandra, Mumbai';
  let title = 'Professor & Head of Medical Oncology';
  let score = 92;

  if (isCardio) {
    area = 'Cardiology';
    repIndex = 1;
    pipelineVal = 70.0;
    hcp = 'Dr. R. K. Grover, DM (Cardio)';
    hospital = 'Fortis Escorts Heart Institute, Okhla, New Delhi';
    title = 'Principal Cath Lab Interventionalist';
    score = 88;
  } else if (isNeuro) {
    area = 'Neurology';
    repIndex = 4;
    pipelineVal = 48.0;
    hcp = 'Dr. Meera Chandrasekhar';
    hospital = 'Aster Medcity, Kochi, Kerala';
    title = 'Head of Neurovascular Intervention';
    score = 84;
  } else if (isRare) {
    area = 'Rare Diseases';
    repIndex = 2;
    pipelineVal = 135.0;
    hcp = 'Dr. Shrikant Deshmukh';
    hospital = 'Narayana Institute of Cardiac & Genetic Sciences, Bengaluru';
    title = 'Director of Genetic Medicine';
    score = 96;
  }

  const selectedRep = INITIAL_REPS[repIndex];

  const newLead: Lead = {
    id: `PL-${area.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    created_at: new Date().toISOString(),
    hcp_name: hcp,
    hcp_title: title,
    hospital_institution: hospital,
    therapeutic_area: area,
    territory: selectedRep.territory,
    channel: formData.channel,
    qualification_score: score,
    estimated_pipeline_value_lakhs: pipelineVal,
    status: 'Assigned',
    is_stalled: false,
    consent_verified: true,
    is_duplicate: false,
    assigned_rep: {
      id: selectedRep.id,
      name: selectedRep.name,
      territory: selectedRep.territory,
      specialty: selectedRep.specialty,
      active_leads: selectedRep.active_leads + 1,
      max_capacity: selectedRep.max_capacity,
      match_score: 96,
      assignment_reason: `Optimal capacity balance (${selectedRep.active_leads}/${selectedRep.max_capacity}) and specialization in ${selectedRep.specialty}.`,
    },
    score_breakdown: [
      { category: 'Institutional Tier & Specialty Bed Density', score: 37, max_score: 40, explanation: 'Apex tertiary center with advanced robotic and tertiary ICU infrastructure.' },
      { category: 'Clinical Trial Volume & KOL Stature', score: 28, max_score: 30, explanation: 'Frequent investigator on Phase II/III global clinical protocols.' },
      { category: 'Estimated Annual Formulary Purchasing Power', score: 18, max_score: 20, explanation: `₹${pipelineVal} Lakhs projected annual therapy budget based on inpatient load.` },
      { category: 'Channel Engagement & Signal Fidelity', score: 9, max_score: 10, explanation: `High-intent explicit commercial interest received via ${formData.channel}.` }
    ],
    next_best_action: 'Send compliance-approved scientific monograph package and request formal P&T presentation date.',
    meeting_prep_brief: {
      summary: `High priority ${area} lead generated from ${formData.channel}. Significant prescribing velocity across tertiary corridors.`,
      clinical_interest: 'Safety, biomarker patient stratification, and drug resistance prevention evidence.',
      formulary_status: 'Evaluating prospective inclusions for upcoming institutional medical committee review.',
      recommended_talking_points: [
        'Present 2-year survival curves and quality of life (QoL) metrics.',
        'Emphasize cold-chain traceability guarantees with temperature data loggers.',
        'Outline local institutional supply and 24-hr emergency stock reserve.'
      ],
      objections_to_anticipate: [
        'Comparative pricing vs standard of care biosimilars.',
        'Institutional credit period terms (typically 60-90 days).'
      ]
    },
    outreach_draft: {
      subject: `Scientific Briefing & Clinical Dossier: ${area} Formulation Excellence`,
      body: `Dear ${hcp},\n\nThank you for connecting with PharmaLead AI regarding our specialized portfolio for ${hospital}.\n\nI have attached our complete regulatory dossier and peer-reviewed clinical findings. We would be delighted to coordinate a 15-minute scientific review at your clinic.\n\nWarm regards,\n${selectedRep.name}\n${selectedRep.specialty} Specialist`,
      approved_indications: [`DCGI Approved for ${area} indication`, 'UCPMP Compliant Product Package']
    },
    recent_activity: [
      { timestamp: new Date().toLocaleTimeString(), note: `Intake processed from ${formData.channel}; scored ${score}/100 and assigned to ${selectedRep.name}.` }
    ]
  };

  return {
    success: true,
    lead: newLead,
    is_duplicate: false,
    qualification_score: newLead.qualification_score,
    score_breakdown: newLead.score_breakdown,
    matched_rep: newLead.assigned_rep,
    assignment_reason: newLead.assigned_rep.assignment_reason,
    ai_rationale: `AI evaluated HCP institutional stature, specialty alignment, and current rep workload balance (${selectedRep.active_leads}/${selectedRep.max_capacity}).`
  };
}
