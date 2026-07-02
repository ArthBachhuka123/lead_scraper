from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from dotenv import load_dotenv
from scraper import duckduckgo_search, scrape_linkedin_profile

load_dotenv()
app = FastAPI(title="LinkedIn Scraper API")

class ScrapeRequest(BaseModel):
    message: str

@app.post("/scrape")
async def scrape_profile(request: ScrapeRequest):
    query = request.message
    if not query:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    # 1. Perform DuckDuckGo Search (Free)
    linkedin_urls = duckduckgo_search(query)
    
    # 2. Check if profiles were found
    if not linkedin_urls:
        raise HTTPException(status_code=404, detail="No profiles found for this query")
        
    # 3. Scrape ALL found URLs
    results = []
    for url in linkedin_urls:
        profile_data = scrape_linkedin_profile(url)
        results.append(profile_data)
    
    return results

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
