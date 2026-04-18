# Hybrid AI Router Service

A production-ready hybrid routing system built with FastAPI. It intelligently routes incoming requests to the appropriate service using a tiered decision chain: **Deterministic Rules → AI Classification → LLM Fallback**.

## 🚀 Features

- **Rule Engine**: Fast, weighted keyword-based routing for obvious intents (Donation, Emergency, etc.).
- **AI Classifier**: Statistical zero-shot classification (HuggingFace) for semantic matching.
- **LLM Fallback**: Google Gemini integration for handling highly ambiguous natural language.
- **Audit Logging**: Structured logs of every decision path and latency metrics.
- **Resilient**: Graceful degradation to default services if AI providers are unavailable.

## 🛠 Project Structure

```text
ai-router/
├── app/
│   ├── services/      # Routing logic, Rule Engine, AI/LLM callers
│   ├── models/        # Pydantic request/response schemas
│   ├── routes/        # FastAPI endpoints
│   └── utils/         # Preprocessing, Logging, Geo helpers
├── config/            # Environment settings
├── middleware/        # Auth, Rate limiting, Request ID
├── tests/             # Logic validation scripts
├── main.py            # Entry point
├── Dockerfile         # Containerization
└── .env.example       # Template for environment variables
```

## ⚙️ Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd ai-router
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment**:
   - Copy `.env.example` to `.env`.
   - Add your `GEMINI_API_KEY` and other credentials.
   ```bash
   cp .env.example .env
   ```

## 🏃 Running the Application

Start the server using `uvicorn`:
```bash
uvicorn main:app --reload --port 8000
```

The API docs will be available at [http://localhost:8000/docs](http://localhost:8000/docs).

## 📡 API Usage

### Route Request
**POST** `/route`

**Payload:**
```json
{
  "text": "I want to donate to the community fund"
}
```

**Response:**
```json
{
  "decision": {
    "destination": "donation-service",
    "confidence": 0.95,
    "matched_rule": "rule-engine",
    "fallback_chain": ["rule-engine"]
  },
  "degraded": false,
  "latency_ms": 12.5
}
```

## 🔒 Security
- Secrets are managed via `.env` (never committed).
- Bearer Token authentication required for all routing endpoints.
- Rate limiting enabled to prevent API abuse.
