import sys
import os

# Auto-activate local venv if dependencies are missing in current environment
try:
    import langchain
except ImportError:
    venv_python = os.path.join(os.path.dirname(os.path.abspath(__file__)), "venv", "bin", "python")
    if os.path.exists(venv_python) and sys.executable != venv_python:
        os.execv(venv_python, [venv_python] + sys.argv)

def _safe_print(*args, **kwargs):
    try:
        print(*args, **kwargs, flush=True)
    except Exception:
        pass

print = _safe_print

from agents import (
    build_search_agent,
    build_reader_agent,
    writer_chain,
    critic_chain
)


def run_research_pipeline(topic: str) -> dict:

    # ==========================================
    # STATE
    # ==========================================

    state = {}


    # ==========================================
    # STEP 1: SEARCH
    # ==========================================

    print("\n" + "=" * 50)
    print("STEP 1: Searching agent is working...")
    print("=" * 50)

    search_agent = build_search_agent()

    search_result = search_agent.invoke({
        "messages": [
            (
                "user",
                f"""
Find recent and relevant information about:

{topic}

You MUST use the web_search tool.
"""
            )
        ]
    })

    state["search_result"] = (
        search_result["messages"][-1].content
    )

    print("\nSearch Result:\n")
    print(state["search_result"])


    # ==========================================
    # STEP 2: READ WEBPAGE
    # ==========================================

    print("\n" + "=" * 50)
    print("STEP 2: Reader agent is working...")
    print("=" * 50)

    reader_agent = build_reader_agent()

    reader_result = reader_agent.invoke({

        "messages": [
            (
                "user",
                f"""
Topic:

{topic}

Below are search results:

{state["search_result"]}

Select the most relevant URL from these results.

Then use the scrape_url tool to scrape that URL.

Return the important factual information from the webpage.
"""
            )
        ]

    })

    state["scraped_content"] = (
        reader_result["messages"][-1].content
    )

    print("\nScraped Content:\n")
    print(state["scraped_content"])


    # ==========================================
    # STEP 3: WRITE REPORT
    # ==========================================

    print("\n" + "=" * 50)
    print("STEP 3: Writer is creating the report...")
    print("=" * 50)

    research_combined = f"""

SEARCH RESULTS:

{state["search_result"]}


DETAILED WEBPAGE CONTENT:

{state["scraped_content"]}
"""

    state["report"] = writer_chain.invoke({

        "topic": topic,

        "research": research_combined

    })

    print("\nFINAL REPORT:\n")
    print(state["report"])


    # ==========================================
    # STEP 4: CRITIC
    # ==========================================

    print("\n" + "=" * 50)
    print("STEP 4: Critic is reviewing the report...")
    print("=" * 50)

    state["critic_report"] = critic_chain.invoke({

        "topic": topic,

        "report": state["report"]

    })

    print("\nCRITIC REPORT:\n")
    print(state["critic_report"])


    return state


# ==========================================
# MAIN
# ==========================================

if __name__ == "__main__":

    topic = input(
        "\nEnter your question for deep research: "
    )

    run_research_pipeline(topic)