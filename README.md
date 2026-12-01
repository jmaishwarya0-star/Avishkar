# PharmaLead AI

AI-powered B2B lead qualification, intelligent territory assignment, compliance gating, and opportunity acceleration workspace for Life Sciences & Pharmaceutical commercial teams across Karnataka, India.

---

## 1. Problem
Pharmaceutical and MedTech commercial teams receive inbound institutional inquiries across disconnected channels (medical conferences, web portals, WhatsApp Business, distributor emails, and scanned business cards). Manual triage causes:
- **Slow lead routing** and missed institutional formulary windows.
- **Duplicate outreach** to hospitals or clinics already tracked in the CRM.
- **Regulatory risk** when promotional emails are sent without verified DPDP Act / UCPMP consent.
- **Coverage gaps** when field representatives go on unplanned leave without immediate reassignment of high-priority accounts.

---

## 2. Solution
**PharmaLead AI** unifies omnichannel lead intake, explainable scoring, compliance enforcement, and live rep capacity management in a single command workspace:
- **Multimodal Lead Intake (`POST /process-lead`):** Extracts structured HCP, organization, territory, therapeutic area, and deal value (INR Lakhs) from raw text, PDFs, or business card images.
- **Explainable Scoring & Deduplication:** Generates a 0–100 `qualification_score` backed by point-by-point `score_breakdown` factors and fuzzy organization/contact duplicate detection.
- **Compliance Guardrails:** Automatically locks promotional outreach drafts when `consent_verified` is `false` (DPDP / UCPMP hold).
- **Dynamic Territory Assignment & Leave Rerouting (`POST /reps/{rep_id}/toggle-leave`, `POST /simulate-two-reps-leave`):** Routes leads to available reps based on therapeutic specialty, territory match, and live capacity (`active_leads / max_capacity`), with a high-priority reassignment audit trail.
- **Opportunity Intelligence & Copilot (`POST /ask-copilot`):** Slide-over intelligence drawer with score breakdown, meeting prep briefs, consent-gated email drafts, and live CRM Q&A.

---

## 3. Tech Stack
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Backend:** Python, FastAPI, Uvicorn, Pydantic v2, `python-multipart`, `python-dotenv`
- **AI / Scoring:** Google GenAI Python SDK (`google-genai`), custom fuzzy deduplication & calibration module (`backend/ai_scoring.py`)

---

## 4. Datasets
- **Seeded In-Memory CRM Dataset (`backend/main.py` & `frontend/src/mockData.ts`):**
  - **6 Karnataka Field Representatives (`REP-01` – `REP-06`):** Covering Bengaluru, Shivamogga, Mangaluru, Mysuru, and Hubballi across Oncology, Cardiology, Diagnostics, and Vaccines.
  - **8 Pre-Seeded B2B Institutional Leads (`LD-1001` – `LD-1008`):** Spanning Tertiary Hospitals, Diagnostic Labs, Clinics, and Distributors, including active high-value accounts, stalled deals (>14 days inactive), and a consent-hold compliance test case.
- **Sample Intake Test Fixtures (`backend/data/`):**
  - `1_hot_oncology_lead.txt` — High-intent hospital oncology diagnostic kit inquiry.
  - `2_duplicate_lead_test.txt` — Duplicate organization detection scenario.
  - `3_compliance_block_test.txt` — Missing marketing consent compliance-lock scenario.
  - `4_sample_business_card.png` — Sample business card image for multimodal OCR intake testing.

---

## 5. AI Tools Used
- **Google Gemini API (`google-genai`):** Powers structured JSON lead extraction (`LeadRecord` schema), multimodal document/image parsing, outreach draft generation, and the live CRM Copilot (`POST /ask-copilot`) with automatic transient-error fallback across `gemini-3.8-flash`, `gemini-3.8-flash-lite`, and `gemini-2.5-flash-lite` (plus a deterministic local parser/Copilot fallback if offline or rate-limited).
- **Deterministic AI Guardrails (`backend/ai_scoring.py`):** Token-order-tolerant fuzzy duplicate detection (`check_fuzzy_duplicate`) and score/priority/stalled calibration (`validate_and_calibrate_score`).

---

## 6. Setup Instructions

### Prerequisites
- **Python 3.10+**
- **Node.js 20+** and **npm**
- A Google Gemini API key (`GEMINI_API_KEY`) for live LLM extraction and Copilot (optional — local fallback engines run automatically if omitted or offline)

### 1. Backend Setup (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in the project root (`Avishkar/.env`) or `backend/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the API server:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
The backend exposes `GET /health`, `GET /dashboard`, `POST /process-lead`, `POST /reps/{rep_id}/toggle-leave`, `POST /simulate-two-reps-leave`, and `POST /ask-copilot`.

### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open the printed Vite URL (typically `http://localhost:5173`). Click the **Live / Offline** pill in the top-right header to configure or sync the FastAPI endpoint URL (defaults to `http://localhost:8000`) or toggle **Demo Fallback**.

### Production Build Check
```bash
cd frontend
npm run build
npm run lint
```
