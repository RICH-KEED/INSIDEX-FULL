from fastapi import FastAPI
from pydantic import BaseModel
from uuid import uuid4
from fastapi.middleware.cors import CORSMiddleware
from llm import analyze_stock, rag_answer_detailed_llm   # ✅ centralized workflow
from rag import get_context
from chroma_store import get_collection_stats, search_by_stock, delete_by_chat
from mongo import create_chat as mongo_create_chat, append_message, get_chat, get_messages, list_chats, delete_chat_and_messages, get_user_stats

app = FastAPI(title="InsideX API", description="Stock anomaly detection and analysis API")

# CORS for local dev (Vite default: 5173). Adjust origins as needed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"]
    ,
    allow_headers=["*"]
)

class QueryRequest(BaseModel):
    stock: str
    chat_id: str | None = None

class QuestionRequest(BaseModel):
    question: str
    chat_id: str

class ContextRequest(BaseModel):
    query: str
    k: int = 3
    chat_id: str


@app.get("/")
def health_check():
    """Health check endpoint."""
    return {"status": "ok", "message": "InsideX API is running"}


@app.get("/chats")
def list_recent_chats(limit: int = 25):
    items = list_chats(limit=limit)
    def norm(c):
        return {
            "_id": str(c.get("_id")),
            "stockSymbol": c.get("stockSymbol"),
            "createdAt": c.get("createdAt").isoformat() if c.get("createdAt") else None,
            "lastActivityAt": c.get("lastActivityAt").isoformat() if c.get("lastActivityAt") else None,
        }
    return {"chats": [norm(c) for c in items]}


@app.post("/chats")
def create_chat():
    """Create a new chat session and return its ID."""
    chat_id = str(uuid4())
    return {"chat_id": chat_id}


@app.get("/chats/{chat_id}")
def read_chat(chat_id: str):
    c = get_chat(chat_id)
    if not c:
        return {"error": "not_found"}
    return {
        "_id": str(c.get("_id")),
        "stockSymbol": c.get("stockSymbol"),
        "createdAt": c.get("createdAt").isoformat() if c.get("createdAt") else None,
        "lastActivityAt": c.get("lastActivityAt").isoformat() if c.get("lastActivityAt") else None,
    }


@app.get("/chats/{chat_id}/messages")
def read_messages(chat_id: str, limit: int = 100):
    items = get_messages(chat_id, limit=limit)
    def norm(m):
        return {
            "role": m.get("role"),
            "content": m.get("content"),
            "createdAt": m.get("createdAt").isoformat() if m.get("createdAt") else None,
        }
    return {"messages": [norm(m) for m in items]}


@app.delete("/chats/{chat_id}")
def delete_chat(chat_id: str):
    # Delete from Mongo first
    messages_deleted = delete_chat_and_messages(chat_id)
    # Delete from Chroma by chat_id metadata
    delete_by_chat(chat_id)
    return {"ok": True, "messages_deleted": messages_deleted}


@app.post("/analyze")
def analyze(req: QueryRequest):
    """API endpoint: analyze a stock for anomalies/problems."""
    chat_id = req.chat_id or str(uuid4())
    mongo_create_chat(user_id=None, stock=req.stock, chat_id=chat_id)
    append_message(chat_id, "system", f"Analyzing {req.stock}...")
    result = analyze_stock(req.stock, chat_id=chat_id)
    if result.get("final_report"):
        append_message(chat_id, "assistant", result["final_report"])
    result["chat_id"] = chat_id
    return result


@app.post("/ask")
def ask_question(req: QuestionRequest):
    """API endpoint: ask a general question using RAG + chat history (Retrieval-Augmented Generation)."""
    # Persist user question
    append_message(req.chat_id, "user", req.question)

    # Build context from vector DB and recent chat history
    context = get_context(req.question, 8, chat_id=req.chat_id)
    recent = get_messages(req.chat_id, limit=6)
    history_text = "\n".join([f"{m.get('role')}: {m.get('content')}" for m in recent])

    # Answer via LLM with history
    answer = rag_answer_detailed_llm(req.question, context, history_text)

    # Persist assistant answer
    append_message(req.chat_id, "assistant", answer)
    return {
        "chat_id": req.chat_id,
        "question": req.question,
        "answer": answer
    }


@app.post("/context")
def get_relevant_context(req: ContextRequest):
    """API endpoint: retrieve relevant context from vector memory."""
    context = get_context(req.query, req.k, chat_id=req.chat_id)
    return {
        "chat_id": req.chat_id,
        "query": req.query,
        "context": context,
        "k": req.k
    }


@app.get("/stats")
def get_database_stats():
    """API endpoint: get statistics about the vector database."""
    return get_collection_stats()


@app.get("/user-stats")
def get_user_statistics():
    """API endpoint: get user statistics for dashboard."""
    return get_user_stats()


@app.get("/stock/{stock_symbol}")
def get_stock_data(stock_symbol: str, limit: int = 5):
    """API endpoint: get all stored data for a specific stock."""
    results = search_by_stock(stock_symbol.upper(), k=limit)
    return {
        "stock": stock_symbol.upper(),
        "total_results": len(results),
        "data": [
            {
                "id": doc_id,
                "content": content[:500] + "..." if len(content) > 500 else content,
                "similarity_score": score,
                "metadata": metadata
            }
            for doc_id, content, score, metadata in results
        ]
    }