# ISO-GEN Overview
This project contains the Isometric Drawing Material Take-Off generator.
Build a web app where a user uploads one piping isometric drawing (PNG/JPG/PDF) and the system returns a structured Material Take-Off (MTO): a bill of materials listing every pipe, fitting, flange, valve, gasket and bolt set on the drawing, produced by an AI pipeline on the backend.

Evaluated on: full-stack engineering quality, AI pipeline design, domain correctness of the MTO, and communication (README/architecture clarity).

## Project Structure

- `backend/`: FastAPI backend for processing isometric drawings and extracting MTO.
- `frontend/`: Next.js (App Router) frontend for uploading and viewing results.

## Requirements

- Python 3.10+
- Node.js 20+

## Setup & Run Locally

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set your Gemini API key (optional, will use mock data if not set)
export GEMINI_API_KEY="your-api-key"##bash
$env:GEMINI_API_KEY="your-api-key"##powershell


# Run the server
uvicorn app.main:app --reload --port 8000
```
The backend will run on `http://localhost:8000`. It provides auto-generated docs at `http://localhost:8000/docs`.

### 2. Frontend (Next.js)
```bash
cd frontend
npm install

# Run the dev server
npm run dev
```
The frontend will run on `http://localhost:3000`. The API calls are proxy'd to the FastAPI server running on port 8000 via `next.config.js`.
## architecture diagram
┌────────────────────┐   multipart/form-data    ┌──────────────────────────────────┐
│                    │  POST /api/upload  ─────▶│                                  │
│   Next.js (TS)     │                          │        FastAPI Backend          │
│   Frontend          │◀── GET /api/mto/{id} ────│                                  │
│                    │                          │  routes/  →  services/  →  models│
│  - Upload page      │                          │                                  │
│    (drag/drop,      │                          │  pipeline/                      │
│     validation)     │                          │   1. preprocess (pdf→img,resize)│
│  - Results page     │                          │   2. extract  ───────────────┐  │
│    (preview + table │                          │      (vision LLM call)       │  │
│     + summary chips)│                          │   3. validate (Pydantic)     │  │
│  - CSV export        │                          │   4. serve MTO JSON          │  │
└────────────────────┘                          │                               │  │
                                                  │  in-memory / SQLite job store │  │
                                                  └───────────────────────────────┼──┘
                                                                                  │
                                                                    ┌─────────────▼─────────────┐
                                                                    │  Google AI Studio          │
                                                                    │  Gemini 2.5 Flash (vision) │
                                                                    │  structured JSON output    │
                                                                    └────────────────────────────┘

### API Design: Async Polling vs Synchronous
We chose an **asynchronous polling design** (`POST /api/mto/upload` -> returns `job_id`, then `GET /api/mto/{job_id}` for status). 
- **Trade-offs:** A synchronous approach (single POST) is simpler to implement but risks timing out the HTTP connection on large images or when the LLM API is under heavy load. The async approach provides a better UX (we can show a loading state without hanging the browser) and is more robust for production, though it requires slightly more complexity (job state management in the backend).

### AI pipeline — detailed design


Preprocess: if PDF, render page(s) to image (e.g. pdf2image/pymupdf); resize/normalize for the vision model.
Extract: call Gemini 2.5 Flash with the image + a domain-engineered prompt, using Gemini's structured output (response_schema/JSON mode) so you never hand-parse free text. Use this as the extraction prompt (refine as needed, but keep this logic):

"You are a piping engineering expert analyzing a piping isometric drawing to produce a Material Take-Off (MTO). Read the title block for drawing_meta (drawing_no, revision, line_number, nps, material_class, service). Identify every pipe run, fitting, flange, valve visible via their standard symbols (bowtie=valve, perpendicular tick=flange, direction change=elbow, branch=tee, trapezoid=reducer). For each item output item_no, category (PIPE/FITTING/FLANGE/VALVE/GASKET/BOLT/SUPPORT), description using standard vocabulary (ASME B16.9/B16.5/B16.11/B16.20; ASTM A106 Gr.B/A234 WPB/A105/A312 TP316L/A182 F316L as appropriate), size_nps, schedule_rating, material_spec, end_type (BW/SW/THD/FLGD), quantity, unit (M for pipe, EA for discrete, SET for bolts), length_m (pipe only), a confidence score 0-1, and remarks. Quantify pipe by total length in metres, everything else by count. If a flanged joint doesn't explicitly show a gasket/bolt count, derive one gasket + one bolt set per flanged joint. Return only JSON conforming exactly to the provided schema — no prose."




Post-process/validate: parse the model's JSON into Pydantic models; if any flanged joint lacks a paired gasket/bolt-set row, synthesize one; normalize units (inches for NPS, metres for length); compute summary totals (total pipe length, fitting/flange/valve/gasket/bolt-set counts, field welds).
Serve: return the validated MTO JSON (or the CSV, on the csv endpoint).


Hard requirements: GEMINI_API_KEY (and provider choice) come from env vars only, never hardcoded; .env.example in repo, no real keys committed; if the key is missing, the pipeline must return a clearly-labeled mock MTO instead of crashing; the extraction prompt and the JSON schema must live in the repo as reviewable files (e.g. backend/app/pipeline/prompt.py and backend/app/models/mto.py); README must honestly state where extraction will likely fail (dense drawings, hand-drawn isos, rotated/small text) and what you'd improve with more time.

### Frontend: Next.js App Router
We used Next.js with the App Router.
- **Why App Router?** It is the modern default for Next.js, allowing React Server Components natively (though we used client components for the polling states), and sets up a clear, intuitive file-system based routing (`app/page.tsx`, `app/results/[jobId]/page.tsx`).

## AI Accuracy Strategy

The pipeline uses `gemini-2.5-flash` with a strict JSON schema prompt to extract data.
- **Strengths:** Excellent at reading typed text, recognizing standard grid-based BOM layouts, and mapping standard abbreviations (e.g. SMLS, BW, WN) into structured categories.
- **Weaknesses:** It may struggle with dense, cluttered drawings where leaders/arrows intersect text, or with hand-drawn/rotated annotations.
- **Future Improvements:** 
  1. Add a dedicated OCR pass (like Tesseract) specifically for the Title Block to ensure exact character matching for line numbers.
  2. Implement a secondary bounding-box detection model to find the BOM table crop before passing it to the LLM, reducing hallucination risks from the rest of the drawing space.
### results
isometric-mto-generator (1)\Screenshot 2026-07-07 233254.png