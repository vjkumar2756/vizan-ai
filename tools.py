from langchain.tools import tool

import os
import requests

from bs4 import BeautifulSoup
from dotenv import load_dotenv
from tavily import TavilyClient


load_dotenv(override=True)


TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

if not TAVILY_API_KEY:
    raise ValueError(
        "TAVILY_API_KEY is missing. Add it to your .env file."
    )


tavily = TavilyClient(api_key=TAVILY_API_KEY)


# ==========================================
# WEB SEARCH TOOL
# ==========================================

@tool
def web_search(query: str) -> str:
    """
    Search the web for recent and relevant information.

    Args:
        query: Search topic or question.

    Returns:
        Search results with title, URL, and content.
    """

    try:
        results = tavily.search(
            query=query,
            max_results=5,
            search_depth="basic"
        )

        search_results = results.get("results", [])

        if not search_results:
            return "No search results found."

        output = []

        for result in search_results:

            title = result.get("title", "No title")
            url = result.get("url", "No URL")
            content = result.get("content", "No content")

            output.append(
                f"Title: {title}\n"
                f"URL: {url}\n"
                f"Snippet: {content[:500]}\n"
                f"{'-' * 50}"
            )

        return "\n".join(output)

    except Exception as e:
        return f"Web search failed: {str(e)}"


# ==========================================
# URL SCRAPER TOOL
# ==========================================

@tool
def scrape_url(url: str) -> str:
    """
    Scrape and return clean text from a URL.
    """

    try:

        headers = {
            "User-Agent": (
                "Mozilla/5.0 (X11; Linux x86_64) "
                "AppleWebKit/537.36 "
                "Chrome/120.0.0.0 Safari/537.36"
            )
        }

        response = requests.get(
            url,
            headers=headers,
            timeout=15
        )

        response.raise_for_status()

        soup = BeautifulSoup(
            response.text,
            "html.parser"
        )

        for tag in soup([
            "script",
            "style",
            "nav",
            "footer",
            "header",
            "aside",
            "noscript"
        ]):
            tag.decompose()

        text = soup.get_text(
            separator=" ",
            strip=True
        )

        if not text:
            return "No readable text found."

        return text[:5000]

    except Exception as e:
        return f"Could not scrape URL: {str(e)}"