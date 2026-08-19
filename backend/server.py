import os
from pathlib import Path

import chess
import chess.engine

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


# ---------------------------------------------------------
# Пути
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

STOCKFISH_PATH = Path(
    os.getenv(
        "STOCKFISH_PATH",
        str(BASE_DIR / "engine" / "stockfish.exe"),
    )
)

FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(
        ","
    )
    if origin.strip()
]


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
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------
# Request model
# ---------------------------------------------------------

class AnalyzeRequest(BaseModel):
    fen: str
    depth: int = 18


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
        "stockfish_path": str(STOCKFISH_PATH),
    }


# ---------------------------------------------------------
# Analysis
# ---------------------------------------------------------

@app.post("/api/analyze")
def analyze_position(
    request: AnalyzeRequest,
):
    if not STOCKFISH_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail=(
                "Stockfish не найден: "
                f"{STOCKFISH_PATH}"
            ),
        )

    if not request.fen.strip():
        raise HTTPException(
            status_code=400,
            detail="FEN не может быть пустым.",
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

    depth = max(
        1,
        min(request.depth, 30),
    )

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
                depth=depth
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
                "depth": depth,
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
            "depth": depth,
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
