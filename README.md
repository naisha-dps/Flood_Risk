# Disaster Response Intelligence Platform — Backend API

A FastAPI backend for the Disaster Response Intelligence Platform: real-time flood risk
inference (XGBoost + SHAP), resource allocation, a multi-agent orchestration layer with
human-in-the-loop approval, and a RAG-backed disaster-response chat assistant.

## Project Structure
```text
├── app/
│   ├── __init__.py
│   ├── main.py                  # FastAPI app, CORS, model/lifespan startup
│   ├── database.py               # SQLAlchemy engine/session (SQLite)
│   ├── models.py                 # ORM models + Pydantic response models
│   ├── ml_artifacts/
│   │   ├── flood_risk_model.json             # XGBoost model, native JSON format
│   │   ├── flood_risk_shap_explainer.joblib  # (rebuilt dynamically at startup; kept for reference)
│   │   ├── district_jjas_mean_lookup.csv     # per-district historical rainfall baseline
│   │   └── kerala_district_risk_table.csv    # Layer 2 combined risk score per Kerala district
│   └── routers/
│       ├── zones.py              # GET /api/v1/zones -- district risk + geometry
│       ├── predict.py            # POST /api/v1/predict -- ML risk score + SHAP
│       ├── allocate.py           # POST /api/v1/allocate -- resource deployment
│       ├── alert.py              # POST /api/v1/alert -- alert record storage
│       ├── agent.py              # /api/v1/agent/* -- multi-agent orchestration
│       ├── chat.py               # /api/v1/chat -- RAG chatbot
│       └── visualize.py          # chart generation helpers (matplotlib -> base64)
├── chroma_db/                    # ChromaDB vector store for RAG (not committed long-term -- see below)
├── requirements.txt
└── README.md
```

## Setup

```bash
pip install -r requirements.txt
cp .env.example .env   # add GROQ_API_KEY
uvicorn app.main:app --reload
```

Visit `/docs` for the interactive Swagger UI.

## Notes

- `chroma_db/` is currently shipped as-is for convenience; it should not be treated as a
  permanent part of the repo. Add a seed script (or reuse `seed_db.py` if you have one) so the
  vector store can be rebuilt from source documents rather than committing the binary index.
- The RAG chat and multi-agent routers degrade gracefully if ChromaDB or the Groq API are
  unavailable at startup -- they fall back to canned responses / deterministic logic rather
  than crashing the app.
