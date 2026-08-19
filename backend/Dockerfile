# Stockfish below is the official Linux x86-64 AVX2 build.
# Build this image with --platform linux/amd64.
FROM python:3.12.13-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    STOCKFISH_PATH=/usr/local/bin/stockfish

WORKDIR /app

RUN apt-get update \
    && apt-get install --no-install-recommends -y ca-certificates curl tar \
    && curl --fail --location \
        --output /tmp/stockfish.tar \
        https://github.com/official-stockfish/Stockfish/releases/download/sf_18/stockfish-ubuntu-x86-64-avx2.tar \
    && echo "536c0c2c0cf06450df0bfb5e876ef0d3119950703a8f143627f990c7b5417964  /tmp/stockfish.tar" | sha256sum --check \
    && mkdir /tmp/stockfish \
    && tar --extract --file /tmp/stockfish.tar --directory /tmp/stockfish \
    && install -m 755 "$(find /tmp/stockfish -type f -name stockfish-ubuntu-x86-64-avx2 -print -quit)" /usr/local/bin/stockfish \
    && rm -rf /tmp/stockfish /tmp/stockfish.tar \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/server.py ./backend/server.py

EXPOSE 8000

CMD ["sh", "-c", "uvicorn backend.server:app --host 0.0.0.0 --port ${PORT:-8000}"]
