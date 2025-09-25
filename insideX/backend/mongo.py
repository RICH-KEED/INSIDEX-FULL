import os
from datetime import datetime
from typing import Optional, List, Dict, Any
from pymongo import MongoClient, ASCENDING, DESCENDING
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGODB_URI")  # e.g., mongodb+srv://user:pass@cluster/dbname
MONGO_DB = os.getenv("MONGODB_DB", "insidex")

if not MONGO_URI:
    raise RuntimeError("MONGODB_URI not set in environment")

_client = MongoClient(MONGO_URI)
_db = _client[MONGO_DB]

chats = _db["chats"]
messages = _db["messages"]

# Indexes
chats.create_index([("userId", ASCENDING), ("createdAt", ASCENDING)])
messages.create_index([("chatId", ASCENDING), ("createdAt", ASCENDING)])


def create_chat(user_id: Optional[str], stock: str, chat_id: str) -> None:
    now = datetime.utcnow()
    chats.update_one(
        {"_id": chat_id},
        {
            "$setOnInsert": {
                "_id": chat_id,
                "userId": user_id,
                "stockSymbol": stock,
                "createdAt": now,
                "lastActivityAt": now,
            }
        },
        upsert=True,
    )


def append_message(chat_id: str, role: str, content: str) -> None:
    now = datetime.utcnow()
    messages.insert_one({
        "chatId": chat_id,
        "role": role,
        "content": content,
        "createdAt": now,
    })
    chats.update_one({"_id": chat_id}, {"$set": {"lastActivityAt": now}})


def get_chat(chat_id: str) -> Optional[Dict[str, Any]]:
    return chats.find_one({"_id": chat_id})


def get_messages(chat_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    cur = messages.find({"chatId": chat_id}).sort("createdAt", ASCENDING).limit(limit)
    return list(cur)


def list_chats(limit: int = 20) -> List[Dict[str, Any]]:
    cur = chats.find({}, {"_id": 1, "stockSymbol": 1, "createdAt": 1, "lastActivityAt": 1}).sort("lastActivityAt", DESCENDING).limit(limit)
    return list(cur)


def delete_chat_and_messages(chat_id: str) -> int:
    """Delete chat and its messages. Returns number of messages deleted."""
    messages_deleted = messages.delete_many({"chatId": chat_id}).deleted_count
    chats.delete_one({"_id": chat_id})
    return messages_deleted


def get_user_stats() -> Dict[str, Any]:
    """Get user statistics for dashboard."""
    total_chats = chats.count_documents({})
    total_messages = messages.count_documents({})
    
    # Get unique stocks analyzed
    unique_stocks = chats.distinct("stockSymbol")
    
    # Get recent activity (last 7 days)
    from datetime import datetime, timedelta
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_chats = chats.count_documents({"lastActivityAt": {"$gte": week_ago}})
    recent_messages = messages.count_documents({"createdAt": {"$gte": week_ago}})
    
    return {
        "total_chats": total_chats,
        "total_messages": total_messages,
        "unique_stocks_analyzed": len(unique_stocks),
        "recent_chats_7d": recent_chats,
        "recent_messages_7d": recent_messages,
        "stocks_analyzed": unique_stocks
    }