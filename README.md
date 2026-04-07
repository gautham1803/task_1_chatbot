# 🧠 Next-Gen Local RAG Document Chatbot

An ultra-premium, full-stack Retrieval-Augmented Generation (RAG) chatbot designed to instantaneously ingest, map, and chat with massive PDF documents locally.

Built entirely out of a modern Glassmorphism UI, this application features heavily-optimized CPU vector processing logic natively intercepting large PDFs, and a dual-LLM orchestration layer that ensures 100% uptime through automatic model switching.

## ✨ Key Features

- **Blazing Fast Ingestion Pipeline:** Uses `PyMuPDF` with local `HuggingFaceEmbeddings` (all-MiniLM-L6-v2) utilizing massive batch processing arrays (`batch_size=128`) to generate physical CPU vectors incredibly fast.
- **Instantaneous File Caching:** Advanced disk-backed caching computes an MD5 hash of uploaded PDFs. Subsequent uploads of identical documents bypass the embedding models entirely and unpack directly from the disk in **<0.5 seconds**. 
- **Dual-Model Smart Routing:** 
  - **Primary Engine:** [Groq LLaMA 3.3 70B] for unmatched, real-time lightning text generation speeds.
  - **Failover Engine:** [Google Gemini 2.0 Flash] which the backend natively falls back onto automatically mid-query in the event of API rate starvation or traffic bottlenecks.
- **Premium Glassmorphism Interface:** Responsive React UI sporting vibrant real-time gradients, active model monitoring, and seamless drag-and-drop document handling.
- **Source Snippet Citations:** Context-aware LLM answers are packaged tightly alongside exact page-number source references seamlessly retrieved from your FAISS vector database.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React + Vite
- **Styling:** Vanilla CSS (Glassmorphism & Advanced Hover Dynamics)
- **Networking:** Axios
- **Markdown:** React-Markdown

### Backend
- **Framework:** FastAPI / Uvicorn
- **AI / LLM Orchestrator:** LangChain (`langchain_google_genai`, `langchain_groq`, `langchain_huggingface`)
- **Vector Database:** FAISS-CPU (Local Persistence)
- **PDF Parser:** PyMuPDF (`fitz`)

---

## 🚀 Getting Started

Ensure you have **Python 3.13+** and **Node.js** installed locally.

### 1. Environment Variables
In the `backend/` directory, create your `.env` file and securely add your API keys:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here

PRIMARY_MODEL=groq
FALLBACK_MODEL=gemini

CHUNK_SIZE=1000
CHUNK_OVERLAP=200
```

### 2. Backend Setup
Execute the following commands from root to mount the Python FastAPI server locally:

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000
```

### 3. Frontend Setup
Open a new terminal window to spin up your graphical interface utilizing Vite:

```bash
cd frontend
npm install
npm run dev
```

Navigate to **`http://localhost:5173/`** safely in your preferred browser and begin chatting seamlessly!

---

## 💡 Usage Notes

- **Initial Uploads:** First-time processing of massive PDFs (e.g. 250+ Pages) requires ~40-60 seconds as the backend parallel-processes matrix multiplication over your local CPU threads. 
- **Cold Booting:** The `sentence-transformers` PyTorch ML abstraction takes roughly ~20 seconds to establish local model distribution upon Uvicorn startup. Allow your Terminal interface to read `Application startup complete` before querying the app interface!
