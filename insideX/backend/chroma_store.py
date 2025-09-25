import chromadb
from chromadb.config import Settings
import os
from datetime import datetime
from embeddings import embed_text
from chroma_cloud_config import get_chroma_client, USE_CHROMA_CLOUD

# Initialize Chroma client - can be local or cloud based on config
client = get_chroma_client(use_cloud=USE_CHROMA_CLOUD)

# Create or get collection for InsideX stock data
collection = client.get_or_create_collection(
    name="insidex_stock_data",
    metadata={"description": "Stock analysis and anomaly data for InsideX"}
)

def add_document(doc_id: str, text: str, metadata: dict = None):
    """
    Add a document to Chroma with persistent storage.
    
    Args:
        doc_id: Unique identifier for the document
        text: The text content to store
        metadata: Optional metadata (stock symbol, date, source, etc.)
    """
    try:
        # Generate embedding
        embedding = embed_text(text)
        
        # Default metadata
        if metadata is None:
            metadata = {}
        
        # Add timestamp if not present
        if "timestamp" not in metadata:
            metadata["timestamp"] = datetime.now().isoformat()
        
        # Add to Chroma collection
        collection.add(
            documents=[text],
            embeddings=[embedding],
            metadatas=[metadata],
            ids=[doc_id]
        )
        
        print(f"✅ Added document {doc_id} to Chroma DB")
        return True
        
    except Exception as e:
        print(f"❌ Error adding document to Chroma: {e}")
        return False

def search(query: str, k: int = 3, filter_metadata: dict = None):
    """
    Search for similar documents in Chroma.
    
    Args:
        query: Search query text
        k: Number of results to return
        filter_metadata: Optional metadata filter
        
    Returns:
        List of tuples: (doc_id, content, score, metadata)
    """
    try:
        # Generate query embedding
        query_embedding = embed_text(query)
        
        # Search in Chroma
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=k,
            where=filter_metadata,
            include=["documents", "metadatas", "distances"]
        )
        
        # Format results
        formatted_results = []
        if results["ids"] and results["ids"][0]:
            for i in range(len(results["ids"][0])):
                doc_id = results["ids"][0][i]
                content = results["documents"][0][i]
                distance = results["distances"][0][i]
                metadata = results["metadatas"][0][i] if results["metadatas"][0] else {}
                
                # Convert distance to similarity score (1 - distance)
                similarity_score = 1 - distance
                
                formatted_results.append((doc_id, content, similarity_score, metadata))
        
        return formatted_results
        
    except Exception as e:
        print(f"❌ Error searching Chroma: {e}")
        return []

def get_collection_stats():
    """Get statistics about the stored documents."""
    try:
        count = collection.count()
        location = "cloud" if os.getenv("USE_CHROMA_CLOUD", "false").lower() == "true" else "local"
        return {
            "total_documents": count,
            "collection_name": collection.name,
            "location": location
        }
    except Exception as e:
        print(f"❌ Error getting collection stats: {e}")
        return {"error": str(e)}

def search_by_stock(stock_symbol: str, k: int = 5):
    """Search for documents related to a specific stock."""
    return search(
        query=f"analysis anomaly {stock_symbol}",
        k=k,
        filter_metadata={"stock": stock_symbol}
    )

def delete_document(doc_id: str):
    """Delete a document from Chroma."""
    try:
        collection.delete(ids=[doc_id])
        print(f"✅ Deleted document {doc_id} from Chroma DB")
        return True
    except Exception as e:
        print(f"❌ Error deleting document: {e}")
        return False

def delete_by_chat(chat_id: str) -> bool:
    """Delete all documents associated with a chat_id from Chroma."""
    try:
        # Delete by either chat_id or chatId to cover both metadata spellings
        collection.delete(where={"$or": [{"chat_id": chat_id}, {"chatId": chat_id}]})
        print(f"✅ Deleted documents for chat={chat_id} from Chroma DB")
        return True
    except Exception as e:
        print(f"❌ Error deleting documents by chat_id: {e}")
        return False

def reset_collection():
    """Reset the entire collection (for testing)."""
    global collection
    try:
        client.delete_collection(collection.name)
        collection = client.create_collection(
            name="insidex_stock_data",
            metadata={"description": "Stock analysis and anomaly data for InsideX"}
        )
        print("✅ Reset Chroma collection")
        return True
    except Exception as e:
        print(f"❌ Error resetting collection: {e}")
        return False 