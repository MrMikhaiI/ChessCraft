import os
import hmac
import time
from collections import defaultdict, deque
from pathlib import Path
from threading import Lock

import chess
import chess.engine

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.security import APIKeyHeader
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# ---------------------------------------------------------
# Пути
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

# Local development only. Hosting platforms provide these values directly.
load_dotenv(BASE_DIR / "backend" / ".env")

STOCKFISH_PATH = Path(
    os.getenv(
        "STOCKFISH_PATH",
        str(BASE_DIR / "engine" / "stockfish.exe"),
    )
)

FRONTEND_ORIGINS = tuple(
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(
        ","
    )
    if origin.strip()
)

if not FRONTEND_ORIGINS or "*" in FRONTEND_ORIGINS:
    raise RuntimeError(
        "FRONTEND_ORIGINS must contain one or more explicit origins."
    )

ANALYSIS_API_KEY = os.getenv("ANALYSIS_API_KEY")

if not ANALYSIS_API_KEY:
    raise RuntimeError(
        "ANALYSIS_API_KEY is required before starting the API."
    )

RATE_LIMIT_REQUESTS = int(
    os.getenv("RATE_LIMIT_REQUESTS", "10")
)
RATE_LIMIT_WINDOW_SECONDS = int(
    os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60")
)

if RATE_LIMIT_REQUESTS < 1 or RATE_LIMIT_WINDOW_SECONDS < 1:
    raise RuntimeError(
        "Rate limit settings must be positive integers."
    )

request_log: dict[str, deque[float]] = defaultdict(deque)
request_log_lock = Lock()
api_key_header = APIKeyHeader(
    name="X-API-Key",
    auto_error=False,
)


# ---------------------------------------------------------
# FastAPI
# ---------------------------------------------------------

app = FastAPI(
    title="ChessCraft Stockfish API",
    version="1.0.0",
)


# ---------------------------------------------------------
# CORS
# ---------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(FRONTEND_ORIGINS),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-API-Key"],
)


# ---------------------------------------------------------
# Request model
# ---------------------------------------------------------

class AnalyzeRequest(BaseModel):
    fen: str = Field(min_length=1, max_length=100)
    depth: int = Field(default=18, ge=1, le=30)


def get_client_id(request: Request) -> str:
    """Use Cloudflare's client IP when a request arrives through the tunnel."""
    return (
        request.headers.get("CF-Connecting-IP")
        or (request.client.host if request.client else "unknown")
    )


def enforce_rate_limit(request: Request) -> None:
    client_id = get_client_id(request)
    now = time.monotonic()

    with request_log_lock:
        timestamps = request_log[client_id]
        cutoff = now - RATE_LIMIT_WINDOW_SECONDS

        while timestamps and timestamps[0] <= cutoff:
            timestamps.popleft()

        if len(timestamps) >= RATE_LIMIT_REQUESTS:
            retry_after = max(
                1,
                int(RATE_LIMIT_WINDOW_SECONDS - (now - timestamps[0])),
            )

            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Try again later.",
                headers={"Retry-After": str(retry_after)},
            )

        timestamps.append(now)


def verify_api_key(
    api_key: str | None = Depends(api_key_header),
) -> None:
    if not api_key or not hmac.compare_digest(
        api_key,
        ANALYSIS_API_KEY,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key.",
        )


# ---------------------------------------------------------
# Health check
# ---------------------------------------------------------

@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "ChessCraft Stockfish API",
    }


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "stockfish": STOCKFISH_PATH.exists(),
    }


# ---------------------------------------------------------
# Analysis
# ---------------------------------------------------------

@app.post("/api/analyze")
def analyze_position(
    request: AnalyzeRequest,
    _: None = Depends(verify_api_key),
    __: None = Depends(enforce_rate_limit),
):
    if not STOCKFISH_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail=(
                "Stockfish не найден: "
                f"{STOCKFISH_PATH}"
            ),
        )

    try:
        board = chess.Board(
            request.fen
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Некорректный FEN: {exc}",
        ) from exc

    engine = None

    try:
        engine = (
            chess.engine.SimpleEngine.popen_uci(
                str(STOCKFISH_PATH)
            )
        )

        result = engine.analyse(
            board,
            chess.engine.Limit(
                depth=request.depth
            ),
        )

        score = result["score"].pov(
            chess.WHITE
        )

        best_move = result.get(
            "pv",
            [None],
        )[0]

        if score.is_mate():
            mate = score.mate()

            return {
                "score": None,
                "mate": mate,
                "bestMove": (
                    best_move.uci()
                    if best_move
                    else None
                ),
                "depth": request.depth,
            }

        centipawns = score.score(
            mate_score=100000
        )

        return {
            "score": centipawns / 100,
            "mate": None,
            "bestMove": (
                best_move.uci()
                if best_move
                else None
            ),
            "depth": request.depth,
        }

    except chess.engine.EngineError as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                "Ошибка Stockfish: "
                f"{exc}"
            ),
        ) from exc

    finally:
        if engine is not None:
            engine.quit()
