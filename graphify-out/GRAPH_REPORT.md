# Graph Report - C:\Users\vijay\OneDrive\Desktop\NEW_1  (2026-04-18)

## Corpus Check
- 37 files · ~4,774 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 233 nodes · 450 edges · 15 communities detected
- Extraction: 60% EXTRACTED · 40% INFERRED · 0% AMBIGUOUS · INFERRED: 181 edges (avg confidence: 0.66)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]

## God Nodes (most connected - your core abstractions)
1. `RoutingRequest` - 26 edges
2. `LLMFallbackResult` - 23 edges
3. `ClassifierResult` - 22 edges
4. `evaluate()` - 21 edges
5. `RuleMatch` - 20 edges
6. `_make_request()` - 19 edges
7. `RequestType` - 18 edges
8. `route()` - 18 edges
9. `GeoCoordinates` - 16 edges
10. `TestRouteOrchestrator` - 15 edges

## Surprising Connections (you probably didn't know these)
- `app/utils/geo.py ---------------- Geographic helper: EU bounding-box membership` --uses--> `GeoCoordinates`  [INFERRED]
  C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\utils\geo.py → C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\models\request.py
- `Return True when coordinates fall within the EU bounding box defined     in sett` --uses--> `GeoCoordinates`  [INFERRED]
  C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\utils\geo.py → C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\models\request.py
- `Human-readable region tag for logging.` --uses--> `GeoCoordinates`  [INFERRED]
  C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\utils\geo.py → C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\models\request.py
- `tests/unit/test_fallback_service.py ------------------------------------- Unit t` --uses--> `LLMFallbackResult`  [INFERRED]
  C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\tests\unit\test_fallback_service.py → C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\services\fallback_service.py
- `LLM timeout must NOT raise; must return a safe default route.` --uses--> `LLMFallbackResult`  [INFERRED]
  C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\tests\unit\test_fallback_service.py → C:\Users\vijay\OneDrive\Desktop\NEW_1\ai-router\app\services\fallback_service.py

## Communities

### Community 0 - "Community 0"
Cohesion: 0.15
Nodes (16): route(), LLMFallbackResult, ClassifierResult, RuleMatch, _make_request(), tests/unit/test_ai_router_service.py -------------------------------------- Unit, TestRouteOrchestrator, tests/integration/test_routing_endpoint.py ------------------------------------- (+8 more)

### Community 1 - "Community 1"
Cohesion: 0.1
Nodes (22): _audit(), app/services/ai_router_service.py ---------------------------------- Orchestrate, Execute the hybrid routing chain and return a fully populated RoutingResponse., BaseModel, Enum, health(), HealthResponse, app/routes/health.py -------------------- GET /health — liveness probe endpoint. (+14 more)

### Community 2 - "Community 2"
Cohesion: 0.18
Nodes (11): GeoCoordinates, RequestType, evaluate(), Evaluate all deterministic rules in priority order.     Returns the first matchi, _make_request(), tests/unit/test_rule_engine.py ------------------------------- Unit tests for th, TestEdgeCases, TestEUGeoRule (+3 more)

### Community 3 - "Community 3"
Cohesion: 0.13
Nodes (11): tests/unit/test_text_utils.py ------------------------------ Unit tests for text, TestExtractKeywords, TestNormalise, TestStripHtml, extract_keywords(), normalise(), app/utils/text.py ----------------- Text preprocessing helpers: HTML stripping,, Remove HTML tags and decode HTML entities. (+3 more)

