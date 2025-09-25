import os
import requests
from datetime import datetime
from dotenv import load_dotenv
from anthropic import Anthropic

# ✅ Chroma persistent vector store
from chroma_store import add_document, search  
from mongo import get_messages

load_dotenv()

# Load API keys
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
PERPLEXITY_API_KEY = os.getenv("perplexity_api")
PERPLEXITY_API_URL = os.getenv("perplexity_url")  # e.g. https://api.perplexity.ai/chat/completions
PERPLEXITY_DAYS = int(os.getenv("PERPLEXITY_DAYS", "730"))

anthropic_client = Anthropic(api_key=ANTHROPIC_API_KEY)


def _perplexity_system_prompt(days: int) -> str:
    return (
        "You are a financial anomaly-detection analyst. Return compact, dated, source-backed bullets. "
        "Each bullet must include: YYYY-MM-DD, aspect (price/volume/filing/news/security/ops/legal/insider), fact (one sentence), and a direct credible link. "
        f"Cover approximately the last {days} days.\n"
        "Include price context when available: last close, current intraday move (%), 30D vs benchmark; if unavailable, say: 'Market appears closed or live price feed unavailable.'\n"
        "Also include: all-time high (ATH) and all-time low (ATL) with dates and brief reasons if credible sources support them.\n"
        "Look for incidents: security advisories/outages/recalls, regulatory/legal actions, major filings (8-K/10-Q/10-K), guidance changes, ratings changes, insider/10b5-1, block trades, unusual volume/price microstructure, and notable social sentiment shifts (Twitter/Reddit/StockTwits) with dates.\n"
        "Trusted sources include official exchanges (NSE, BSE, NASDAQ), SEC/EDGAR, company newsroom, Reuters, Bloomberg, Financial Times, credible security blogs. Prefer free/non-paywalled links.\n"
        "Add a final line: 'Disclaimer: Market data is volatile; this is not financial advice.'\n"
        "Prefer ≥5 distinct sources. Avoid paywalls when possible."
    )


def analyze_with_perplexity_expanded(stock: str, timeout: int = 90, chat_id: str | None = None):
    """Run Perplexity with a configurable window; fallback to 2 years if thin results."""
    headers = {
        "Authorization": f"Bearer {PERPLEXITY_API_KEY}",
        "Content-Type": "application/json"
    }

    focused_prompts = [
        f"{stock}: price/volume anomalies, block trades, unusual microstructure over the window.",
        f"{stock}: filings (8-K, 10-Q/10-K), guidance changes, ratings changes over the window.",
        f"{stock}: security incidents, outages, recalls, legal/regulatory actions over the window.",
        f"{stock}: all-time highs/lows with dates and plausible reasons (cite sources).",
    ]

    def run_window(days: int):
        collected = []
        for fp in focused_prompts:
            data = {
                "model": "sonar-reasoning-pro",
                "messages": [
                    {"role": "system", "content": _perplexity_system_prompt(days)},
                    {"role": "user", "content": fp},
                ],
            }
            try:
                resp = requests.post(PERPLEXITY_API_URL, headers=headers, json=data, timeout=timeout)
                resp.raise_for_status()
                result = resp.json()
                text = result["choices"][0]["message"]["content"]
                if text:
                    collected.append(text)
                    add_document(
                        f"{stock}_perplexity_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                        text,
                        {
                            "stock": stock,
                            "source": "perplexity",
                            "type": "stock_analysis",
                            "focus": fp,
                            "window_days": days,
                            "chat_id": chat_id or "default",
                        },
                    )
            except Exception as e:
                print(f"❌ Perplexity sub-query failed: {e}")
        return collected

    collected = run_window(PERPLEXITY_DAYS)
    if len(collected) < 3:
        # Fallback to ~2 years
        fallback = run_window(730)
        if len(fallback) > len(collected):
            collected = fallback

    if not collected:
        return None
    return "\n\n".join(collected)


from pathway_chat import summarize_five_bullets, ask_llm


def summarize_five_points_llm(stock: str, analysis: str, context: str) -> str:
    """Return exactly 5 bullet points summary using Anthropic via Pathway."""
    prompt = (
        f"You are an anomaly detector for stock news.\n"
        f"Stock: {stock}\n\n"
        f"Perplexity Analysis (raw):\n{analysis}\n\n"
        f"Vector Context (memory):\n{context}\n\n"
        f"Return exactly 5 bullet points. Each bullet = one anomaly/problem (or state 'No anomaly found'). "
        f"Each must include a credible source link. Do not add extra explanation outside the bullet list."
    )
    return ask_llm(prompt)


def rag_answer_detailed_llm(question: str, context: str, history: str = "") -> str:
    """Produce a concise, source-cited answer strictly from provided context; allow readable markdown (bold, bullets)."""
    prompt = (
        f"You are InsiderX. Answer the user's question using ONLY the provided context and brief chat history if provided. Do NOT invent facts.\n\n"
        f"Recent chat history (may be empty):\n{history}\n\n"
        f"Context:\n{context}\n\n"
        f"User question: {question}\n\n"
        f"Instructions:\n"
        f"- If the question asks for current price and no live price is present in context, say: 'Market appears closed or live price feed unavailable.' Then proceed with any relevant news/filings in context.\n"
        f"- Return clean, human-readable markdown: use **bold** for key terms, and bullets (-) for lists.\n"
        f"- Each substantive claim should reference a source in-line as: (SourceName: URL). Use trusted sources (exchanges, SEC/EDGAR, company newsroom, Reuters, Bloomberg, FT).\n"
        f"- Focus on anomalies/risks; if none in context, say 'No anomalies detected in provided context.'\n"
        f"- If context is too thin to answer, explicitly say what is missing and suggest up to 2 follow-up queries.\n"
        f"- End with: 'Disclaimer: Market data is volatile; this is not financial advice.'\n"
        f"- Do not fabricate citations, dates, or numbers. Keep it crisp."
    )
    return ask_llm(prompt)


def analyze_stock(stock: str, chat_id: str | None = None):
    """Analyze using expanded Perplexity, store embeddings, then generate a readable summary via Anthropic."""
    analysis = analyze_with_perplexity_expanded(stock, chat_id=chat_id)

    neighbors = search(stock, k=8, filter_metadata={"chat_id": chat_id or "default"})
    context_lines = [f"- {c[:200]}... (score: {s:.2f})" for _, c, s, _ in neighbors]
    context = "\n".join(context_lines)

    # Paragraph + bullets summary prompt
    summary_prompt = (
        f"You are InsiderX. Produce a concise, readable summary for {stock} with a short paragraph followed by 3–6 bullets.\n"
        f"Paragraph should synthesize key findings; bullets should be dated and source-cited.\n"
        f"Use trusted sources (exchanges, SEC/EDGAR, company newsroom, Reuters, Bloomberg, FT) and include social sentiment only when notable.\n"
        f"Context:\n{context}\n\n"
        f"Analysis notes:\n{analysis or ''}\n\n"
        f"Use markdown (bold, bullets). End with: 'Disclaimer: Market data is volatile; this is not financial advice.'"
    )
    final_report = ask_llm(summary_prompt)

    try:
        add_document(
            f"{stock}_summary_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            final_report or "",
            {
                "stock": stock,
                "source": "anthropic",
                "type": "summary",
                "chat_id": chat_id or "default",
            },
        )
    except Exception as e:
        print(f"⚠️ Could not store summary: {e}")

    return {
        "stock": stock,
        "perplexity_analysis": analysis,
        "final_report": final_report,
    }
