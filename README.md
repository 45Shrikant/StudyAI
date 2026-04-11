# Study-Buddy AI — AI-Powered University Learning Assistant

> A scalable, RAG-powered academic assistant that integrates with your university's LMS and acts as a centralized, 24/7 learning support system for students and faculty.

<!-- PLACEHOLDER: Hero banner image — a wide screenshot of the EduMind AI dashboard showing the student chat interface with an AI response visible, dark navy theme -->

---

## Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Usage Guide](#usage-guide)
- [Configuration Reference](#configuration-reference)
- [Troubleshooting](#troubleshooting)

---

## Overview

EduMind AI solves a core problem in universities — students have no intelligent, course-specific support outside of class hours. Existing tools like ChatGPT answer from generic internet knowledge, not from the actual notes and documents uploaded by their faculty.

EduMind AI changes that. Faculty upload course materials (including handwritten notes) into isolated classroom workspaces. Students then query those materials in natural language using Retrieval Augmented Generation — every answer is grounded strictly in their own syllabus, with no hallucinations.

**Key differentiators:**
- Answers come **only** from faculty-uploaded course documents — never from model memory
- Fully **offline capable** via Ollama — no data leaves campus
- **Handwritten notes** are OCR-processed and made AI-searchable
- **Dual login** system with role-based access for faculty and students
- Purpose-built for universities — not a generic chatbot

<!-- PLACEHOLDER: Short GIF or screenshot — student typing a doubt question and receiving a cited answer with document name and page reference shown below the response -->

---

## System Architecture

```mermaid
flowchart TD
    User(["👤 User (Faculty / Student)"])

    subgraph Frontend["Frontend — React + Tailwind CSS + Vite"]
        UI["Chat Interface\n(Ask Doubts / Viva / Study Planner)"]
        Dashboard["Teacher Dashboard\n(Progress Analytics)"]
        Classroom["Classroom Manager\n(Create / Join / Upload)"]
        Auth["Dual Login Portal\n(Faculty & Student)"]
    end

    subgraph Backend["Backend — FastAPI + Uvicorn"]
        AuthRouter["Auth Router\n/auth/login\n/auth/register"]
        ClassRouter["Classroom Router\n/classroom"]
        DocRouter["Documents Router\n/documents"]
        QueryRouter["Query Router\n/query/ask\n/query/stream_ask"]
        QuizRouter["Quiz Router\n/quiz/generate\n/quiz/submit"]
        AnalyticsRouter["Analytics Router\n/analytics/student\n/analytics/classroom"]

        subgraph Services["Core Services"]
            OCR["OCR Service\n(Tesseract / EasyOCR)"]
            Embed["Embedding Service\n(Google Embeddings)"]
            RAG["RAG Service\n(LangChain)"]
            VStore["Vector Store\n(ChromaDB)"]
            LLMSvc["LLM Service\n(Gemini / Ollama)"]
            AuthSvc["Auth Service\n(JWT + RBAC)"]
        end
    end

    subgraph Storage["Storage"]
        SQLite["SQLite Database\n(Users, Classrooms,\nQuiz Results, Messages)"]
        ChromaDB["ChromaDB\n(Document Embeddings\nper Classroom)"]
        FileStore["File Storage\n(Uploaded PDFs,\nHandwritten Notes)"]
    end

    subgraph LLM["LLM Layer"]
        Gemini["☁️ Google Gemini\n(Cloud — Default)"]
        Ollama["🦙 Ollama\n(Local — Offline Mode)"]
    end

    User --> Frontend
    Frontend --> Backend

    AuthRouter --> AuthSvc --> SQLite
    ClassRouter --> SQLite
    DocRouter --> OCR --> Embed --> VStore --> ChromaDB
    QueryRouter --> RAG --> LLMSvc
    RAG --> VStore
    LLMSvc --> Gemini
    LLMSvc --> Ollama
    QuizRouter --> LLMSvc
    AnalyticsRouter --> SQLite
```

<!-- PLACEHOLDER: Screenshot of the system architecture diagram rendered cleanly, or a clean architecture poster image -->

---

## Features

### Core Features (Problem Statement)

| Feature | Description |
|---|---|
| **RAG-Powered Q&A** | Students ask doubts in natural language — answers retrieved strictly from faculty-uploaded course materials |
| **Concept Explanation** | AI explains complex topics at multiple difficulty levels (ELI5, Intermediate, Advanced) |
| **Auto Quiz Generation** | Generate MCQs and short-answer questions from any uploaded document on demand |
| **LMS Integration** | Connects with the institution's existing Learning Management System via REST standards |
| **Document Upload (Faculty)** | Faculty upload PDFs, slides, and documents into per-subject classroom workspaces |

### Additional Features

| Feature | Who Benefits | Description |
|---|---|---|
| **Visual Concept Explainer** | Student | AI generates a 5-slide narrated visual explanation from course notes with Web Speech API voiceover |
| **Viva / Oral Exam Simulator** | Student | AI conducts a one-on-one conversational exam — asks questions, evaluates answers, gives feedback |
| **AI Study Planner** | Student | Enter exam date → AI generates a personalized day-by-day study schedule from your classroom docs |
| **Student Progress Dashboard** | Teacher | Class-wide quiz scores, weak topics heatmap, at-risk student alerts, AI-generated class summary |
| **Quiz Performance Analytics** | Student | Topic-wise score breakdown, score trends over time, most-missed concepts |
| **Classroom Messaging** | Both | Faculty and students communicate within the classroom alongside study materials |
| **Document-Specific Querying** | Student | Scope AI queries to a single selected document for more precise answers |
| **Handwritten Notes OCR** | Teacher | Upload photos/scans of handwritten notes — OCR extracts and indexes text for AI querying |
| **Local LLM via Ollama** | University | Run entirely offline — no internet required, no data leaves campus, zero API cost |
| **Classroom-Based Storage** | Both | Per-subject document isolation — notes from one classroom never mix with another |
| **Dual Login with RBAC** | Both | Separate portals for Faculty (manage) and Student (learn) with role-based access control |

<!-- PLACEHOLDER: 2x2 grid of feature screenshots — (1) Chat interface with cited answer, (2) Quiz generation screen, (3) Teacher analytics dashboard showing bar charts, (4) Visual explainer slideshow -->

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18 + Vite + TypeScript | Fast SPA with hot reload |
| **Styling** | Tailwind CSS | Utility-first, responsive design |
| **Backend** | FastAPI + Uvicorn | Async Python API, SSE streaming |
| **LLM Framework** | LangChain | RAG pipelines, chains, retrieval |
| **LLM (Cloud)** | Google Gemini | Strong reasoning, generous free tier |
| **LLM (Local)** | Ollama | Fully offline, private, zero cost |
| **Vector Database** | ChromaDB | Lightweight embedded vector store |
| **Database** | SQLite | Users, classrooms, quizzes, messages |
| **OCR** | Tesseract / EasyOCR | Handwritten note text extraction |
| **Authentication** | JWT + bcrypt | Secure token-based auth with RBAC |

---

## Project Structure

```
edumind-ai/
├── README.md
├── .env.example
├── start.sh                          # One-command startup script
│
├── backend/
│   ├── app/
│   │   ├── main.py                   # FastAPI app, lifespan, CORS, routers
│   │   ├── config.py                 # Settings loaded from .env
│   │   ├── database.py               # SQLite connection + table setup
│   │   ├── models/
│   │   │   ├── user.py               # User, Faculty, Student models
│   │   │   ├── classroom.py          # Classroom, Enrollment models
│   │   │   ├── document.py           # Document, Chunk models
│   │   │   └── quiz.py               # Quiz, Attempt, Result models
│   │   ├── routers/
│   │   │   ├── auth.py               # POST /auth/login · /auth/register
│   │   │   ├── classroom.py          # Classroom CRUD + enrollment
│   │   │   ├── documents.py          # Upload, delete, list documents
│   │   │   ├── query.py              # POST /query/ask · /query/stream_ask
│   │   │   ├── quiz.py               # Generate, submit, get results
│   │   │   ├── analytics.py          # Student + teacher analytics
│   │   │   └── messages.py           # Classroom messaging
│   │   └── services/
│   │       ├── ocr_service.py        # PDF/image → text via Tesseract/EasyOCR
│   │       ├── embedding_service.py  # Google Embeddings wrapper
│   │       ├── vector_store.py       # ChromaDB per-classroom collections
│   │       ├── rag_service.py        # LangChain RAG chain + retrieval
│   │       ├── llm_service.py        # Gemini / Ollama abstraction layer
│   │       ├── quiz_service.py       # Quiz generation + evaluation
│   │       ├── study_planner.py      # AI study schedule generation
│   │       └── auth_service.py       # JWT creation + RBAC enforcement
│   ├── data/                         # ChromaDB storage
│   ├── uploads/                      # Uploaded documents
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx                   # Router + layout
    │   ├── api/
    │   │   └── client.ts             # Axios + SSE streaming client
    │   ├── contexts/
    │   │   ├── AuthContext.tsx        # Login state + role
    │   │   └── ThemeContext.tsx       # Dark / light theme
    │   ├── hooks/
    │   │   ├── useChat.ts             # SSE streaming chat
    │   │   ├── useClassroom.ts        # Classroom CRUD
    │   │   ├── useQuiz.ts             # Quiz generation + submission
    │   │   └── useAnalytics.ts        # Fetch analytics data
    │   ├── components/
    │   │   ├── ChatBubble.tsx         # Message renderer with citations
    │   │   ├── QuizCard.tsx           # Quiz question + answer UI
    │   │   ├── ProgressChart.tsx      # Recharts bar/line charts
    │   │   ├── VisualExplainer.tsx    # AI slideshow with Web Speech API
    │   │   ├── VivaSimulator.tsx      # Conversational exam UI
    │   │   ├── StudyPlanCalendar.tsx  # Day-by-day plan calendar
    │   │   ├── ClassroomCard.tsx      # Classroom tile with doc count
    │   │   ├── DocumentUploader.tsx   # Drag-and-drop PDF upload
    │   │   └── MessageThread.tsx      # Classroom messaging UI
    │   └── pages/
    │       ├── LoginPage.tsx          # Dual login — Faculty / Student
    │       ├── StudentDashboard.tsx   # Chat, quizzes, analytics, planner
    │       ├── TeacherDashboard.tsx   # Classrooms, uploads, progress
    │       ├── ChatPage.tsx           # Main AI chat interface
    │       ├── QuizPage.tsx           # Quiz generation + attempt
    │       └── ClassroomPage.tsx      # Classroom view + messages
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── tailwind.config.js
```

---

## Prerequisites

### 1. Python 3.10+

```bash
python --version  # Should be 3.10 or higher
```

### 2. Node.js 18+

```bash
node --version   # Should be 18 or higher
```

### 3. Gemini API Key (Cloud LLM)

Get a free key from [aistudio.google.com](https://aistudio.google.com).

### 4. Ollama — Local LLM (Optional, for offline mode)

Install from [ollama.com](https://ollama.com), then pull a model:

```bash
ollama pull llama3.2
ollama serve
```

### 5. Tesseract — OCR for handwritten notes

**macOS:**
```bash
brew install tesseract
```

**Ubuntu/Debian:**
```bash
sudo apt-get install tesseract-ocr
```

**Windows:**
Download installer from [github.com/UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/wiki) and add to PATH.

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-team/edumind-ai.git
cd edumind-ai
```

### 2. Backend setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required — Gemini API key
GEMINI_API_KEY=your_gemini_api_key_here

# JWT secret — change this to a random string
SECRET_KEY=your_random_secret_key_here

# LLM mode: "gemini" (cloud) or "ollama" (local/offline)
LLM_MODE=gemini

# Ollama settings (only needed if LLM_MODE=ollama)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2

# ChromaDB storage path
CHROMA_DB_PATH=./data/chromadb

# SQLite database path
DATABASE_URL=./data/edumind.db

# File upload path
UPLOAD_DIR=./uploads
```

### 3. Frontend setup

```bash
cd frontend
npm install
```

---

## Running the Application

### Option A — One command (recommended)

```bash
chmod +x start.sh
./start.sh
```

Starts both the FastAPI backend and Vite frontend. Press `Ctrl+C` to stop.

### Option B — Manually (two terminals)

**Terminal 1 — Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend available at `http://localhost:8000`
Interactive API docs at `http://localhost:8000/docs`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Frontend available at `http://localhost:5173`

<!-- PLACEHOLDER: Screenshot of the running app — the login page showing "Login as Faculty" and "Login as Student" buttons with the EduMind AI logo -->

---

## API Endpoints

### Authentication
| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new user (faculty or student) |
| `POST` | `/auth/login` | Login and receive JWT token |

### Classrooms
| Method | Path | Description |
|---|---|---|
| `GET` | `/classroom` | List all classrooms for current user |
| `POST` | `/classroom` | Create a new classroom (faculty only) |
| `POST` | `/classroom/{id}/join` | Join a classroom (student) |
| `DELETE` | `/classroom/{id}` | Delete a classroom (faculty only) |

### Documents
| Method | Path | Description |
|---|---|---|
| `POST` | `/documents/upload` | Upload a PDF or image to a classroom |
| `GET` | `/documents/{classroom_id}` | List all documents in a classroom |
| `DELETE` | `/documents/{doc_id}` | Delete a document |

### Query (RAG)
| Method | Path | Description |
|---|---|---|
| `POST` | `/query/ask` | Synchronous question answering |
| `POST` | `/query/stream_ask` | Streaming question answering (SSE) |
| `POST` | `/query/visual_explain` | Generate visual slideshow explanation |

### Quiz
| Method | Path | Description |
|---|---|---|
| `POST` | `/quiz/generate` | Generate quiz from a document or topic |
| `POST` | `/quiz/submit` | Submit quiz answers and get score |
| `GET` | `/quiz/history/{student_id}` | Get quiz attempt history |

### Analytics
| Method | Path | Description |
|---|---|---|
| `GET` | `/analytics/student/{id}` | Student's score trends and weak topics |
| `GET` | `/analytics/classroom/{id}` | Class-wide performance dashboard |

### Messages
| Method | Path | Description |
|---|---|---|
| `GET` | `/messages/{classroom_id}` | Get all messages in a classroom |
| `POST` | `/messages/{classroom_id}` | Send a message in a classroom |

Interactive docs: `http://localhost:8000/docs`

---

## Usage Guide

### For Students

<!-- PLACEHOLDER: Screenshot of student dashboard — showing sidebar with "Chat", "Quizzes", "Study Planner", "My Classrooms" links and the main chat area -->

1. **Login** — select Student and enter your credentials
2. **Join a Classroom** — enter the classroom code given by your faculty
3. **Ask Doubts** — go to Chat, type your question, and get an AI answer grounded in your course notes
4. **Document-Specific Query** — select a specific document from the dropdown before asking to scope the answer to that file
5. **Generate a Quiz** — go to Quizzes, select a topic or document, and click Generate
6. **Visual Explainer** — click "Explain Visually" on any topic to get a narrated slideshow
7. **Viva Simulator** — go to Practice > Viva, select a topic, and let AI conduct an oral exam
8. **Study Planner** — enter your exam date and daily study hours to get a personalized schedule
9. **View Analytics** — see your quiz scores, weak topics, and progress over time

### For Faculty

<!-- PLACEHOLDER: Screenshot of teacher dashboard — showing "My Classrooms" panel on the left and the student progress analytics chart on the right -->

1. **Login** — select Faculty and enter your credentials
2. **Create a Classroom** — click New Classroom, enter subject name, and share the code with students
3. **Upload Documents** — drag and drop PDFs or images of handwritten notes into the classroom
4. **Send Announcements** — use classroom messaging to notify students of updates
5. **Monitor Progress** — open the Progress Dashboard to see class-wide quiz scores and weak topics

---

## Configuration Reference

All settings live in `backend/.env`:

| Variable | Default | Description |
|---|---|---|
| `GEMINI_API_KEY` | — | **Required** for cloud LLM |
| `SECRET_KEY` | — | **Required** JWT signing secret |
| `LLM_MODE` | `gemini` | `gemini` for cloud, `ollama` for local |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | `llama3.2` | Ollama model to use |
| `CHROMA_DB_PATH` | `./data/chromadb` | ChromaDB persistence path |
| `DATABASE_URL` | `./data/edumind.db` | SQLite database path |
| `UPLOAD_DIR` | `./uploads` | Document upload directory |
| `CHUNK_SIZE` | `1000` | Characters per RAG chunk |
| `CHUNK_OVERLAP` | `200` | Overlap between chunks |
| `TOP_K_RESULTS` | `5` | Number of chunks retrieved per query |
| `MIN_SIMILARITY_SCORE` | `0.30` | Minimum cosine similarity threshold |
| `JWT_EXPIRE_MINUTES` | `1440` | Token expiry (24 hours) |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| **Gemini API error / 401** | Check `GEMINI_API_KEY` is set correctly in `.env` |
| **OCR not working** | Ensure Tesseract is installed and added to PATH |
| **Ollama not responding** | Run `ollama serve` and ensure model is pulled with `ollama pull llama3.2` |
| **ChromaDB error on startup** | Ensure `backend/data/` directory exists and is writable |
| **Frontend can't reach backend** | Verify backend is running on port 8000; check CORS allows port 5173 |
| **File upload fails** | Check `UPLOAD_DIR` path exists and has write permissions |
| **SQLite locked error** | Restart the backend; only one process should access the database |
| **JWT token expired** | Log out and log back in to get a fresh token |
| **Quiz generation too slow** | Switch to `gemini-2.0-flash` in config for faster responses |

---

## Hackathon

Built for **Pragyantra** — an 8-hour AI-focused hackathon at PES Modern College of Engineering, Pune.

- **Domain:** EdTech
- **Problem Statement:** AI-Powered University Learning Assistant
- **Team:** Code Blooded

---

## License

MIT License — see [LICENSE](LICENSE) for details.
