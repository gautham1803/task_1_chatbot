from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import upload, chat, model

app = FastAPI(
    title="RAG Document Chatbot API",
    description="A chatbot that answers questions based on uploaded documents using RAG",
    version="1.0.0",
)

# CORS middleware — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(upload.router)
app.include_router(chat.router)
app.include_router(model.router)


@app.get("/")
async def root():
    return {"message": "RAG Document Chatbot API is running", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
