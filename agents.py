from langchain.agents import create_agent
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from tools import web_search, scrape_url

from dotenv import load_dotenv
import os


# ==========================================
# LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv(override=True)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError(
        "GROQ_API_KEY is missing. Add it to your .env file."
    )


# ==========================================
# GROQ MODEL
# ==========================================

llm = ChatGroq(
    model="qwen/qwen3.8-27b",
    api_key=GROQ_API_KEY,
    temperature=0.3,
    max_tokens=4096,
    max_retries=3,
    timeout=60
).with_fallbacks([
    ChatGroq(model="qwen/qwen3.6-27b", api_key=GROQ_API_KEY, temperature=0.3, max_tokens=4096),
    ChatGroq(model="openai/gpt-oss-20b", api_key=GROQ_API_KEY, temperature=0.3, max_tokens=4096),
])




# ==========================================
# SEARCH AGENT
# ==========================================

def build_search_agent():

    return create_agent(
        model=llm,
        tools=[web_search],
        system_prompt="""
You are a web research agent.

Your task is to research the user's topic.

IMPORTANT RULES:
1. Always use the web_search tool.
2. Search for recent and relevant information.
3. Use reliable sources.
4. After searching, summarize the important findings.
5. Include important URLs when available.
"""
    )


# ==========================================
# READER AGENT
# ==========================================

def build_reader_agent():

    return create_agent(
        model=llm,
        tools=[scrape_url],
        system_prompt="""
You are a web research reader.

Your job is to analyze webpages for deeper research.

IMPORTANT RULES:
1. When a URL is provided, use scrape_url.
2. Extract useful factual information.
3. Summarize the important points.
4. Do not invent information.
"""
    )


# ==========================================
# WRITER AGENT
# ==========================================

writer_prompt = ChatPromptTemplate.from_messages([

    (
        "system",
        """
You are an expert research report writer.

Write clear, detailed, factual and professional reports.

Only use the research information provided.
Do not invent facts.
"""
    ),

    (
        "human",
        """
Research Topic:
{topic}

Research Information:
{research}

Write a detailed research report with:

# Introduction

# Main Concepts

# Important Findings

# Recent Developments

# Challenges

# Future Outlook

# Conclusion
"""
    )

])


writer_chain = (
    writer_prompt
    | llm
    | StrOutputParser()
)


# ==========================================
# CRITIC AGENT
# ==========================================

critic_prompt = ChatPromptTemplate.from_messages([

    (
        "system",
        """
You are a professional research critic.

Review the research report carefully.

Be honest, specific and constructive.
"""
    ),

    (
        "human",
        """
Research Topic:
{topic}

Research Report:
{report}

Review this report based on:

1. Accuracy and factual reliability
2. Missing important information
3. Structure and organization
4. Clarity and readability
5. Suggestions for improvement

Provide clear constructive feedback.
"""
    )

])


critic_chain = (
    critic_prompt
    | llm
    | StrOutputParser()
)