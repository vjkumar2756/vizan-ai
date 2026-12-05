# VIZAN AI — Autonomous Multi-Agent Deep Research System

**VIZAN AI** is a full-stack, multi-agent AI research assistant built to turn hours of manual web research into a structured, fact-checked report in seconds. Give it any topic or question, and a coordinated team of specialized AI agents will search the live web, read actual source pages, synthesize an executive-grade report, and audit it for accuracy.

---

## Why VIZAN AI? (Benefits & What Makes It Stand Out)

Standard AI chatbots often rely on outdated training data, guess when they don't know, and give you a single unverified answer. **VIZAN AI solves this with a real multi-agent workflow:**

- **Saves Hours of Manual Research:** No more opening 15–20 browser tabs, skimming cluttered articles, and piecing notes together. One prompt handles searching, reading, summarizing, and formatting automatically.
- **Live, Real-World Information (Not Stale Memory):** The **Search Agent** queries the live web via Tavily, and the **Reader Agent** scrapes the actual webpage text (stripping out ads, navbars, scripts, and footers) so the report is grounded in real, current sources.
- **Built-in Fact-Checking with a Critic Agent:** Most AI tools stop after generating a draft. VIZAN AI includes an independent **Critic Agent** that reviews the finished report for factual reliability, missing information, structure, and readability—giving you transparent feedback alongside the report.
- **Consistent, Ready-to-Use Report Format:** Instead of a wall of unstructured text, every report is organized into 7 clear sections:
  `Introduction` → `Main Concepts` → `Important Findings` → `Recent Developments` → `Challenges` → `Future Outlook` → `Conclusion`.
- **High Speed & High Reliability:** Runs on **Groq** for ultra-fast LLM inference and includes automatic model fallbacks (`qwen/qwen3.8-27b` → `qwen/qwen3.6-27b` → `openai/gpt-oss-20b`), so a single model hiccup won't break your research run.
- **Flexible Usage:** Run it as a modern **Web Dashboard** (`server.py`) or directly inside your **Terminal** (`pipeline.py`)—and even if API keys aren't configured yet, the web server gracefully falls back to a simulated mode so you can explore the UI.

---

## Who Is It For? (Use Cases)

- **Students & Researchers:** Quickly gather structured background, recent developments, and key challenges on any academic or technical topic.
- **Developers & Engineers:** Research new frameworks, tools, benchmarks, or architecture patterns with live web citations.
- **Analysts, Founders & Decision Makers:** Get executive-style summaries on market trends, emerging technologies, or competitors in one place.
- **Writers & Content Creators:** Turn a rough topic into a well-organized, fact-checked research brief before drafting articles or videos.

---

## Deep Dive: How the 4-Agent Pipeline Works

When you submit a topic, VIZAN AI executes a sequential 4-stage pipeline where each stage passes verified context to the next:

```text
User Topic
   │
   ▼
1. Search Agent   ──▶ Calls Tavily `web_search` (top 5 live results + URLs + snippets)
   │
   ▼
2. Reader Agent   ──▶ Picks the most relevant URL & calls `scrape_url` (clean text up to 5,000 chars)
   │
   ▼
3. Writer Agent   ──▶ Combines Search Results + Scraped Page Content into a 7-section Markdown report
   │
   ▼
4. Critic Agent   ──▶ Audits the report on 5 criteria & outputs constructive review feedback
   │
   ▼
Final Report + Critic Review (displayed in UI or Terminal)
```

### What Each Agent Does Under the Hood
1. **Search Agent (`build_search_agent`):** Uses `web_search` to find recent, reliable sources and returns summarized findings with source URLs.
2. **Reader Agent (`build_reader_agent`):** Evaluates the search results, selects the most relevant URL, scrapes the page with `BeautifulSoup` (removing `script`, `style`, `nav`, `footer`, `header`, `aside`, `noscript`), and extracts only factual points without inventing details.
3. **Writer Agent (`writer_chain`):** Takes both the search snippets and the deep webpage content to write a detailed, professional report strictly based on the gathered research.
4. **Critic Agent (`critic_chain`):** Independently evaluates the Writer's report across **Accuracy & Reliability**, **Missing Information**, **Structure**, **Clarity**, and **Suggestions for Improvement**.

