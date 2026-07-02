# LinkedIn Outreach AI

An end-to-end automated system that scrapes LinkedIn profiles and generates highly personalized outreach messages using an LLM. 

This project consists of three main components:
1. **Python FastAPI Backend**: Performs the search and scrapes the LinkedIn public profiles.
2. **n8n Workflow**: Orchestrates the logic, sending the scraped data to OpenRouter (LLM) to generate personalized messages.
3. **React Frontend**: A modern chat interface built with Vite and Tailwind CSS.

## Prerequisites
- [Python 3.10+](https://www.python.org/downloads/)
- [uv](https://github.com/astral-sh/uv) (Extremely fast Python package installer)
- [Node.js & npm](https://nodejs.org/)
- An active n8n instance with the `leadscraper.json` workflow imported and active.

---

## How to Run the Project

### 1. Start the Python Backend (Scraper)
Open your terminal in the root directory of this project (`lead_scraper`) and run:
```bash
uv run .\main.py
```
*This will install any missing Python dependencies and start the FastAPI server on `http://127.0.0.1:8000`. Keep this terminal running in the background.*

### 2. Configure n8n Workflow
1. Open n8n and import the `lead-scraper.json` workflow file.
2. Make sure the HTTP Request node that calls the scraper is pointing to `http://127.0.0.1:8000/scrape`.
3. Set your workflow to **Active**.
4. Double-click the first Webhook node and copy the **Production URL**.
5. If the URL has changed, open `frontend/src/App.tsx`, find the `webhookUrl` variable (around line 40), and update it with your new URL.

### 3. Start the React Frontend
Open a **new, separate terminal** and navigate into the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
*The React frontend will start up instantly. Open your browser and go to the local URL (usually `http://localhost:5173`) to use the chat interface!*

---

## Tech Stack
- **Backend:** FastAPI, BeautifulSoup, DuckDuckGo-Search (`ddgs`), Uvicorn
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide-React
- **Orchestration:** n8n
- **LLM:** OpenRouter (Gemini / Llama)
