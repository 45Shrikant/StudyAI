# 🎓 Study Buddy AI – RAG-Based Academic Assistant

Study-Buddy AI is an AI-powered academic assistant designed for universities and colleges. It enables faculty to upload study material and students to interact with it using a **Retrieval-Augmented Generation (RAG)** pipeline.

The system also includes advanced features like **OCR for handwritten notes, diagram understanding, email-based class invitations, and AI-generated video lectures**.

---

# 🚀 Features

## 👨‍🏫 Faculty Features

* Create and manage classes
* Upload study materials (PDFs, notes, handwritten docs)
* Invite students via email
* Track uploaded content

## 👨‍🎓 Student Features

* Join classes via email invitation
* Ask questions based on study materials
* Get AI-generated explanations
* Access lecture videos generated from content

## 🧠 AI Capabilities

* RAG-based question answering
* OCR for handwritten PDFs (Tesseract)
* Diagram & image understanding (captioning)
* Lecture generation (text → script → audio → video)

---

# 🏗️ System Architecture

```
Frontend (React)
        ↓
Backend (FastAPI)
        ↓
Database (SQLite)
        ↓
Processing Pipeline
   ├── Text Extraction
   ├── OCR (Handwritten)
   ├── Image Captioning
   ├── Chunking + Embedding
   └── Vector Retrieval (RAG)
        ↓
LLM (Ollama (Mistral))
```

---

# 🛠️ Tech Stack

## 🔹 Frontend

* React.js
* Axios
* Tailwind CSS

## 🔹 Backend

* FastAPI
* SQLAlchemy
* SQLite

## 🔹 AI / ML

* LangChain
* Ollama - Mistral
* FAISS

## 🔹 OCR & PDF Processing

* Tesseract OCR
* Poppler
* OpenCV
* pdf2image

## 🔹 Video Generation

* ElevenLabs (Text-to-Speech)
* MoviePy
* python-pptx

---

# ⚙️ Installation & Setup

## 1️⃣ Clone Repository

```bash
git clone https://github.com/YashGawandare/Pragyantra-ED_27-ET-2.git
cd Pragyantra-ED_27-ET-2
```

---

## 2️⃣ Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

---

## 3️⃣ Install OCR Dependencies

### 🔹 Tesseract

Download & install:
[https://github.com/UB-Mannheim/tesseract/wiki](https://github.com/UB-Mannheim/tesseract/wiki)

Set path in `.env`:

```
TESSERACT_PATH=C:\Program Files\Tesseract-OCR\tesseract.exe
```

---

### 🔹 Poppler

Download:
[https://github.com/oschwartz10612/poppler-windows/releases](https://github.com/oschwartz10612/poppler-windows/releases)

Set path:

```
POPPLER_PATH=C:\poppler\Library\bin
```

---

## 4️⃣ Environment Variables

Create `.env` file:

```
GEMINI_API_KEY=your_api_key

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

TESSERACT_PATH=...
POPPLER_PATH=...
```

---

## 5️⃣ Run Backend

```bash
uvicorn main:app --reload
```

---

## 6️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

# 📧 Email Invitation Flow

1. Faculty enters student email
2. Backend generates unique token
3. Email sent with join link
4. Student clicks link
5. Automatically joins class

---

# 🧠 RAG Pipeline

```
User Query
   ↓
Embedding Search
   ↓
Relevant Chunks Retrieved
   ↓
LLM Generates Answer
```

---

# 🎥 Lecture Generation Pipeline

```
Study Material
   ↓
LLM → Lecture Script
   ↓
TTS → Audio
   ↓
Slides Generation
   ↓
MoviePy → Video Lecture
```

---

# 📂 Project Structure

```
backend/
 ├── models/
 ├── routes/
 ├── services/
 ├── database.py
 └── main.py

frontend/
 ├── components/
 ├── pages/
 └── api.js
```

---

# 🔥 Future Improvements

* Multimodal RAG (image + text embeddings)
* AI avatars for lectures
* Real-time doubt solving chat
* Quiz & assessment generation
* Analytics dashboard for faculty

---

# 🤝 Contribution

Contributions are welcome!

1. Fork the repo
2. Create a new branch
3. Commit changes
4. Submit PR

---

# 📜 License

This project is licensed under the MIT License.

---

# 💡 Acknowledgements

* LangChain
* OpenAI / Gemini APIs
* Tesseract OCR
* ElevenLabs

---

# 🚀 Demo Idea 

* Upload handwritten notes
* Ask question → AI answers
* Click "Generate Lecture" → Video created
* Invite friend → joins class via email

---


