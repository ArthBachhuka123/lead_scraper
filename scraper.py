import requests
from bs4 import BeautifulSoup
import urllib.parse
import re
import random
import time
from ddgs import DDGS

# To 100% prevent Google from blocking you at high volume, you MUST use proxies.
# If Google blocks your local IP, uncomment and populate this dictionary.
PROXIES = None

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15"
]

def duckduckgo_search(query: str, num_results: int = 5) -> list[str]:
    """
    Performs a DuckDuckGo search using the ddgs library.
    This library naturally handles HTTP/2, User-Agent rotation, and rate limits.
    """
    search_query = f"site:linkedin.com/in/ {query}"
    linkedin_urls = []
    
    try:
        results = DDGS().text(search_query, max_results=max(num_results, 10))
        if results:
            for r in results:
                href = r.get("href", "")
                if "linkedin.com/in/" in href:
                    # Clean up the URL in case it has trailing parameters
                    clean_url = href.split("?")[0]
                    if clean_url not in linkedin_urls:
                        linkedin_urls.append(clean_url)
                        
    except Exception as e:
        print(f"Error in search: {e}")
        
    return linkedin_urls[:num_results]

def scrape_linkedin_profile(url: str) -> dict:
    """
    Scrapes a public LinkedIn profile for Name and Profile Text.
    """
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Referer": "https://www.google.com/"
    }
    
    result = {
        "name": "Unknown",
        "linkedin_url": url,
        "profile_text": ""
    }
    
    try:
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, "html.parser")
        
        # 1. Extract Name (Usually in the <title> tag like "First Last - Title - Company | LinkedIn")
        title_tag = soup.find("title")
        if title_tag and title_tag.string:
            title_text = title_tag.string
            parts = title_text.split("-")
            if len(parts) > 1:
                result["name"] = parts[0].strip()
            else:
                 parts = title_text.split("|")
                 if len(parts) > 1:
                      result["name"] = parts[0].strip()
                 else:
                     result["name"] = title_text.strip()
                     
        # 2. Extract Profile Text (Meta Description usually contains a good summary of headline/about)
        meta_desc = soup.find("meta", attrs={"name": "description"})
        if meta_desc and meta_desc.get("content"):
            result["profile_text"] = meta_desc["content"].strip()
            
        # 3. Try to find other visible text if meta description is empty or very short
        if len(result["profile_text"]) < 50:
            main_content = soup.find("main")
            if main_content:
                 text = main_content.get_text(separator=' ', strip=True)
                 if text:
                     result["profile_text"] = result["profile_text"] + " " + text[:500] 
                 
    except Exception as e:
        result["profile_text"] = f"Error fetching profile: {e}"
        
    return result

if __name__ == "__main__":
    # Quick test
    urls = duckduckgo_search("Software Engineer New York")
    print(f"Found URLs: {urls}")
    if urls:
        print(scrape_linkedin_profile(urls[0]))
