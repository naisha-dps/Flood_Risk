FROM python:3.13-slim

WORKDIR /app

# libgomp1 is required at runtime by XGBoost's compiled shared library on slim Debian images —
# without it you get "OSError: libgomp.so.1: cannot open shared object file"
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/
COPY chroma_db/ ./chroma_db/

ENV PORT=8000
EXPOSE 8000

CMD uvicorn app.main:app --host 0.0.0.0 --port ${PORT}
