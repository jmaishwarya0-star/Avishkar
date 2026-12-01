import json
import os
import re
import traceback
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
print("GEMINI_API_KEY loaded:", bool(os.getenv("GEMINI_API_KEY")))

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

try:
    from ai_scoring import check_fuzzy_duplicate, validate_and_calibrate_score
except ImportError:
    from backend.ai_scoring import check_fuzzy_duplicate, validate_and_calibrate_score

try:
    client = genai.Client()
except ValueError:
    client = None

app = FastAPI(
    title="PharmaLead AI",
    description="AI-Powered Lead Qualification, Intelligent Assignment, and Opportunity Acceleration for Life Sciences & Pharma",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScoreFactor(BaseModel):
    factor: str
    points: int


class AssignedRepInfo(BaseModel):
    rep_id: str
    rep_name: str
    match_score: int
    assignment_reason: str


class LeadRecord(BaseModel):
    id: str
    organization_name: str
    contact_person: str
    role: str
    email: str
    phone: str
    organization_type: str = Field(
        description='One of: "Hospital", "Diagnostic Lab", "Clinic", "Distributor", "Research Institute"'
    )
    territory: str
    therapeutic_area: str = Field(
        description='One of: "Oncology", "Cardiology", "Diagnostics", "Vaccines", "General"'
    )
    product_interest: str
    channel: str
    estimated_value_lakhs: float
    consent_verified: bool
    is_duplicate: bool
    duplicate_note: str
    qualification_score: int = Field(ge=0, le=100)
    priority: str = Field(description='One of: "High", "Medium", "Low"')
    score_breakdown: list[ScoreFactor]
    assigned_rep: AssignedRepInfo
    status: str = Field(
        description='One of: "New", "Qualified", "Proposal Sent", "Stalled", "Closed Won"'
    )
    days_inactive: int
    is_stalled: bool
    ai_summary: str
    next_best_action: str
    recommended_channel: str
    meeting_prep_brief: str
    email_draft: str


class CopilotRequest(BaseModel):
    question: str


reps: list[dict] = [
    {
        "rep_id": "REP-01",
        "rep_name": "Priya Nair",
        "territory": "Bengaluru",
        "specialty": "Oncology",
        "active_leads": 4,
        "max_capacity": 10,
        "available": True,
        "leave_reason": "",
        "conversion_rate": 34,
    },
    {
        "rep_id": "REP-02",
        "rep_name": "Arjun Kulkarni",
        "territory": "Bengaluru",
        "specialty": "Cardiology",
        "active_leads": 7,
        "max_capacity": 10,
        "available": True,
        "leave_reason": "",
        "conversion_rate": 29,
    },
    {
        "rep_id": "REP-03",
        "rep_name": "Sneha Hegde",
        "territory": "Shivamogga",
        "specialty": "Diagnostics",
        "active_leads": 3,
        "max_capacity": 10,
        "available": True,
        "leave_reason": "",
        "conversion_rate": 32,
    },
    {
        "rep_id": "REP-04",
        "rep_name": "Karthik Shetty",
        "territory": "Mangaluru",
        "specialty": "Vaccines",
        "active_leads": 5,
        "max_capacity": 10,
        "available": True,
        "leave_reason": "",
        "conversion_rate": 28,
    },
    {
        "rep_id": "REP-05",
        "rep_name": "Deepa Gowda",
        "territory": "Mysuru",
        "specialty": "Cardiology",
        "active_leads": 2,
        "max_capacity": 10,
        "available": True,
        "leave_reason": "",
        "conversion_rate": 36,
    },
    {
        "rep_id": "REP-06",
        "rep_name": "Vikram Deshpande",
        "territory": "Hubballi",
        "specialty": "Oncology",
        "active_leads": 8,
        "max_capacity": 10,
        "available": True,
        "leave_reason": "",
        "conversion_rate": 26,
    },
]


leads: list[dict] = [
    {
        "id": "LD-1001",
        "organization_name": "Manipal Comprehensive Cancer Centre",
        "contact_person": "Dr. Rajeshwari Rao",
        "role": "Head of Medical Oncology",
        "email": "rajeshwari.rao@manipalcancer-blr.org",
        "phone": "+91 98450 11234",
        "organization_type": "Hospital",
        "territory": "Bengaluru",
        "therapeutic_area": "Oncology",
        "product_interest": "Targeted HER2 Monoclonal Antibody & Biosimilar Portfolio",
        "channel": "Medical Conference",
        "estimated_value_lakhs": 48.5,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 92,
        "priority": "High",
        "score_breakdown": [
            {"factor": "Tier-1 Oncology Tertiary Hospital", "points": 30},
            {"factor": "High Annual Formulary Budget (>40L)", "points": 25},
            {"factor": "Direct Decision-Maker Engagement", "points": 22},
            {"factor": "Immediate Q2 P&T Committee Review", "points": 15},
        ],
        "assigned_rep": {
            "rep_id": "REP-01",
            "rep_name": "Priya Nair",
            "match_score": 96,
            "assignment_reason": "Exact territory (Bengaluru) and Oncology specialty match with low current workload (4/10 leads) and 34% conversion rate.",
        },
        "status": "Proposal Sent",
        "days_inactive": 3,
        "is_stalled": False,
        "ai_summary": "High-value oncology formulary opportunity at Manipal Bengaluru led by the Head of Medical Oncology, currently under Pharmacy & Therapeutics committee evaluation.",
        "next_best_action": "Share Phase-III Indian subgroup efficacy dossier and cold-chain SLA ahead of Friday's P&T committee review.",
        "recommended_channel": "In-Person Clinical Detailing",
        "meeting_prep_brief": "Focus on overall survival benefit in HER2+ breast cancer cohorts, biosimilar cost-per-cycle advantage (~28% savings), and guaranteed 4-hour cold-chain delivery across Bengaluru.",
        "email_draft": "Dear Dr. Rao,\n\nThank you for reviewing our Targeted HER2 Portfolio proposal during the Bengaluru Oncology Summit. Ahead of your upcoming P&T Committee meeting, I have attached the peer-reviewed Indian clinical efficacy summary and institutional pricing tier.\n\nWould Thursday at 3:00 PM work for a brief 15-minute clinical walkthrough with your pharmacy lead?\n\nWarm regards,\nPriya Nair\nOncology Territory Lead – Bengaluru",
    },
    {
        "id": "LD-1002",
        "organization_name": "Narayana Heart & Vascular Institute",
        "contact_person": "Dr. Suresh Bhat",
        "role": "Chief Interventional Cardiologist",
        "email": "suresh.bhat@narayanaheart-blr.in",
        "phone": "+91 98801 44521",
        "organization_type": "Hospital",
        "territory": "Bengaluru",
        "therapeutic_area": "Cardiology",
        "product_interest": "Next-Gen Dual Antiplatelet & PCSK9 Lipid Therapy",
        "channel": "Field Rep Referral",
        "estimated_value_lakhs": 36.0,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 85,
        "priority": "High",
        "score_breakdown": [
            {"factor": "High-Volume Cath Lab Center", "points": 28},
            {"factor": "Strong Institutional Deal Value (36L)", "points": 24},
            {"factor": "Senior Key Opinion Leader Sponsor", "points": 20},
            {"factor": "Prior Clinical Trial Familiarity", "points": 13},
        ],
        "assigned_rep": {
            "rep_id": "REP-02",
            "rep_name": "Arjun Kulkarni",
            "match_score": 93,
            "assignment_reason": "Matches Bengaluru territory and Cardiology specialty with proven hospital formulary closure experience.",
        },
        "status": "Stalled",
        "days_inactive": 19,
        "is_stalled": True,
        "ai_summary": "Strategic cardiology opportunity stalled for 19 days after initial commercial quote submission; procurement sign-off appears bottlenecked at hospital finance.",
        "next_best_action": "Trigger executive re-engagement with Regional Medical Liaison offering a 60-day patient outcomes pilot and revised volume rebate slab.",
        "recommended_channel": "Phone Call + Executive Visit",
        "meeting_prep_brief": "Address procurement price sensitivity by presenting pharmacoeconomic readmission-reduction data over 90 days post-PCI and propose a risk-shared starter consignment.",
        "email_draft": "Dear Dr. Bhat,\n\nI wanted to follow up on our PCSK9 & Dual Antiplatelet formulary proposal for Narayana Heart Institute. To support your clinical and procurement teams, we can offer an outcomes-backed 60-day pilot allocation with tiered volume pricing.\n\nCould we schedule a quick call with your Chief Pharmacist this week to finalize next steps?\n\nBest regards,\nArjun Kulkarni\nCardiology Specialist – Bengaluru",
    },
    {
        "id": "LD-1003",
        "organization_name": "Malnad Molecular Diagnostics",
        "contact_person": "Ananya Jois",
        "role": "Laboratory Director",
        "email": "ananya@malnaddiagnostics.in",
        "phone": "+91 94481 77890",
        "organization_type": "Diagnostic Lab",
        "territory": "Shivamogga",
        "therapeutic_area": "Diagnostics",
        "product_interest": "Automated RT-PCR & Oncology Companion Diagnostic Assay Kits",
        "channel": "Website Inquiry",
        "estimated_value_lakhs": 18.5,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 80,
        "priority": "High",
        "score_breakdown": [
            {"factor": "NABL-Accredited Regional Hub Lab", "points": 25},
            {"factor": "Recurring Reagent Pull-Through Potential", "points": 22},
            {"factor": "Verified Procurement Authority", "points": 19},
            {"factor": "Active Expansion Across 4 Malnad Towns", "points": 14},
        ],
        "assigned_rep": {
            "rep_id": "REP-03",
            "rep_name": "Sneha Hegde",
            "match_score": 95,
            "assignment_reason": "Direct Shivamogga territory and Diagnostics specialty alignment with low active load (3/10 leads).",
        },
        "status": "Qualified",
        "days_inactive": 2,
        "is_stalled": False,
        "ai_summary": "Fast-moving NABL diagnostic lab in Shivamogga seeking automated molecular assay reagents to support regional oncology and infectious disease testing.",
        "next_best_action": "Schedule on-site assay calibration demo and share CDSCO registration certificate along with reagent stability sheets.",
        "recommended_channel": "WhatsApp + On-Site Lab Demo",
        "meeting_prep_brief": "Highlight 99.2% concordance with reference gold-standard assays, 45-minute turnaround time, and zero-capex reagent rental model.",
        "email_draft": "Dear Ms. Jois,\n\nThank you for reaching out via our portal regarding our Companion Diagnostic & RT-PCR Assay Kits. I am based locally in Shivamogga and would love to bring our application specialist for a live workflow validation at Malnad Molecular Diagnostics.\n\nPlease let me know your preferred slot early next week.\n\nRegards,\nSneha Hegde\nDiagnostics Account Manager – Shivamogga",
    },
    {
        "id": "LD-1004",
        "organization_name": "Kasturba Coastal Immunization & Pediatric Clinic",
        "contact_person": "Dr. Vivek Pai",
        "role": "Medical Superintendent",
        "email": "vivek.pai@kasturbacoastalclinic.com",
        "phone": "+91 98442 66310",
        "organization_type": "Clinic",
        "territory": "Mangaluru",
        "therapeutic_area": "Vaccines",
        "product_interest": "Quadrivalent Pediatric & Adult Pneumococcal Vaccine Supply",
        "channel": "WhatsApp Business",
        "estimated_value_lakhs": 22.0,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 76,
        "priority": "High",
        "score_breakdown": [
            {"factor": "High Monthly Immunization Footfall", "points": 24},
            {"factor": "Multi-Quarter Cold-Chain Contract Value", "points": 20},
            {"factor": "Direct Superintendent Buying Mandate", "points": 18},
            {"factor": "Monsoon Season Stocking Urgency", "points": 14},
        ],
        "assigned_rep": {
            "rep_id": "REP-04",
            "rep_name": "Karthik Shetty",
            "match_score": 94,
            "assignment_reason": "Exact Mangaluru territory and Vaccines specialty match with capacity for cold-chain onboarding.",
        },
        "status": "Stalled",
        "days_inactive": 22,
        "is_stalled": True,
        "ai_summary": "Vaccine procurement deal inactive for 22 days due to unresolved questions around coastal humidity storage validation and IoT temperature loggers.",
        "next_best_action": "Send WHO-PQS cold-chain data logger specs and offer complimentary vaccine refrigerator validation audit.",
        "recommended_channel": "WhatsApp Business + Clinic Visit",
        "meeting_prep_brief": "Reassure clinic on 2–8°C continuous IoT telemetry during coastal power fluctuations and provide batch-expiry replacement guarantee.",
        "email_draft": "Dear Dr. Pai,\n\nChecking back in regarding your pediatric and adult pneumococcal vaccine stocking plan for Mangaluru. We have arranged complimentary IoT cold-chain logger deployment and an expiry-protection clause for your clinic.\n\nCan I drop by tomorrow morning at 11:00 AM with our cold-chain QA checklist?\n\nBest regards,\nKarthik Shetty\nVaccines Territory Manager – Mangaluru",
    },
    {
        "id": "LD-1005",
        "organization_name": "Cauvery Specialty Heart Clinic",
        "contact_person": "Dr. Meenakshi Urs",
        "role": "Senior Consultant Cardiologist",
        "email": "meenakshi.urs@cauveryheartmysuru.in",
        "phone": "+91 99002 55198",
        "organization_type": "Clinic",
        "territory": "Mysuru",
        "therapeutic_area": "Cardiology",
        "product_interest": "Heart Failure SGLT2 & ARNI Clinical Starter Pack",
        "channel": "Trade Show Scan",
        "estimated_value_lakhs": 14.0,
        "consent_verified": False,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 63,
        "priority": "Medium",
        "score_breakdown": [
            {"factor": "Strong Specialty Cardiology Clinic Fit", "points": 20},
            {"factor": "Moderate Annual Outpatient Volume", "points": 18},
            {"factor": "Active Heart Failure Prescriber Profile", "points": 15},
            {"factor": "Compliance Hold Penalty (Missing Opt-In)", "points": 10},
        ],
        "assigned_rep": {
            "rep_id": "REP-05",
            "rep_name": "Deepa Gowda",
            "match_score": 91,
            "assignment_reason": "Matches Mysuru territory and Cardiology specialty with lowest workload (2/10 leads) and highest conversion rate (36%).",
        },
        "status": "New",
        "days_inactive": 5,
        "is_stalled": False,
        "ai_summary": "Cardiology clinic lead captured via trade show badge scan; promotional outreach is currently BLOCKED pending DPDP Act & UCPMP explicit digital consent verification.",
        "next_best_action": "COMPLIANCE HOLD: Do not send promotional brochures. Trigger single non-promotional consent opt-in verification link before rep engagement.",
        "recommended_channel": "Compliance Verification Portal Only",
        "meeting_prep_brief": "Wait for verified consent flag before discussing starter samples or commercial terms; prepare scientific CME invitation once opt-in is recorded.",
        "email_draft": "[BLOCKED PENDING CONSENT VERIFICATION]\n\nAction required: Send UCPMP/DPDP opt-in confirmation request to Dr. Meenakshi Urs prior to sending product or promotional communication.",
    },
    {
        "id": "LD-1006",
        "organization_name": "North Karnataka MedTech Distributors",
        "contact_person": "Ramesh Patil",
        "role": "Managing Partner",
        "email": "ramesh@nkmedtechhubballi.com",
        "phone": "+91 94480 99321",
        "organization_type": "Distributor",
        "territory": "Hubballi",
        "therapeutic_area": "Oncology",
        "product_interest": "Supportive Oncology Infusion Consumables & Biosimilars",
        "channel": "Inbound Email",
        "estimated_value_lakhs": 31.5,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 78,
        "priority": "High",
        "score_breakdown": [
            {"factor": "Covers 18 Hospitals Across Hubballi-Dharwad", "points": 26},
            {"factor": "Strong Distribution Deal Size (31.5L)", "points": 21},
            {"factor": "Existing Cold-Chain GDP Warehousing", "points": 17},
            {"factor": "Direct Managing Partner Inquiry", "points": 14},
        ],
        "assigned_rep": {
            "rep_id": "REP-06",
            "rep_name": "Vikram Deshpande",
            "match_score": 90,
            "assignment_reason": "Direct Hubballi territory and Oncology specialty alignment with established regional distributor relationships.",
        },
        "status": "Qualified",
        "days_inactive": 4,
        "is_stalled": False,
        "ai_summary": "Tier-1 regional distributor in Hubballi looking to add supportive oncology biosimilars and infusion consumables across 18 North Karnataka hospital accounts.",
        "next_best_action": "Complete GDP warehouse compliance check and issue distributor margin schedule with Hubballi stockist onboarding forms.",
        "recommended_channel": "Email + Partner Review Call",
        "meeting_prep_brief": "Review credit limits, 2–8°C GDP audit checklist, and quarterly secondary sales targets across Hubballi, Dharwad, and Belagavi.",
        "email_draft": "Dear Mr. Patil,\n\nThank you for your interest in partnering on our Supportive Oncology & Biosimilar line for North Karnataka. I have attached our authorized stockist onboarding checklist and margin structure for your review.\n\nLet us connect Tuesday at 4:00 PM to review warehouse GDP readiness and initial stocking quantities.\n\nWarm regards,\nVikram Deshpande\nOncology Territory Manager – Hubballi",
    },
    {
        "id": "LD-1007",
        "organization_name": "Apollo Reach Diagnostic Network - Mysuru",
        "contact_person": "Dr. Kiran Murthy",
        "role": "Chief Pathologist",
        "email": "kiran.murthy@apollodiagmysuru.org",
        "phone": "+91 98455 33812",
        "organization_type": "Diagnostic Lab",
        "territory": "Mysuru",
        "therapeutic_area": "Diagnostics",
        "product_interest": "High-Throughput Hematology & Cardiac Biomarker Panels",
        "channel": "LinkedIn Campaign",
        "estimated_value_lakhs": 27.0,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 74,
        "priority": "Medium",
        "score_breakdown": [
            {"factor": "Multi-Branch Mysuru Diagnostic Footprint", "points": 25},
            {"factor": "Confirmed Annual Reagent Contract (27L)", "points": 22},
            {"factor": "Chief Pathologist Technical Sign-Off", "points": 16},
            {"factor": "Completed Vendor Empanelment", "points": 11},
        ],
        "assigned_rep": {
            "rep_id": "REP-05",
            "rep_name": "Deepa Gowda",
            "match_score": 84,
            "assignment_reason": "Assigned to Mysuru territory rep Deepa Gowda (lowest active load 2/10, 36% conversion rate) with cross-functional Diagnostics support.",
        },
        "status": "Closed Won",
        "days_inactive": 1,
        "is_stalled": False,
        "ai_summary": "Annual supply agreement closed won for Troponin-I and Hematology biomarker panels across Mysuru collection centers.",
        "next_best_action": "Hand off to Customer Success for first-month LIS integration and automated reagent replenishment setup.",
        "recommended_channel": "Email + Onboarding Call",
        "meeting_prep_brief": "Confirm initial reagent lot delivery schedule, LIS middleware compatibility, and quarterly QBR cadence with Dr. Murthy.",
        "email_draft": "Dear Dr. Murthy,\n\nWe are delighted to welcome Apollo Reach Diagnostic Network – Mysuru as an official partner. Your initial biomarker panel shipment is scheduled for dispatch tomorrow, and our LIS integration engineer will coordinate validation on arrival.\n\nWarm regards,\nDeepa Gowda\nTerritory Lead – Mysuru",
    },
    {
        "id": "LD-1008",
        "organization_name": "Sahyadri Multispecialty Hospital",
        "contact_person": "Dr. Harish Nayak",
        "role": "Procurement Lead",
        "email": "harish.nayak@sahyadrihospital-smg.in",
        "phone": "+91 97412 88045",
        "organization_type": "Hospital",
        "territory": "Shivamogga",
        "therapeutic_area": "Vaccines",
        "product_interest": "Adult Immunization & Corporate Travel Vaccine Program",
        "channel": "Webinar Registration",
        "estimated_value_lakhs": 12.5,
        "consent_verified": True,
        "is_duplicate": False,
        "duplicate_note": "",
        "qualification_score": 58,
        "priority": "Medium",
        "score_breakdown": [
            {"factor": "Regional Multispecialty Hospital", "points": 18},
            {"factor": "Moderate Initial Contract Scope (12.5L)", "points": 15},
            {"factor": "Procurement Stakeholder Engaged", "points": 14},
            {"factor": "Early Discovery Stage", "points": 11},
        ],
        "assigned_rep": {
            "rep_id": "REP-03",
            "rep_name": "Sneha Hegde",
            "match_score": 82,
            "assignment_reason": "Local Shivamogga territory rep with low workload (3/10 leads) ensuring rapid discovery response.",
        },
        "status": "New",
        "days_inactive": 6,
        "is_stalled": False,
        "ai_summary": "Inbound hospital lead from CME webinar exploring adult influenza and hepatitis vaccine protocols for corporate wellness camps in Shivamogga.",
        "next_best_action": "Qualify monthly patient volume and schedule joint clinical discussion with hospital internal medicine head.",
        "recommended_channel": "Phone Call + Email",
        "meeting_prep_brief": "Share adult immunization clinical guidelines (API/ICP) and turnkey corporate vaccination camp supply pricing.",
        "email_draft": "Dear Dr. Nayak,\n\nThank you for attending our Adult Immunization CME webinar. I would love to learn more about Sahyadri Multispecialty Hospital's preventive care goals in Shivamogga and share our institutional vaccine supply options.\n\nAre you available for a brief 15-minute call this Thursday?\n\nBest regards,\nSneha Hegde\nTerritory Manager – Shivamogga",
    },
]


FALLBACK_MODELS = [
    "gemini-3.8-flash",
    "gemini-3.8-flash-lite",
    "gemini-2.5-flash-lite",
]


class GeminiUnavailableError(Exception):
    """Raised when all fallback Gemini models return transient 503/429 errors."""


def _is_transient_gemini_error(exc: Exception) -> bool:
    code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    if code in (429, 503):
        return True
    msg = str(exc).upper()
    return any(
        token in msg
        for token in ("503", "429", "UNAVAILABLE", "RESOURCE_EXHAUSTED", "OVERLOADED")
    )


def _get_genai_client() -> genai.Client:
    global client
    if client is None:
        try:
            client = genai.Client()
        except Exception as exc:
            raise GeminiUnavailableError(
                f"Gemini client unavailable. Check GEMINI_API_KEY in .env: {exc}"
            ) from exc
    return client


def _generate_with_fallback(
    contents,
    config: Optional[types.GenerateContentConfig] = None,
):
    genai_client = _get_genai_client()
    last_transient_error: Optional[Exception] = None

    for model_name in FALLBACK_MODELS:
        try:
            kwargs = {"model": model_name, "contents": contents}
            if config is not None:
                kwargs["config"] = config
            return genai_client.models.generate_content(**kwargs)
        except Exception as exc:
            if _is_transient_gemini_error(exc):
                print(
                    f"[Gemini Fallback] Model '{model_name}' hit transient 503/429 error: {exc}"
                )
                last_transient_error = exc
                continue
            raise

    raise GeminiUnavailableError(
        f"All Gemini models unavailable (503/429): {last_transient_error}"
    )


def _normalize_text(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def _compute_best_rep_assignment(
    therapeutic_area: str,
    territory: str,
    reps_list: list[dict],
    previous_rep_name: Optional[str] = None,
) -> tuple[dict, dict]:
    active_reps = [
        r
        for r in reps_list
        if r.get("available", True) and r.get("active_leads", 0) < r.get("max_capacity", 10)
    ]
    if not active_reps:
        active_reps = [r for r in reps_list if r.get("available", True)]
    if not active_reps:
        raise HTTPException(
            status_code=409,
            detail="No available sales representatives to assign this lead.",
        )

    best_rep = active_reps[0]
    best_score = -1.0
    best_parts: tuple[int, int, float, int] = (0, 0, 0.0, 10)

    lead_area = (therapeutic_area or "").strip().lower()
    lead_territory = (territory or "").strip().lower()

    for rep in active_reps:
        max_cap = max(1, int(rep.get("max_capacity", 10)))
        active_cnt = int(rep.get("active_leads", 0))
        specialty_pts = 45 if rep.get("specialty", "").strip().lower() == lead_area else 0
        territory_pts = 35 if rep.get("territory", "").strip().lower() == lead_territory else 15
        bandwidth_pts = max(0.0, (max_cap - active_cnt) / max_cap * 20.0)
        total_pts = specialty_pts + territory_pts + bandwidth_pts

        if (total_pts, rep.get("conversion_rate", 0)) > (
            best_score,
            best_rep.get("conversion_rate", 0),
        ):
            best_score = total_pts
            best_rep = rep
            best_parts = (specialty_pts, territory_pts, bandwidth_pts, max_cap)

    specialty_pts, territory_pts, bandwidth_pts, max_cap = best_parts
    match_score = int(round(min(100, max(0, best_score))))
    projected_active = int(best_rep.get("active_leads", 0)) + 1

    specialty_desc = (
        f"{best_rep['specialty']} specialty (+45)"
        if specialty_pts == 45
        else f"cross-specialty {best_rep['specialty']} support (+0)"
    )
    territory_desc = (
        f"exact {best_rep['territory']} territory (+35)"
        if territory_pts == 35
        else f"regional Karnataka backup from {best_rep['territory']} (+15)"
    )
    capacity_desc = (
        f"live capacity {projected_active}/{max_cap} ({bandwidth_pts:.1f}/20 bandwidth pts)"
    )

    if previous_rep_name:
        assignment_reason = (
            f"Reassigned from {previous_rep_name} (On Leave) -> Matched on "
            f"{specialty_desc}, {territory_desc}, and {capacity_desc}."
        )
    else:
        assignment_reason = (
            f"Assigned to {best_rep['rep_name']} -> Matched on "
            f"{specialty_desc}, {territory_desc}, and {capacity_desc}."
        )

    assignment = {
        "rep_id": best_rep["rep_id"],
        "rep_name": best_rep["rep_name"],
        "match_score": match_score,
        "assignment_reason": assignment_reason,
    }
    return best_rep, assignment


def assign_best_available_rep(
    lead: LeadRecord,
    reps_list: list[dict],
    previous_rep_name: Optional[str] = None,
) -> dict:
    best_rep, assignment = _compute_best_rep_assignment(
        therapeutic_area=lead.therapeutic_area,
        territory=lead.territory,
        reps_list=reps_list,
        previous_rep_name=previous_rep_name,
    )
    best_rep["active_leads"] = int(best_rep.get("active_leads", 0)) + 1
    return assignment


def _local_parse_lead(
    combined_text: Optional[str],
    channel: str,
    next_id: str,
) -> tuple[LeadRecord, bool]:
    text = (combined_text or "").strip()
    lower_text = text.lower()

    org_suffix_pattern = (
        r"(?:Hospitals?|Healthcare|Clinics?|Diagnostics?|Labs?|Centres?|Centers?|Institutes?|Distributors?|MedTech)"
    )

    # 1. Extract email & phone
    email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
    email = email_match.group(0) if email_match else ""

    phone_match = re.search(
        r"(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\+\d{1,3}[\s-]?\d[\d\s-]{7,12}\d",
        text,
    )
    phone = phone_match.group(0).strip() if phone_match else "+91 98450 00100"

    # 2. Extract contact person (prefer explicit doctor name or labeled contact)
    contact_person = ""
    dr_match = re.search(
        r"\bDr\.?[ ]+(?:[A-Z]\.?[ ]+)*[A-Z][a-z]+(?:[ ]+[A-Z][a-z]+)*\b",
        text,
    )
    if dr_match:
        contact_person = dr_match.group(0).strip()
    if not contact_person:
        labeled_name = re.search(
            r"(?:contact(?:\s+person)?|name|from|sender)\s*[:\-]\s*([A-Z][A-Za-z. ]{2,45})",
            text,
            re.IGNORECASE,
        )
        if labeled_name:
            candidate_name = labeled_name.group(1).split("\n")[0].split(",")[0].strip()
            if not re.search(rf"\b{org_suffix_pattern}\b", candidate_name, re.IGNORECASE):
                contact_person = candidate_name
    if not contact_person:
        signoff_match = re.search(
            r"(?:regards|thanks|sincerely|best),?[ ]*\n+[ ]*([A-Z][A-Za-z. ]{2,40})",
            text,
            re.IGNORECASE,
        )
        if signoff_match:
            candidate_name = signoff_match.group(1).split("\n")[0].strip()
            if not re.search(rf"\b{org_suffix_pattern}\b", candidate_name, re.IGNORECASE):
                contact_person = candidate_name
    if not contact_person and email:
        local_part = email.split("@")[0]
        parts = [p for p in re.split(r"[._-]+", local_part) if p and not p.isdigit()]
        if parts:
            contact_person = " ".join(p.capitalize() for p in parts[:3])
    if not contact_person:
        contact_person = "Dr. Siddharth Hegde"

    # 3. Extract role
    role = "Clinical & Procurement Lead"
    role_patterns = [
        r"\b(Head of [A-Za-z &]{3,35})\b",
        r"\b(Director of [A-Za-z &]{3,35})\b",
        r"\b(Chief [A-Za-z ]{3,30})\b",
        r"\b(Medical Superintendent|Laboratory Director|Lab Director|Managing Partner|Procurement Lead|Procurement Manager|Senior Consultant [A-Za-z]+|Consultant [A-Za-z]+|Oncologist|Cardiologist|Pathologist|Pharmacist)\b",
    ]
    for pat in role_patterns:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            role = m.group(1).split("\n")[0].strip(" .,\n")
            break

    # 4. Extract organization name & type
    organization_name = ""
    used_default_org = False
    labeled_org = re.search(
        r"(?:organization|organisation|hospital|clinic|lab|institute|company|account)\s*[:\-]\s*([^\n,;]+)",
        text,
        re.IGNORECASE,
    )
    if labeled_org:
        organization_name = labeled_org.group(1).strip(" .")
    if not organization_name:
        org_phrase = re.search(
            rf"\b((?:[A-Z][A-Za-z0-9&'.-]*[ ]+){{1,5}}{org_suffix_pattern})\b",
            text,
        )
        if org_phrase:
            organization_name = re.sub(
                r"^(?:For|From|At|To|Dear|Hi|Hello|With|Regarding|About)\s+",
                "",
                org_phrase.group(1),
                flags=re.IGNORECASE,
            ).strip()
    if not organization_name and email:
        domain = email.split("@")[1].split(".")[0]
        if domain.lower() not in {"gmail", "yahoo", "outlook", "hotmail", "icloud"}:
            organization_name = f"{domain.replace('-', ' ').title()} Healthcare"
    if not organization_name:
        organization_name = "Sahyadri Specialty Hospital"
        used_default_org = True

    if not email:
        slug = re.sub(r"[^a-z0-9]+", "", organization_name.lower())[:24] or "partner"
        name_slug = re.sub(r"[^a-z0-9]+", ".", contact_person.lower()).strip(".") or "contact"
        email = f"{name_slug}@{slug}.in"

    org_lower = f"{organization_name} {text}".lower()
    if any(k in org_lower for k in ("diagnostic", "pathology", "molecular", "lab")):
        organization_type = "Diagnostic Lab"
    elif any(k in org_lower for k in ("distributor", "stockist", "traders", "medtech")):
        organization_type = "Distributor"
    elif any(k in org_lower for k in ("clinic", "polyclinic", "nursing home")):
        organization_type = "Clinic"
    elif "research institute" in org_lower:
        organization_type = "Research Institute"
    else:
        organization_type = "Hospital"

    # 5. Extract territory
    territory_aliases = {
        "bengaluru": "Bengaluru",
        "bangalore": "Bengaluru",
        "shivamogga": "Shivamogga",
        "shimoga": "Shivamogga",
        "mysuru": "Mysuru",
        "mysore": "Mysuru",
        "mangaluru": "Mangaluru",
        "mangalore": "Mangaluru",
        "hubballi": "Hubballi",
        "hubli": "Hubballi",
        "belagavi": "Belagavi",
        "belgaum": "Belagavi",
        "kalaburagi": "Kalaburagi",
        "tumakuru": "Tumakuru",
        "udupi": "Udupi",
        "davangere": "Davangere",
    }
    territory = "Bengaluru"
    for alias, canonical in territory_aliases.items():
        if re.search(rf"\b{alias}\b", lower_text):
            territory = canonical
            break

    # 6. Extract therapeutic area
    therapeutic_keywords = {
        "Oncology": (
            "oncology",
            "cancer",
            "tumor",
            "tumour",
            "chemo",
            "immuno-oncology",
            "immunotherapy",
            "biosimilar",
            "her2",
            "egfr",
            "checkpoint",
        ),
        "Cardiology": (
            "cardiology",
            "cardiac",
            "heart",
            "vascular",
            "cath lab",
            "antiplatelet",
            "lipid",
            "pcsk9",
            "stent",
            "arni",
            "sglt2",
            "hypertension",
        ),
        "Diagnostics": (
            "diagnostic",
            "diagnostics",
            "assay",
            "pcr",
            "rt-pcr",
            "biomarker",
            "reagent",
            "pathology",
            "hematology",
            "nabl",
            "molecular",
        ),
        "Vaccines": (
            "vaccine",
            "vaccines",
            "immunization",
            "immunisation",
            "cold-chain",
            "cold chain",
            "pneumococcal",
            "influenza",
            "pediatric",
            "hpv",
        ),
    }
    therapeutic_area = "General"
    best_hits = 0
    for area, kws in therapeutic_keywords.items():
        hits = sum(1 for kw in kws if kw in lower_text)
        if hits > best_hits:
            best_hits = hits
            therapeutic_area = area

    # 7. Estimate value & product interest
    value_match = re.search(
        r"(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(lakhs?|lacs?|l\b|cr|crores?)",
        lower_text,
    )
    if value_match:
        num = float(value_match.group(1))
        unit = value_match.group(2)
        estimated_value_lakhs = round(num * 100.0 if unit.startswith("cr") else num, 2)
    else:
        default_values = {
            "Hospital": 32.0,
            "Distributor": 28.0,
            "Research Institute": 26.0,
            "Diagnostic Lab": 20.0,
            "Clinic": 15.0,
        }
        estimated_value_lakhs = default_values.get(organization_type, 20.0)

    product_interest = (
        f"{therapeutic_area} Institutional Portfolio & Supply Inquiry"
        if therapeutic_area != "General"
        else "Specialty Pharmaceutical Formulary & Clinical Supply"
    )
    if text:
        first_sentence = re.split(r"[.\n]", text)[0].strip()
        if 12 <= len(first_sentence) <= 120:
            product_interest = first_sentence

    # 8. Check consent compliance
    consent_verified = not any(
        phrase in lower_text
        for phrase in (
            "no consent",
            "consent missing",
            "consent denied",
            "without consent",
            "opted out",
            "opt-out",
            "do not contact",
        )
    )

    # 9. Duplicate check against existing leads using ai_scoring
    if used_default_org:
        is_duplicate = False
        duplicate_note = ""
    else:
        is_duplicate, dup_reason = check_fuzzy_duplicate(
            organization_name, contact_person, leads
        )
        duplicate_note = dup_reason if is_duplicate else ""

    # 10. Explainable qualification score
    org_points_map = {
        "Hospital": 28,
        "Distributor": 25,
        "Diagnostic Lab": 24,
        "Research Institute": 23,
        "Clinic": 20,
    }
    p_org = org_points_map.get(organization_type, 20)
    p_val = 25 if estimated_value_lakhs >= 35 else (21 if estimated_value_lakhs >= 20 else 16)
    p_contact = 23 if (email_match and any(t in role.lower() for t in ("head", "director", "chief", "superintendent", "partner", "lead"))) else 18
    p_fit = 18 if (therapeutic_area != "General" and consent_verified) else (13 if consent_verified else 8)

    score_breakdown = [
        ScoreFactor(factor=f"{organization_type} Account Scale ({territory})", points=p_org),
        ScoreFactor(factor=f"Estimated Pipeline Value ({estimated_value_lakhs}L)", points=p_val),
        ScoreFactor(factor="Stakeholder Authority & Contact Completeness", points=p_contact),
        ScoreFactor(
            factor=(
                f"{therapeutic_area} Fit & Consent Verified"
                if consent_verified
                else "Compliance Hold (Consent Verification Required)"
            ),
            points=p_fit,
        ),
    ]
    qualification_score = min(100, sum(item.points for item in score_breakdown))
    priority = (
        "High" if qualification_score >= 75 else ("Medium" if qualification_score >= 50 else "Low")
    )
    status = "Qualified" if qualification_score >= 70 else "New"

    # 11. Intelligent rep assignment (strictly excludes available == False reps)
    matched_rep, assignment_info = _compute_best_rep_assignment(
        therapeutic_area=therapeutic_area,
        territory=territory,
        reps_list=reps,
    )
    match_score = assignment_info["match_score"]
    assignment_reason = assignment_info["assignment_reason"]

    # 12. Insights & outreach assets
    ai_summary = (
        f"{organization_type} lead from {organization_name} ({territory}) regarding {therapeutic_area} solutions, "
        f"submitted via {channel} by {contact_person} ({role})."
    )
    if consent_verified:
        next_best_action = (
            f"Have {matched_rep['rep_name']} reach out within 2 hours to qualify clinical volume "
            f"and share the {therapeutic_area} institutional dossier."
        )
        recommended_channel = "Phone Call + Clinical Email"
        email_draft = (
            f"Dear {contact_person},\n\n"
            f"Thank you for connecting via {channel} regarding {organization_name}'s interest in our "
            f"{therapeutic_area} portfolio. I have asked {matched_rep['rep_name']}, our {matched_rep['territory']} "
            f"territory specialist, to share our clinical efficacy dossier and institutional supply terms.\n\n"
            f"Would you be available for a brief 15-minute discovery call tomorrow?\n\n"
            f"Warm regards,\n{matched_rep['rep_name']}\nTerritory Manager – {matched_rep['territory']}"
        )
    else:
        next_best_action = (
            "COMPLIANCE HOLD: Do not send promotional material. Send explicit DPDP/UCPMP consent "
            "verification link prior to rep outreach."
        )
        recommended_channel = "Compliance Verification Portal Only"
        email_draft = (
            f"[BLOCKED PENDING CONSENT VERIFICATION]\n\n"
            f"Action required: Capture explicit opt-in consent from {contact_person} ({email}) "
            f"before sending promotional or commercial details."
        )

    meeting_prep_brief = (
        f"Confirm current {therapeutic_area} procurement cycle at {organization_name}, "
        f"validate cold-chain/delivery SLA requirements for {territory}, and align pricing tier "
        f"for the estimated INR {estimated_value_lakhs}L opportunity."
    )

    return (
        LeadRecord(
            id=next_id,
            organization_name=organization_name,
            contact_person=contact_person,
            role=role,
            email=email,
            phone=phone,
            organization_type=organization_type,
            territory=territory,
            therapeutic_area=therapeutic_area,
            product_interest=product_interest,
            channel=channel,
            estimated_value_lakhs=estimated_value_lakhs,
            consent_verified=consent_verified,
            is_duplicate=is_duplicate,
            duplicate_note=duplicate_note,
            qualification_score=qualification_score,
            priority=priority,
            score_breakdown=score_breakdown,
            assigned_rep=AssignedRepInfo(
                rep_id=matched_rep["rep_id"],
                rep_name=matched_rep["rep_name"],
                match_score=match_score,
                assignment_reason=assignment_reason,
            ),
            status=status,
            days_inactive=0,
            is_stalled=False,
            ai_summary=ai_summary,
            next_best_action=next_best_action,
            recommended_channel=recommended_channel,
            meeting_prep_brief=meeting_prep_brief,
            email_draft=email_draft,
        ),
        used_default_org,
    )


def _local_copilot_fallback(question: str) -> str:
    q = question.lower()
    total_leads = len(leads)
    qualified = [l for l in leads if l["qualification_score"] >= 70]
    total_value = round(sum(float(l["estimated_value_lakhs"]) for l in leads), 2)
    stalled = [l for l in leads if l["is_stalled"]]
    unverified = [l for l in leads if not l["consent_verified"]]

    if any(k in q for k in ("stall", "inactive", "stuck", "risk", "follow")):
        if not stalled:
            return "There are currently no stalled leads in the pipeline."
        lines = [
            f"- {l['id']} ({l['organization_name']}, {l['territory']}): {l['days_inactive']} days inactive, INR {l['estimated_value_lakhs']}L, assigned to {l['assigned_rep']['rep_name']}. Next action: {l['next_best_action']}"
            for l in stalled
        ]
        return f"Stalled opportunities requiring immediate acceleration ({len(stalled)}):\n" + "\n".join(lines)

    if any(k in q for k in ("consent", "compliance", "block", "ucpmp", "dpdp")):
        if not unverified:
            return "All current leads have verified regulatory consent."
        lines = [
            f"- {l['id']} ({l['organization_name']}, {l['contact_person']}): consent_verified=False. {l['next_best_action']}"
            for l in unverified
        ]
        return f"Compliance-blocked leads ({len(unverified)}):\n" + "\n".join(lines)

    if any(k in q for k in ("rep", "capacity", "workload", "team", "territory", "conversion")):
        lines = [
            f"- {r['rep_name']} ({r['rep_id']}, {r['territory']} / {r['specialty']}): {r['active_leads']}/{r['max_capacity']} active leads, {r['conversion_rate']}% conversion, available={r['available']}"
            for r in reps
        ]
        return "Sales representative capacity & performance across Karnataka:\n" + "\n".join(lines)

    top_leads = sorted(leads, key=lambda x: x["estimated_value_lakhs"], reverse=True)[:3]
    top_summary = "; ".join(
        f"{l['id']} {l['organization_name']} (INR {l['estimated_value_lakhs']}L, score {l['qualification_score']})"
        for l in top_leads
    )
    return (
        f"Live Pipeline Snapshot: {total_leads} total leads ({len(qualified)} qualified with score >=70), "
        f"INR {total_value}L total pipeline value, {len(stalled)} stalled deals, and {len(unverified)} consent-hold lead(s). "
        f"Top opportunities: {top_summary}."
    )


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/dashboard")
def get_dashboard():
    qualified_leads = sum(1 for lead in leads if lead["qualification_score"] >= 70)
    pipeline_value_lakhs = round(
        sum(float(lead["estimated_value_lakhs"]) for lead in leads), 2
    )
    stalled_deals = sum(1 for lead in leads if lead["is_stalled"] is True)
    return {
        "kpis": {
            "total_leads": len(leads),
            "qualified_leads": qualified_leads,
            "pipeline_value_lakhs": pipeline_value_lakhs,
            "avg_assignment_mins": 2,
            "stalled_deals": stalled_deals,
        },
        "reps": reps,
        "leads": leads,
    }


@app.post("/process-lead", response_model=LeadRecord)
async def process_lead(
    file: Optional[UploadFile] = File(None),
    raw_text: Optional[str] = Form(None),
    text: Optional[str] = Form(None),
    inquiry: Optional[str] = Form(None),
    channel: str = Form("Website Inquiry"),
):
    file_bytes = b""
    mime_type = "image/jpeg"
    if file is not None:
        file_bytes = await file.read()
        mime_type = file.content_type or "image/jpeg"

    combined_text = (raw_text or text or inquiry or "").strip()

    if not file_bytes and not combined_text:
        raise HTTPException(
            status_code=400,
            detail="Either a non-empty file or raw_text/text/inquiry must be provided.",
        )

    existing_orgs = [lead["organization_name"] for lead in leads]
    eligible_reps = [
        r
        for r in reps
        if r.get("available", True) and r.get("active_leads", 0) < r.get("max_capacity", 10)
    ]
    next_id = f"LD-{1001 + len(leads)}"

    prompt = f"""
You are PharmaLead AI, an enterprise B2B Life Sciences & Pharmaceutical lead qualification and intelligent territory assignment engine operating in Karnataka, India.

Analyze the provided lead input (text and/or attached document/image) and produce a complete, structured LeadRecord JSON object.

Input Metadata:
- Channel: {channel}
- Raw Text: {combined_text or "(None provided; extract all details from the attached file/image)"}
- Existing Organizations in CRM: {json.dumps(existing_orgs)}
- Available Sales Representatives (STRICTLY assign ONLY from this list; reps with available=False are on leave): {json.dumps(eligible_reps)}

Instructions:
(a) Extract `organization_name`, `contact_person`, `role`, `email`, `phone`, `organization_type` (one of: "Hospital", "Diagnostic Lab", "Clinic", "Distributor", "Research Institute"), `territory` (prefer Karnataka cities such as Bengaluru, Shivamogga, Mysuru, Mangaluru, Hubballi if applicable), `therapeutic_area` (one of: "Oncology", "Cardiology", "Diagnostics", "Vaccines", "General"), `product_interest`, and `estimated_value_lakhs` (realistic float in INR Lakhs). Use `"{channel}"` for `channel`.
(b) Check if `organization_name` matches or closely duplicates any organization in `Existing Organizations in CRM`. If so, set `is_duplicate=True` and clearly explain the existing CRM match in `duplicate_note`; otherwise set `is_duplicate=False` and `duplicate_note=""`.
(c) Score the lead (`qualification_score`: integer 0–100) and provide 3–4 explainable factors in `score_breakdown` (`{{"factor": str, "points": int}}`) whose `points` sum EXACTLY to `qualification_score`. Set `priority` ("High" if >=75, "Medium" if 50–74, "Low" if <50).
(d) Assign the single best available rep from `Available Sales Representatives` (`available == True` and `active_leads < max_capacity`; NEVER assign a rep who is on leave / `available == False`) matching `territory`, `therapeutic_area`/`specialty`, and lowest `active_leads`. Populate `assigned_rep` with `rep_id`, `rep_name`, `match_score` (0–100), and a concise `assignment_reason` explaining why that rep was chosen.
(e) Set `consent_verified` based on the input (default `True` unless regulatory/marketing consent is explicitly denied, opted-out, or noted as missing). If `consent_verified` is `False`, note the compliance block in `next_best_action` and `email_draft`. Generate `ai_summary`, `next_best_action`, `recommended_channel`, `meeting_prep_brief`, and a professional pharma B2B `email_draft`.
(f) Use `"{next_id}"` for `id`. Set `days_inactive=0`, `is_stalled=False`, and `status` to `"Qualified"` if `qualification_score >= 70` else `"New"`.
""".strip()

    contents: list = []
    if file_bytes:
        contents.append(types.Part.from_bytes(data=file_bytes, mime_type=mime_type))
    contents.append(prompt)

    used_default_org = False
    used_local_fallback = False
    try:
        response = _generate_with_fallback(
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=LeadRecord,
            ),
        )
        if isinstance(response.parsed, LeadRecord):
            lead_record = response.parsed
        elif response.text:
            lead_record = LeadRecord.model_validate_json(response.text)
        else:
            raise ValueError("Gemini returned an empty response.")
    except GeminiUnavailableError as exc:
        print(f"[Fallback Parser] Using local parser for {next_id}: {exc}")
        lead_record, used_default_org = _local_parse_lead(
            combined_text=combined_text, channel=channel, next_id=next_id
        )
        used_local_fallback = True
    except Exception as e:
        traceback.print_exc()
        print(f"[Fallback Parser] Falling back to local parser after error: {e}")
        lead_record, used_default_org = _local_parse_lead(
            combined_text=combined_text, channel=channel, next_id=next_id
        )
        used_local_fallback = True

    lead_data = lead_record.model_dump()
    lead_data["id"] = next_id
    lead_data["channel"] = channel or lead_data["channel"]

    if not used_default_org and not lead_data["is_duplicate"]:
        is_dup, dup_reason = check_fuzzy_duplicate(
            lead_data["organization_name"], lead_data["contact_person"], leads
        )
        if is_dup:
            lead_data["is_duplicate"] = True
            lead_data["duplicate_note"] = dup_reason

    lead_data = validate_and_calibrate_score(lead_data)
    if lead_data["status"] in ("New", "Qualified"):
        lead_data["status"] = (
            "Qualified" if lead_data["qualification_score"] >= 70 else "New"
        )

    # Strictly enforce available == True for assigned rep
    eligible_rep_ids = {
        r["rep_id"]
        for r in reps
        if r.get("available", True) and r.get("active_leads", 0) < r.get("max_capacity", 10)
    }
    available_rep_ids = {r["rep_id"] for r in reps if r.get("available", True)}
    valid_ids = eligible_rep_ids if eligible_rep_ids else available_rep_ids
    assigned_rep_id = lead_data["assigned_rep"].get("rep_id")

    if used_local_fallback or assigned_rep_id not in valid_ids:
        if not lead_data["is_duplicate"]:
            lead_data["assigned_rep"] = assign_best_available_rep(
                LeadRecord(**lead_data), reps
            )
        else:
            _, assignment = _compute_best_rep_assignment(
                therapeutic_area=lead_data["therapeutic_area"],
                territory=lead_data["territory"],
                reps_list=reps,
            )
            lead_data["assigned_rep"] = assignment
    elif not lead_data["is_duplicate"]:
        for rep in reps:
            if rep["rep_id"] == assigned_rep_id:
                rep["active_leads"] = int(rep.get("active_leads", 0)) + 1
                break

    leads.insert(0, lead_data)

    return LeadRecord(**lead_data)


@app.post("/mock-process", response_model=LeadRecord)
def mock_process_lead():
    next_id = f"LD-{1001 + len(leads)}"
    mock_lead = LeadRecord(
        id=next_id,
        organization_name="KLE Prabhakar Kore Cancer Hospital",
        contact_person="Dr. Arvind Patil",
        role="Director of Clinical Oncology & Pharmacy",
        email="arvind.patil@klecancer-hubballi.org",
        phone="+91 98452 71090",
        organization_type="Hospital",
        territory="Hubballi",
        therapeutic_area="Oncology",
        product_interest="Immuno-Oncology Checkpoint Inhibitor & Cold-Chain Oncology Line",
        channel="Medical Conference",
        estimated_value_lakhs=42.0,
        consent_verified=True,
        is_duplicate=False,
        duplicate_note="",
        qualification_score=89,
        priority="High",
        score_breakdown=[
            ScoreFactor(factor="Tertiary Regional Cancer Centre", points=28),
            ScoreFactor(factor="High Estimated Deal Value (42L)", points=24),
            ScoreFactor(factor="Direct Formulary Decision-Maker", points=22),
            ScoreFactor(factor="Explicit Consent & Active Timeline", points=15),
        ],
        assigned_rep=AssignedRepInfo(
            rep_id="REP-06",
            rep_name="Vikram Deshpande",
            match_score=92,
            assignment_reason="Exact Hubballi territory and Oncology specialty alignment with active North Karnataka hospital network coverage.",
        ),
        status="Qualified",
        days_inactive=0,
        is_stalled=False,
        ai_summary="High-intent tertiary oncology hospital in Hubballi evaluating checkpoint inhibitor and supportive oncology lines for Q2 formulary inclusion.",
        next_best_action="Schedule clinical detailing session with Dr. Patil and share institutional patient-assistance program terms within 24 hours.",
        recommended_channel="In-Person Clinical Detailing",
        meeting_prep_brief="Emphasize Phase-III biomarker efficacy data, cold-chain reliability to Hubballi via GDP hub, and institutional vial-sharing cost efficiency.",
        email_draft="Dear Dr. Patil,\n\nIt was a pleasure connecting with your oncology pharmacy team regarding our Immuno-Oncology portfolio for KLE Prabhakar Kore Cancer Hospital. I have prepared our clinical dossier and cold-chain supply schedule for North Karnataka.\n\nWould Wednesday at 2:30 PM work for a brief clinical review?\n\nWarm regards,\nVikram Deshpande\nOncology Territory Manager – Hubballi",
    )

    lead_data = mock_lead.model_dump()
    eligible_rep_ids = {
        r["rep_id"]
        for r in reps
        if r.get("available", True) and r.get("active_leads", 0) < r.get("max_capacity", 10)
    }
    if lead_data["assigned_rep"]["rep_id"] in eligible_rep_ids:
        for rep in reps:
            if rep["rep_id"] == lead_data["assigned_rep"]["rep_id"]:
                rep["active_leads"] = int(rep.get("active_leads", 0)) + 1
                break
    else:
        lead_data["assigned_rep"] = assign_best_available_rep(
            LeadRecord(**lead_data), reps
        )

    leads.insert(0, lead_data)
    return LeadRecord(**lead_data)


def _reassign_leads_for_leave(
    leaving_rep_map: dict[str, str],
    include_unassigned_high: bool = False,
) -> list[dict]:
    available_rep_ids = {r["rep_id"] for r in reps if r.get("available", True)}
    affected_leads: list[dict] = []

    for lead in leads:
        if lead.get("status") == "Closed Won":
            continue
        assigned = lead.get("assigned_rep") or {}
        assigned_id = assigned.get("rep_id")
        if assigned_id in leaving_rep_map:
            affected_leads.append(lead)
        elif include_unassigned_high and lead.get("priority") == "High":
            if not assigned_id or assigned_id not in available_rep_ids:
                affected_leads.append(lead)

    priority_rank = {"High": 0, "Medium": 1, "Low": 2}
    affected_leads.sort(
        key=lambda item: (
            priority_rank.get(item.get("priority", "Low"), 2),
            -int(item.get("qualification_score", 0)),
        )
    )

    reassignments: list[dict] = []
    for lead in affected_leads:
        assigned = lead.get("assigned_rep") or {}
        prev_id = assigned.get("rep_id", "")
        prev_name = (
            leaving_rep_map.get(prev_id)
            or assigned.get("rep_name")
            or "Unassigned"
        )
        new_assignment = assign_best_available_rep(
            LeadRecord(**lead),
            reps,
            previous_rep_name=prev_name,
        )
        lead["assigned_rep"] = new_assignment
        reassignments.append(
            {
                "lead_id": lead["id"],
                "organization_name": lead["organization_name"],
                "priority": lead["priority"],
                "from_rep": prev_name,
                "to_rep": new_assignment["rep_name"],
                "reason": new_assignment["assignment_reason"],
            }
        )

    return reassignments


@app.post("/reps/{rep_id}/toggle-leave")
def toggle_rep_leave(rep_id: str):
    target_rep = next((r for r in reps if r["rep_id"] == rep_id), None)
    if target_rep is None:
        raise HTTPException(status_code=404, detail=f"Rep '{rep_id}' not found.")

    target_rep["available"] = not bool(target_rep.get("available", True))
    reassignments: list[dict] = []

    if not target_rep["available"]:
        if not any(r.get("available", True) for r in reps):
            target_rep["available"] = True
            raise HTTPException(
                status_code=409,
                detail="Cannot put the last available representative on leave.",
            )
        target_rep["leave_reason"] = "Emergency / Medical Leave"
        target_rep["active_leads"] = 0
        reassignments = _reassign_leads_for_leave(
            leaving_rep_map={target_rep["rep_id"]: target_rep["rep_name"]},
            include_unassigned_high=False,
        )
    else:
        target_rep["leave_reason"] = ""

    dashboard = get_dashboard()
    return {
        "status": "ok",
        "rep": target_rep,
        "reassignments": reassignments,
        "kpis": dashboard["kpis"],
        "reps": reps,
        "leads": leads,
    }


@app.post("/simulate-two-reps-leave")
def simulate_two_reps_leave():
    available_reps = [r for r in reps if r.get("available", True)]
    if len(available_reps) < 3:
        raise HTTPException(
            status_code=409,
            detail="At least 3 available reps are required to simulate 2 reps going on leave while maintaining coverage.",
        )

    high_priority_rep_ids = {
        (lead.get("assigned_rep") or {}).get("rep_id")
        for lead in leads
        if lead.get("priority") == "High" and lead.get("status") != "Closed Won"
    }
    reps_with_high = [
        r for r in available_reps if r["rep_id"] in high_priority_rep_ids
    ]
    other_active = [
        r for r in available_reps if r["rep_id"] not in high_priority_rep_ids
    ]
    selected_reps = (reps_with_high + other_active)[:2]

    leaving_rep_map: dict[str, str] = {}
    for rep in selected_reps:
        rep["available"] = False
        rep["leave_reason"] = "Emergency / Medical Leave"
        rep["active_leads"] = 0
        leaving_rep_map[rep["rep_id"]] = rep["rep_name"]

    reassignments = _reassign_leads_for_leave(
        leaving_rep_map=leaving_rep_map,
        include_unassigned_high=True,
    )
    dashboard = get_dashboard()
    return {
        "status": "ok",
        "reps_on_leave": selected_reps,
        "reassignments": reassignments,
        "kpis": dashboard["kpis"],
        "reps": reps,
        "leads": leads,
    }


@app.post("/ask-copilot")
def ask_copilot(payload: CopilotRequest):
    if not payload.question or not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    context_payload = {
        "reps": reps,
        "leads": leads,
    }
    prompt = f"""
You are PharmaLead AI Copilot, an intelligent revenue operations and compliance assistant for a pharmaceutical commercial team in Karnataka, India.

Answer the user's question concisely, accurately, and actionably using ONLY the live CRM data below. Cite specific lead IDs, organization names, rep names, territories, INR Lakhs values, stalled flags, and consent compliance status where relevant.

Live CRM Context:
{json.dumps(context_payload, indent=2)}

User Question:
{payload.question}
""".strip()

    try:
        response = _generate_with_fallback(contents=prompt)
        answer = (response.text or "").strip()
        if not answer:
            answer = _local_copilot_fallback(payload.question)
    except GeminiUnavailableError as exc:
        print(f"[Copilot Fallback] Using local CRM summary due to 503/429: {exc}")
        answer = _local_copilot_fallback(payload.question)
    except Exception as exc:
        traceback.print_exc()
        print(f"[Copilot Fallback] Using local CRM summary after error: {exc}")
        answer = _local_copilot_fallback(payload.question)

    return {"answer": answer}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
