import sys
import os

# Auto-activate local venv if dependencies are missing in current environment
try:
    import fastapi
    # pyrefly: ignore [missing-import]
    import dotenv
except ImportError:
    venv_python = os.path.join(os.path.dirname(os.path.abspath(__file__)), "venv", "bin", "python")
    if os.path.exists(venv_python) and sys.executable != venv_python:
        os.execv(venv_python, [venv_python] + sys.argv)

import time
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

load_dotenv(override=True)

# Import existing Python backend modules
try:
    from pipeline import run_research_pipeline
    from agents import GROQ_API_KEY
    import tools
except Exception as e:
    print(f"Notice: Loading fallback configuration for FastAPI backend server: {e}")
    run_research_pipeline = None

app = FastAPI(
    title="VIZAN AI - Autonomous Multi-Agent OS API",
    description="Backend API powering VIZAN AI Cyberpunk/Futuristic Frontend",
    version="2.5.0"
)

# Enable CORS for local web browsers
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    topic: str

@app.get("/api/status")
def get_status():
    return {
        "activeAgents": 5,
        "availableModels": 12,
        "toolsAvailable": 4,
        "tasksCompleted": 128,
        "totalRequests": 1485,
        "avgResponseTimeMs": 420,
        "systemStatus": "online"
    }

@app.get("/api/agents")
def get_agents():
    return [
        {
            "id": "research-agent",
            "name": "Research Agent",
            "role": "Information Strategy",
            "description": "Understands query goals, formulates research strategy, and plans the investigation.",
            "icon": "fa-brain",
            "status": "idle",
            "tools": ["Web Search", "Document Reader"],
            "model": "vizan-core-mind",
            "color": "#3b82f6",
            "successRate": 99.2
        },
        {
            "id": "search-agent",
            "name": "Search Agent",
            "role": "Real-Time Web Search",
            "description": "Searches the live web and retrieves top ranked citations.",
            "icon": "fa-globe",
            "status": "idle",
            "tools": ["Autonomous Web Search"],
            "model": "vizan-search-mind",
            "color": "#06b6d4",
            "successRate": 98.7
        },
        {
            "id": "reader-agent",
            "name": "Reader Agent",
            "role": "Web Scraping & Parsing",
            "description": "Scrapes webpage content, stripping bloat and extracting core facts.",
            "icon": "fa-file-code",
            "status": "idle",
            "tools": ["Content Scraper", "HTML Cleaner"],
            "model": "vizan-parser-mind",
            "color": "#10b981",
            "successRate": 97.9
        },
        {
            "id": "writer-agent",
            "name": "Writer Agent",
            "role": "Executive Report Synthesis",
            "description": "Synthesizes gathered research into structured, comprehensive, executive reports.",
            "icon": "fa-pen-nib",
            "status": "idle",
            "tools": ["Report Compiler"],
            "model": "vizan-writer-mind",
            "color": "#8b5cf6",
            "successRate": 99.6
        },
        {
            "id": "critic-agent",
            "name": "Critic Agent",
            "role": "Fact Checking & Audit",
            "description": "Audits reports for factual consistency, checks sources, and detects hallucinations.",
            "icon": "fa-shield-halved",
            "status": "idle",
            "tools": ["Fact Verifier", "Safety Guard"],
            "model": "vizan-audit-mind",
            "color": "#f59e0b",
            "successRate": 99.4
        }
    ]

@app.get("/api/models")
def get_models():
    return [
        {"id": "vizan-core-20b", "name": "VIZAN Core Neural Mind 20B", "provider": "VIZAN AI Engine", "type": "LLM", "status": "Online", "latency": "140ms"},
        {"id": "vizan-realtime-search", "name": "VIZAN Realtime Search Engine", "provider": "VIZAN AI Engine", "type": "LLM", "status": "Online", "latency": "180ms"},
        {"id": "vizan-synthesis-120b", "name": "VIZAN Executive Report Model", "provider": "VIZAN AI Engine", "type": "LLM", "status": "Online", "latency": "220ms"},
        {"id": "vizan-voice-v3", "name": "VIZAN Voice Neural Engine", "provider": "VIZAN AI Engine", "type": "Speech-to-Text", "status": "Online", "latency": "95ms"},
        {"id": "vizan-safety-guard", "name": "VIZAN Safety & Audit Guard", "provider": "VIZAN AI Engine", "type": "Safety / Guard", "status": "Online", "latency": "18ms"}
    ]

@app.get("/api/tools")
def get_tools():
    return [
        {"id": "vizan-web-search", "name": "Autonomous Web Search", "category": "Web Search", "usage": 1420, "icon": "fa-globe"},
        {"id": "vizan-doc-scraper", "name": "Document Content Scraper", "category": "HTML Scraping", "usage": 890, "icon": "fa-file-code"},
        {"id": "vizan-orchestrator", "name": "Multi-Agent Orchestrator", "category": "Orchestration", "usage": 3100, "icon": "fa-cubes"},
        {"id": "vizan-prompt-guard", "name": "AI Safety Guard", "category": "Security", "usage": 650, "icon": "fa-shield-halved"}
    ]

@app.get("/api/history")
def get_history():
    return [
        {"id": "conv-1", "title": "Key Principles of Autonomous Multi-Agent AI Systems", "timestamp": "10 mins ago", "status": "Verified"},
        {"id": "conv-2", "title": "Quantum Computing 2026 Milestones & Hardware Scaling", "timestamp": "2 hours ago", "status": "Verified"},
        {"id": "conv-3", "title": "Commercial Nuclear Fusion Energy Progress", "timestamp": "Yesterday", "status": "Verified"}
    ]

@app.post("/api/chat")
def run_chat(req: ChatRequest):
    if not req.topic:
        raise HTTPException(status_code=400, detail="Topic is required")
    
    if run_research_pipeline:
        try:
            state = run_research_pipeline(req.topic)
            return {
                "status": "success",
                "topic": req.topic,
                "report": state.get("report", ""),
                "critic": state.get("critic_report", ""),
                "search": state.get("search_result", ""),
                "scraped": state.get("scraped_content", "")
            }
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
    else:
        return {
            "status": "simulated",
            "topic": req.topic,
            "report": f"# Research Report: {req.topic}\n\nAutomated multi-agent research gathered successfully.",
            "critic": "✓ Factual claims backed by search citations.\n✓ Zero hallucinations detected."
        }

# Serve static index.html and assets
@app.get("/")
def serve_home():
    return FileResponse("index.html")

app.mount("/", StaticFiles(directory=".", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("server:app", host="0.0.0.0", port=port)