---

## Key Features

- **Multi-Agent Collaboration:** Distinct roles for searching, scraping, writing, and fact-checking.
- **Real-Time Web Research:** Powered by **Tavily Search** and **BeautifulSoup** HTML scraping.
- **Fast LLM Inference with Fallbacks:** Uses **Groq** (`qwen/qwen3.8-27b` with automatic fallbacks to `qwen/qwen3.6-27b` and `openai/gpt-oss-20b`).
- **Modern Web Dashboard:** Clean, responsive UI with Markdown report rendering (`marked.js`).
- **Two Ways to Run:** Use it as a **Web App** (FastAPI + Frontend) or directly in your **Terminal (CLI)**.
- **Graceful Fallback Mode:** If backend keys or modules aren't configured, `/api/chat` returns a simulated response so you can still preview the UI.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn |
| **AI & Agents** | LangChain, LangChain-Groq |
| **Web Search & Scraping** | Tavily (`tavily-python`), Requests, BeautifulSoup4 |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript, Marked.js, FontAwesome |
| **Deployment** | `Procfile` (Uvicorn) |

---

## Project Structure

```text
vizan-ai/
├── server.py           # FastAPI server, API routes & static frontend serving
├── pipeline.py         # 4-step research pipeline (also runnable via CLI)
├── agents.py           # Groq LLM setup, Search/Reader agents & Writer/Critic chains
├── tools.py            # Custom LangChain tools: web_search & scrape_url
├── index.html          # Frontend web interface
├── style.css           # Styling for the VIZAN AI dashboard
├── app.js              # Frontend logic & API integration
├── requirements.txt    # Python dependencies
├── Procfile            # Production start command for deployment
└── .env.example        # Template for required API keys
```

---

## Quick Start (Local Setup)

### 1. Clone the Repository
```bash
git clone https://github.com/vjkumar2756/vizan-ai.git
cd vizan-ai
```

### 2. Create & Activate a Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate        # On Linux / macOS
# venv\Scripts\activate         # On Windows
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Set Up Environment Variables
Copy `.env.example` to `.env` and add your API keys:
```bash
cp .env.example .env
```

Edit `.env`:
```env
TAVILY_API_KEY="your_tavily_api_key_here"
GROQ_API_KEY="your_groq_api_key_here"
```

> **Where to get keys?**
> - **Groq API Key:** [console.groq.com](https://console.groq.com/)
> - **Tavily API Key:** [app.tavily.com](https://app.tavily.com/)

### 5. Run the Application

**Option A: Run the Web App (Recommended)**
```bash
python server.py
```
Then open your browser and visit:
**[http://localhost:8000](http://localhost:8000)**

**Option B: Run in the Terminal (CLI Mode)**
```bash
python pipeline.py
```
Enter your research question when prompted, and watch each agent's output in real time.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Serves the VIZAN AI web dashboard (`index.html`) |
| `POST` | `/api/chat` | Runs the 4-step research pipeline for `{"topic": "..."}` |
| `GET` | `/api/status` | Returns system status and metrics |
| `GET` | `/api/agents` | Lists configured agents and their roles |
| `GET` | `/api/models` | Lists available model configurations |
| `GET` | `/api/tools` | Lists available research tools |
| `GET` | `/api/history` | Returns sample conversation history |

### Example `/api/chat` Request
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"topic": "Latest breakthroughs in solid-state batteries"}'
```

---

## Deployment

The repository includes a `Procfile` for platforms like Render, Railway, or Heroku:
```text
web: uvicorn server:app --host 0.0.0.0 --port $PORT
```
Make sure to add `GROQ_API_KEY` and `TAVILY_API_KEY` in your hosting provider's environment variables.
