import os
import pathway as pw
from pathway.xpacks.llm import llms
from pathway.io.python import ConnectorObserver

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")

# Pathway schema for simple QA tables
class QSchema(pw.Schema):
    questions: str


def get_anthropic_chat() -> llms.LiteLLMChat:
    if not ANTHROPIC_API_KEY:
        raise RuntimeError("ANTHROPIC_API_KEY is not set in environment")
    # Use Anthropic Sonnet model specified by user
    return llms.LiteLLMChat(
        model="anthropic/claude-sonnet-4-20250514",
        api_key=ANTHROPIC_API_KEY,
    )


class _CaptureObserver(ConnectorObserver):
    def __init__(self):
        self.buffer: list[str] = []

    def on_change(self, key, row, time, is_addition):
        try:
            # row is dict-like mapping of column names to values
            val = row.get("result")
            if val is not None and is_addition:
                self.buffer.append(val)
        except Exception:
            pass

    def on_error(self, error: Exception):
        pass

    def on_completed(self):
        pass


def ask_llm(prompt: str) -> str:
    """Run a single-turn QA prompt through Pathway LLM and return the text."""
    model = get_anthropic_chat()
    queries = pw.debug.table_from_rows(schema=QSchema, rows=[(prompt,)])
    responses = queries.select(result=model(llms.prompt_chat_single_qa(pw.this.questions)))

    observer = _CaptureObserver()
    pw.io.python.write(responses, observer)
    pw.run()

    return observer.buffer[-1] if observer.buffer else ""


def build_summary_prompt(stock: str, analysis: str, context: str) -> str:
    return (
        f"You are an anomaly detector for stock news.\n"
        f"Stock: {stock}\n\n"
        f"Perplexity Analysis (raw):\n{analysis}\n\n"
        f"Vector Context (memory):\n{context}\n\n"
        f"Return exactly 5 bullet points. Each bullet = one anomaly/problem (or state 'No anomaly found'). "
        f"Each must include a credible source link. Do not add extra explanation outside the bullet list."
    )


def summarize_five_bullets(stock: str, analysis: str, context: str) -> str:
    prompt = build_summary_prompt(stock, analysis, context)
    return ask_llm(prompt)


def build_qa_prompt(user_question: str, context: str) -> str:
    return (
        f"You are InsiderX. Answer the user's question using ONLY the provided context.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {user_question}\n\n"
        f"Constraints:\n- Be concise (3-4 bullets).\n- Highlight anomalies/risks if present; otherwise say 'No anomalies detected.'\n- Include source links when available in context."
    )


def answer_with_context(user_question: str, context: str) -> str:
    prompt = build_qa_prompt(user_question, context)
    return ask_llm(prompt) 