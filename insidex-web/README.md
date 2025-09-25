
# InsideX - AI-Powered Stock Anomaly Detection

A sophisticated stock analysis platform that combines real-time data retrieval, AI-powered analysis, and conversational chat to identify market anomalies and provide actionable insights.

## 🚀 Features

- **Real-time Stock Analysis**: Perplexity API integration for live market data
- **AI-Powered Insights**: Anthropic Claude Sonnet 4 for intelligent analysis
- **Conversational Interface**: GPT-like chat experience with message history
- **Persistent Storage**: MongoDB Cloud for chat history, Chroma DB for vector storage
- **Advanced RAG**: Retrieval-Augmented Generation for contextual responses
- **Source Attribution**: All insights backed by credible sources with direct links

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python web framework)
- **Server**: Uvicorn (ASGI server)
- **AI/LLM**: 
  - Anthropic Claude Sonnet 4 (via Pathway LLM)
  - Perplexity API (real-time data)
- **Vector Database**: Chroma DB (local + cloud support)
- **Document Database**: MongoDB Cloud (Atlas)
- **Embeddings**: SentenceTransformers (BAAI/bge-small-en-v1.5)
- **LLM Orchestration**: Pathway xpacks.llm

### Frontend
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **UI Components**: Lucide React icons
- **Markdown**: react-markdown
- **HTTP Client**: Axios

### Infrastructure
- **Vector Storage**: Chroma DB (local/cloud)
- **Chat Persistence**: MongoDB Atlas
- **CORS**: Enabled for cross-origin requests
- **Environment**: Node.js + Python 3.8+

## 📦 Key Libraries

### Backend Dependencies
```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
chromadb==0.4.18
pymongo==4.6.0
sentence-transformers==2.2.2
pathway==0.12.0
anthropic==0.7.8
requests==2.31.0
python-dotenv==1.0.0
```

### Frontend Dependencies
```
react==18.2.0
react-dom==18.2.0
vite==5.0.0
tailwindcss==3.3.6
lucide-react==0.294.0
react-markdown==9.0.1
axios==1.6.2
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- MongoDB Atlas account
- Anthropic API key
- Perplexity API key (optional)

### Backend Setup

1. **Clone and navigate to backend**:
```bash
cd insideX/backend
```

2. **Install dependencies**:
```bash
pip install -r requirements.txt
```

3. **Configure environment** (`.env`):
```bash
# Required
ANTHROPIC_API_KEY=your_anthropic_key
MONGODB_URI=your_mongodb_atlas_uri
MONGODB_DB=insidex

# Optional
PERPLEXITY_API_KEY=your_perplexity_key
PERPLEXITY_URL=https://api.perplexity.ai/chat/completions

# Chroma DB (choose one)
USE_CHROMA_CLOUD=false  # Local storage
# OR
USE_CHROMA_CLOUD=true
CHROMA_API_KEY=your_chroma_key
CHROMA_TENANT=your_tenant
CHROMA_DATABASE=your_database
```

4. **Start the server**:
```bash
uvicorn main:app --reload --port 8000
```

### Frontend Setup

1. **Navigate to frontend**:
```bash
cd insidex-web
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment** (`.env`):
```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
```

4. **Start development server**:
```bash
npm run dev
```

## 📡 API Endpoints

### Core Endpoints
- `GET /` - Health check
- `POST /analyze` - Analyze stock (auto-generates chat_id)
- `POST /ask` - Ask questions in chat context
- `POST /context` - Retrieve relevant context

### Chat Management
- `GET /chats` - List recent chats
- `POST /chats` - Create new chat
- `GET /chats/{chat_id}` - Get chat metadata
- `GET /chats/{chat_id}/messages` - Get chat messages
- `DELETE /chats/{chat_id}` - Delete chat and associated data

### Analytics
- `GET /stats` - Database statistics
- `GET /stock/{symbol}` - Get all data for specific stock

## 🔄 Workflow

1. **Stock Analysis**:
   - User enters stock symbol (e.g., "AAPL")
   - System calls Perplexity API for real-time data
   - Stores embeddings in Chroma DB
   - Generates 5-point summary via Claude
   - Persists chat and summary in MongoDB

2. **Follow-up Questions**:
   - User asks questions about the stock
   - System retrieves relevant context from Chroma
   - Claude generates contextual answers
   - Messages stored in MongoDB

3. **Chat History**:
   - Sidebar shows recent chats
   - Click to load previous conversations
   - Delete functionality removes all associated data

## 🏗️ Architecture

```
Frontend (React) → Backend (FastAPI) → AI Services
                                    ↓
                              Chroma DB (Vectors)
                                    ↓
                              MongoDB (Chats)
```

### Data Flow
1. **Input**: Stock symbol or question
2. **Processing**: Perplexity → Claude → Vector storage
3. **Storage**: Chroma DB (embeddings) + MongoDB (chat history)
4. **Retrieval**: Vector search → Context → Claude response
5. **Output**: Formatted markdown response

## 🔧 Configuration

### Chroma DB Options
- **Local**: Files stored in `backend/chroma_db/`
- **Cloud**: Managed Chroma Cloud service

### MongoDB Collections
- `chats`: Chat metadata and timestamps
- `messages`: Individual chat messages

### Environment Variables
All configuration via `.env` files in respective directories.

## 📊 Features

- **Real-time Analysis**: Live market data via Perplexity
- **AI Intelligence**: Claude Sonnet 4 for analysis
- **Vector Search**: Semantic similarity for context retrieval
- **Chat Persistence**: Full conversation history
- **Source Attribution**: All claims backed by credible sources
- **Responsive UI**: Modern chat interface with markdown support

## 🚀 Production Deployment

### Backend
- Deploy FastAPI with Gunicorn/Uvicorn
- Configure MongoDB Atlas connection
- Set up Chroma Cloud or self-hosted Chroma
- Environment variables for API keys

### Frontend
- Build with `npm run build`
- Deploy to Vercel/Netlify
- Configure CORS for production domain

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📞 Support

For issues and questions, please open an issue on GitHub.