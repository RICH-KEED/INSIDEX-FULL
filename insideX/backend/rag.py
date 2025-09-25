# backend/rag.py
from chroma_store import search
from pathway_chat import answer_with_context

def get_context(query: str, k: int = 3, chat_id: str | None = None):
    """Retrieve relevant context for a query using Chroma."""
    results = search(query, k=k, filter_metadata={"chat_id": chat_id or "default"})
    context_lines = []
    for doc_id, content, score, metadata in results:
        stock = metadata.get("stock", "Unknown")
        source = metadata.get("source", "Unknown")
        context_lines.append(f"- [{stock}] {content[:200]}... (score: {score:.2f}, source: {source})")
    return "\n".join(context_lines)

def answer_query(query: str, chat_id: str | None = None):
    """RAG pipeline: retrieve with Chroma, answer with Anthropic via Pathway."""
    context = get_context(query, chat_id=chat_id)
    if not context:
        return "No relevant documents found in InsiderX knowledge base."

    return answer_with_context(query, context)