### Community 4 - "Community 4"
Cohesion: 0.1
Nodes (14): AuthMiddleware, middleware/auth.py ------------------ Bearer token validation middleware. When A, BaseHTTPMiddleware, LoggingMiddleware, middleware/logging_middleware.py --------------------------------- Structured re, main.py ------- FastAPI application entry point. Registers middleware (order mat, _client_key(), RateLimitMiddleware (+6 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (11): describe_region(), is_eu_region(), app/utils/geo.py ---------------- Geographic helper: EU bounding-box membership, Return True when coordinates fall within the EU bounding box defined     in sett, Human-readable region tag for logging., tests/unit/__init__.py, get_logger(), app/utils/logging.py -------------------- Structured JSON logger using structlog (+3 more)

### Community 6 - "Community 6"
Cohesion: 0.19
Nodes (10): classify(), _load_pipeline(), app/services/intent_service.py ------------------------------- AI second-pass: z, Lazy-load the zero-shot classification pipeline (cached after first call)., Run zero-shot classification on the input text.     Returns destination, matched, _mock_pipeline(), tests/unit/test_intent_service.py ---------------------------------- Unit tests, Return a callable that mimics the HuggingFace zero-shot pipeline output. (+2 more)

### Community 7 - "Community 7"
Cohesion: 0.18
Nodes (9): call_llm(), _default_result(), app/services/fallback_service.py --------------------------------- LLM third-pas, Safe default when the LLM is unavailable., Call the LLM API with a structured prompt.     Returns a parsed LLMFallbackResul, _mock_response(), tests/unit/test_fallback_service.py ------------------------------------- Unit t, LLM timeout must NOT raise; must return a safe default route. (+1 more)

### Community 8 - "Community 8"
Cohesion: 0.17
Nodes (10): app/services/rule_engine.py --------------------------- Fast, deterministic firs, Route to support when text contains support-related keywords., Route streaming-video requests directly to CDN edge node., Route travel-related queries to the Travel API (deterministic shortcut)., _rule_streaming_video(), _rule_support_keywords(), _rule_travel_keywords(), TestContainsAny (+2 more)

### Community 9 - "Community 9"
Cohesion: 0.22
Nodes (3): tests/integration/test_health_endpoint.py --------------------------------------, Health endpoint must be accessible without credentials., TestHealthEndpoint

### Community 10 - "Community 10"
Cohesion: 0.4
Nodes (1): tests/conftest.py ----------------- Shared pytest fixtures for unit and integrat

### Community 11 - "Community 11"
Cohesion: 0.5
Nodes (3): BaseSettings, config/settings.py ------------------ Typed, validated environment configuration, Settings

### Community 12 - "Community 12"
Cohesion: 1.0
Nodes (0): 

### Community 13 - "Community 13"
Cohesion: 1.0
Nodes (0): 

### Community 14 - "Community 14"
Cohesion: 1.0
Nodes (0): 

## Knowledge Gaps
- **29 isolated node(s):** `app/models/request.py --------------------- Pydantic models for incoming routing`, `Primary request payload consumed by POST /route.`, `app/models/response.py ---------------------- Pydantic models for routing decisi`, `Type alias – kept as plain str to remain forward-compatible.`, `Core routing outcome embedded in the response envelope.` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 12`** (1 nodes): `__init__.py`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 13`** (1 nodes): `__init__.py`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 14`** (1 nodes): `__init__.py`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `RuleMatch` connect `Community 0` to `Community 8`, `Community 1`, `Community 2`, `Community 5`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Why does `route()` connect `Community 0` to `Community 1`, `Community 2`, `Community 4`, `Community 6`, `Community 7`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Why does `contains_any()` connect `Community 8` to `Community 3`?**
  _High betweenness centrality (0.179) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `RoutingRequest` (e.g. with `app/controllers/routing_controller.py -------------------------------------- Val` and `Controller for POST /route.     Extracts the injected request ID, delegates rout`) actually correct?**
  _`RoutingRequest` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Are the 20 inferred relationships involving `LLMFallbackResult` (e.g. with `TestRoutingHappyPaths` and `TestAuthEnforcement`) actually correct?**
  _`LLMFallbackResult` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Are the 20 inferred relationships involving `ClassifierResult` (e.g. with `TestRoutingHappyPaths` and `TestAuthEnforcement`) actually correct?**
  _`ClassifierResult` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Are the 19 inferred relationships involving `evaluate()` (e.g. with `route()` and `.test_order_keyword_routes_to_support()`) actually correct?**
  _`evaluate()` has 19 INFERRED edges - model-reasoned connections that need verification._