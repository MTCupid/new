# SevaSaathi AI (सेवासाथी AI / சேவைசாதி AI)

SevaSaathi AI is a GenAI-powered civic platform designed to simplify complex government processes into plain, conversational language for citizens. It acts as a warm, trustworthy companion that bridges the gap between digital literacy and public services in India.

## 🚀 Key Features

1. **AI Chat Assistant (`/chat`)**: A conversational guide supporting English, Hindi, and Tamil, with voice dictation (STT) and read-aloud (TTS). It returns suggested action chips (e.g. view checklist, draft complaint) directly beneath AI text bubbles.
2. **Government Service Finder (`/services`)**: Semantic/fuzzy search for 15+ mock government services (Aadhaar, Ration Card, Birth Certificate, Driving License, Utilities, etc.) categorized by feature area.
3. **Document Requirement Checklist (`/services/:id/documents`)**: Interactive progress bars and checkboxes showing document requirements, where to get them, and accepted formats.
4. **AI Complaint Generator (`/complaints/new`)**: Auto-extracts category, location, and severity from free-text complaints to generate a clean, formal PWD/Municipal draft that citizens can edit before submitting.
5. **Complaint Tracking (`/complaints`)**: Visual vertical timeline showing status updates (Submitted ➔ Acknowledged ➔ In Progress ➔ Resolved), timeline notes, and a simulated progression control panel for demo judges.
6. **Scheme Recommendation Engine (`/schemes`)**: Questionnaire mapping age, income, and occupation to 10 welfare schemes (PM Kisan, Ayushman Bharat, Atal Pension Yojana, etc.) returning custom match percentages and AI reasoning notes.
7. **Accessibility Options (`/settings`)**: User controls for small/medium/large font sizes, high contrast themes, reduced motion, dark mode, and local data downloads.

---

## 🛠️ Technology Stack

- **Frontend**: React (TypeScript), Vite, React Router, Lucide Icons, React i18next (Multilingual translations)
- **Backend**: FastAPI (Python), SQLite (Lightweight SQL storage), Google Generative AI SDK (Gemini API fallback)
- **Styles**: Custom CSS Variables (Design system with civic deep green and saffron colors, full responsive breakpoints, and animations)

---

## 💻 How to Run Locally

### 1. Prerequisite: Node.js & Python
Ensure you have Node.js (v18+) and Python (v3.9+) installed.

### 2. Run the React Frontend
No configuration is needed to run the frontend! It contains a **zero-dependency client-side API layer** that emulates all backend SQL actions and AI responses directly inside the browser using `localStorage`.

```bash
cd sevasaathi-ai/frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run the FastAPI Backend (Optional)
If you want to run the real API server with SQLite integration and live LLM calls:

```bash
# In a new terminal:
cd sevasaathi-ai/backend
pip install -r requirements.txt

# Option: Configure Gemini API Key in .env (if absent, backend runs in offline mock mode)
# echo GEMINI_API_KEY=your_api_key_here > .env

# Populate and seed SQLite database
python -m app.db.seed

# Run the API server
uvicorn app.main:app --reload --port 8000
```
The React frontend will automatically detect the running server at `http://localhost:8000` and switch from client-side mock to backend server querying.

---

## 🧠 Real AI vs Mock Strategy

For hackathon durability, the app uses a dual-layer strategy:
1. **With API Key**: If `GEMINI_API_KEY` is present, the app calls `gemini-1.5-flash` with a strict JSON format schema to extract intents, draft complaints, and provide conversational responses natively in English, Hindi, or Tamil.
2. **Offline Fallback (Mock Mode)**: If no key is set or the server is offline, a deterministic pattern matcher intercepts inquiries:
   - "Aadhaar" ➔ Aadhaar details & documents action chip.
   - "Ration" ➔ Food & Supplies details action chip.
   - "Pothole" / "Trash" / "Streetlight" ➔ Triggers the municipal complaint generator.
   - "Scheme" / "Welfare" ➔ Prompts user to start the Scheme Eligibility Quiz.
   This guarantees that the prototype works immediately without configuring API credentials.
