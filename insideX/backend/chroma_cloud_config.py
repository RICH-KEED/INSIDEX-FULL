import chromadb
import os
from dotenv import load_dotenv

load_dotenv()

def get_chroma_client(use_cloud: bool = True):
    """
    Get Chroma client - either local or cloud based on configuration.
    
    Args:
        use_cloud: If True, use Chroma Cloud. If False, use local storage.
    """
    
    if use_cloud:
        # Chroma Cloud configuration
        CHROMA_API_KEY = os.getenv("CHROMA_API_KEY")
        if not CHROMA_API_KEY:
            raise ValueError("Missing CHROMA_API_KEY in .env file for Chroma Cloud")

        CHROMA_TENANT = os.getenv("CHROMA_TENANT")
        CHROMA_DATABASE = os.getenv("CHROMA_DATABASE")
        if not CHROMA_TENANT or not CHROMA_DATABASE:
            raise ValueError("Chroma Cloud requires CHROMA_TENANT and CHROMA_DATABASE in .env")

        print("🌟 Connecting to Chroma Cloud...")
        client = chromadb.HttpClient(
            host="api.trychroma.com",
            port=443,
            ssl=True,
            headers={
                "Authorization": f"Bearer {CHROMA_API_KEY}",
                "X-Chroma-Token": CHROMA_API_KEY
            },
            tenant=CHROMA_TENANT,
            database=CHROMA_DATABASE
        )

        
    else:
        # Local Chroma configuration (current implementation)
        CHROMA_DB_PATH = os.path.join(os.path.dirname(__file__), "chroma_db")
        
        print("💻 Using local Chroma DB...")
        client = chromadb.PersistentClient(
            path=CHROMA_DB_PATH,
            settings=chromadb.config.Settings(
                anonymized_telemetry=False,
                allow_reset=True
            )
        )
    
    return client

# Environment variable to switch between local and cloud
USE_CHROMA_CLOUD = os.getenv("USE_CHROMA_CLOUD", "false").lower() == "true"
